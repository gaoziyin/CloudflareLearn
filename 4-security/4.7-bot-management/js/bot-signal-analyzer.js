#!/usr/bin/env node
'use strict';

/**
 * Bot signal analyzer (offline)
 *
 * - Parses access logs (best-effort) or uses an embedded sample dataset.
 * - Aggregates by IP and computes basic bot-like indicators.
 * - Prints a suggested action (allow/log/challenge/block).
 *
 * This script does NOT send network requests.
 */

const fs = require('node:fs');

function parseArgs(argv) {
  const args = { file: null, top: 10 };
  for (let i = 2; i < argv.length; i++) {
    const t = argv[i];
    if (t === '--file' && i + 1 < argv.length) args.file = argv[++i];
    else if (t === '--top' && i + 1 < argv.length) args.top = Number(argv[++i]);
    else if (t === '--help' || t === '-h') args.help = true;
  }
  return args;
}

function clamp01(x) {
  return Math.max(0, Math.min(1, x));
}

function safeDiv(a, b) {
  return b === 0 ? 0 : a / b;
}

function parseCombinedLike(line) {
  // Best-effort combined log:
  // ip - - [time] "METHOD path HTTP/1.1" status bytes "referer" "ua"
  const m = line.match(/^(.+?)\s+\S+\s+\S+\s+\[([^\]]+)\]\s+"(\S+)\s+([^\s]+)\s+([^"]+)"\s+(\d{3})\s+(\S+)\s+"([^"]*)"\s+"([^"]*)"/);
  if (!m) return null;

  const ip = m[1];
  const time = m[2];
  const method = m[3];
  const path = m[4];
  const status = Number(m[6]);
  const ua = m[9] || '';

  return { ip, time, method, path, status, ua };
}

function normalizeMinute(timeText) {
  // Input example: 10/Oct/2000:13:55:36 -0700
  // We only need a stable minute bucket string; best-effort parse.
  const m = timeText.match(/^(\d{1,2}\/\w{3}\/\d{4}):(\d{2}):(\d{2}):(\d{2})/);
  if (!m) return 'unknown';
  const date = m[1];
  const hh = m[2];
  const mm = m[3];
  return `${date} ${hh}:${mm}`;
}

function isSensitivePath(path) {
  return (
    path.startsWith('/login') ||
    path.startsWith('/admin') ||
    path.startsWith('/wp-login') ||
    path.startsWith('/wp-admin') ||
    path.startsWith('/api/')
  );
}

function uaLooksLikeVerifiedBot(ua) {
  // This is NOT authoritative verification. Real verification is platform-side.
  const s = ua.toLowerCase();
  return s.includes('googlebot') || s.includes('bingbot') || s.includes('duckduckbot') || s.includes('yandexbot');
}

function uaLooksLikeAutomation(ua) {
  const s = (ua || '').toLowerCase();
  if (!s.trim()) return true;
  return (
    s.includes('bot') ||
    s.includes('spider') ||
    s.includes('crawler') ||
    s.includes('scrapy') ||
    s.includes('python-requests') ||
    s.includes('curl/') ||
    s.includes('wget/')
  );
}

function buildSampleLines() {
  // A small sample dataset with mixed patterns.
  return [
    '198.51.100.20 - - [04/Jan/2026:10:00:01 +0000] "GET /admin HTTP/1.1" 200 1234 "-" "Mozilla/5.0"',
    '198.51.100.20 - - [04/Jan/2026:10:00:10 +0000] "POST /admin/login HTTP/1.1" 302 512 "-" "Mozilla/5.0"',

    '203.0.113.10 - - [04/Jan/2026:10:01:01 +0000] "GET / HTTP/1.1" 200 5321 "-" "Mozilla/5.0"',
    '203.0.113.10 - - [04/Jan/2026:10:01:20 +0000] "GET /products HTTP/1.1" 200 3211 "-" "Mozilla/5.0"',

    // high-rate, automation-like UA, sensitive paths
    '203.0.113.77 - - [04/Jan/2026:10:02:01 +0000] "GET /wp-login.php HTTP/1.1" 404 120 "-" "curl/8.5.0"',
    '203.0.113.77 - - [04/Jan/2026:10:02:02 +0000] "GET /wp-admin HTTP/1.1" 404 120 "-" "curl/8.5.0"',
    '203.0.113.77 - - [04/Jan/2026:10:02:03 +0000] "POST /login HTTP/1.1" 403 120 "-" "curl/8.5.0"',
    '203.0.113.77 - - [04/Jan/2026:10:02:04 +0000] "POST /login HTTP/1.1" 403 120 "-" "curl/8.5.0"',
    '203.0.113.77 - - [04/Jan/2026:10:02:05 +0000] "POST /login HTTP/1.1" 403 120 "-" "curl/8.5.0"',

    // verified-bot-like UA hitting public pages
    '66.249.66.1 - - [04/Jan/2026:10:03:01 +0000] "GET / HTTP/1.1" 200 4321 "-" "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"',
    '66.249.66.1 - - [04/Jan/2026:10:03:20 +0000] "GET /sitemap.xml HTTP/1.1" 200 123 "-" "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"',

    // empty UA + many API posts with errors (could be old SDK or automation)
    '203.0.113.88 - - [04/Jan/2026:10:04:01 +0000] "POST /api/orders HTTP/1.1" 401 98 "-" ""',
    '203.0.113.88 - - [04/Jan/2026:10:04:10 +0000] "POST /api/orders HTTP/1.1" 401 98 "-" ""',
    '203.0.113.88 - - [04/Jan/2026:10:04:20 +0000] "POST /api/orders HTTP/1.1" 401 98 "-" ""',
  ];
}

function analyze(entries) {
  const byIp = new Map();

  for (const e of entries) {
    const minute = normalizeMinute(e.time);
    const key = e.ip;

    if (!byIp.has(key)) {
      byIp.set(key, {
        ip: key,
        total: 0,
        errors: 0,
        uaMissing: 0,
        automationUaHits: 0,
        verifiedBotHits: 0,
        sensitiveHits: 0,
        minutes: new Map(),
      });
    }

    const agg = byIp.get(key);
    agg.total += 1;
    if (e.status >= 400) agg.errors += 1;
    if (!e.ua || !e.ua.trim()) agg.uaMissing += 1;
    if (uaLooksLikeAutomation(e.ua)) agg.automationUaHits += 1;
    if (uaLooksLikeVerifiedBot(e.ua)) agg.verifiedBotHits += 1;
    if (isSensitivePath(e.path)) agg.sensitiveHits += 1;

    const mKey = minute;
    agg.minutes.set(mKey, (agg.minutes.get(mKey) || 0) + 1);
  }

  const results = [];

  for (const agg of byIp.values()) {
    const maxPerMinute = Math.max(0, ...Array.from(agg.minutes.values()));

    const errorRate = safeDiv(agg.errors, agg.total);
    const uaMissingRate = safeDiv(agg.uaMissing, agg.total);
    const automationUaRate = safeDiv(agg.automationUaHits, agg.total);
    const sensitiveRate = safeDiv(agg.sensitiveHits, agg.total);

    // A simple, explainable score (0..100). Not a real bot score.
    // Weight rationale:
    // - High frequency + sensitive paths are strong signals
    // - UA missing/automation UA are moderate signals
    // - Verified bots reduce score
    const freqScore = clamp01((maxPerMinute - 5) / 20); // 0 at 5/min, 1 at 25/min
    const score01 = clamp01(
      0.35 * freqScore +
        0.25 * sensitiveRate +
        0.20 * automationUaRate +
        0.15 * uaMissingRate +
        0.10 * errorRate -
        0.40 * (agg.verifiedBotHits > 0 ? 1 : 0)
    );

    const score = Math.round(score01 * 100);

    let suggestion = 'allow';
    if (agg.verifiedBotHits > 0 && score < 30) suggestion = 'allow (verified bot likely)';
    else if (score >= 75) suggestion = 'block or strict challenge';
    else if (score >= 50) suggestion = 'managed challenge';
    else if (score >= 30) suggestion = 'log + monitor';

    results.push({
      ip: agg.ip,
      total: agg.total,
      reqPerMin: maxPerMinute,
      errorRate,
      uaMissingRate,
      sensitiveRate,
      score,
      suggestion,
    });
  }

  results.sort((a, b) => b.score - a.score);
  return results;
}

function main() {
  const args = parseArgs(process.argv);
  if (args.help) {
    console.log('Usage: node bot-signal-analyzer.js [--file access.log] [--top N]');
    process.exit(0);
  }

  let lines;
  if (args.file) {
    const text = fs.readFileSync(args.file, 'utf8');
    lines = text.split(/\r?\n/).filter(Boolean);
  } else {
    lines = buildSampleLines();
  }

  const entries = [];
  for (const line of lines) {
    const e = parseCombinedLike(line);
    if (e) entries.push(e);
  }

  if (entries.length === 0) {
    console.error('No parseable log lines found. Expect combined-like format.');
    process.exit(1);
  }

  const results = analyze(entries);

  console.log('Bot signal analyzer (offline)');
  console.log(`source: ${args.file ? args.file : 'embedded sample'}`);
  console.log('────────────────────────────────────────────────────────────────────────────');

  const top = Math.max(1, Number.isFinite(args.top) ? args.top : 10);
  for (const r of results.slice(0, top)) {
    console.log(
      `${r.ip}  score=${r.score.toString().padStart(3, ' ')}  total=${r.total.toString().padStart(2, ' ')}  reqPerMin=${r.reqPerMin.toString().padStart(2, ' ')}` +
        `  sensitive=${(r.sensitiveRate * 100).toFixed(0).padStart(3, ' ')}%` +
        `  uaMissing=${(r.uaMissingRate * 100).toFixed(0).padStart(3, ' ')}%` +
        `  error=${(r.errorRate * 100).toFixed(0).padStart(3, ' ')}%` +
        `  => ${r.suggestion}`
    );
  }

  console.log('\nNotes:');
  console.log('- 这个分数是教学用的“可解释评分”，不是 Cloudflare 的真实 bot score。');
  console.log('- 实战里要结合平台的 Verified Bots、Bot score、JS/指纹等信号，并用事件面板验证。');
  console.log('- 新策略建议先 Log，再逐步收紧到 Challenge/Block。');
}

main();
