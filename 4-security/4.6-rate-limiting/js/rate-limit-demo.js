#!/usr/bin/env node
'use strict';

/**
 * Rate limiting demo (offline simulation)
 *
 * Algorithms:
 * - fixed window counter
 * - token bucket
 *
 * This script does NOT send any traffic.
 */

function parseArgs(argv) {
  const args = {
    algo: 'token',
    windowSec: 60,
    limit: 10,
    ratePerMin: 5,
    burst: 10,
  };

  for (let i = 2; i < argv.length; i++) {
    const t = argv[i];
    if (t === '--algo' && i + 1 < argv.length) args.algo = String(argv[++i]);
    else if (t === '--window' && i + 1 < argv.length) args.windowSec = Number(argv[++i]);
    else if (t === '--limit' && i + 1 < argv.length) args.limit = Number(argv[++i]);
    else if (t === '--rate' && i + 1 < argv.length) args.ratePerMin = Number(argv[++i]);
    else if (t === '--burst' && i + 1 < argv.length) args.burst = Number(argv[++i]);
    else if (t === '--help' || t === '-h') args.help = true;
  }

  return args;
}

function padLeft(value, width) {
  const s = String(value);
  return s.length >= width ? s : ' '.repeat(width - s.length) + s;
}

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

function buildRequests() {
  // A small request stream (one key) with a burst section.
  // Times in seconds.
  const reqs = [];

  // Warm-up: 1 req every 10s (0..50)
  for (let t = 0; t <= 50; t += 10) reqs.push(t);

  // Burst: 12 reqs in 12 seconds (60..71)
  for (let t = 60; t <= 71; t += 1) reqs.push(t);

  // Cooldown: 1 req every 15s (90..150)
  for (let t = 90; t <= 150; t += 15) reqs.push(t);

  return reqs;
}

function simulateFixedWindow(times, windowSec, limit) {
  // windowId = floor(t / windowSec)
  const counts = new Map();
  const out = [];

  for (const t of times) {
    const windowId = Math.floor(t / windowSec);
    const key = String(windowId);
    const count = (counts.get(key) || 0) + 1;
    counts.set(key, count);

    out.push({
      t,
      allowed: count <= limit,
      meta: { windowId, count, limit },
    });
  }

  return out;
}

function simulateTokenBucket(times, ratePerMin, burst) {
  // Token bucket with integer-ish tokens; refill continuously.
  const ratePerSec = ratePerMin / 60;
  let tokens = burst;
  let lastT = times.length ? times[0] : 0;

  const out = [];

  for (const t of times) {
    const dt = Math.max(0, t - lastT);
    tokens = Math.min(burst, tokens + dt * ratePerSec);

    const allowed = tokens >= 1;
    if (allowed) tokens -= 1;

    out.push({
      t,
      allowed,
      meta: { remaining: tokens, ratePerMin, burst },
    });

    lastT = t;
  }

  return out;
}

function printHeader(args) {
  console.log('Rate limiting demo (offline)');
  console.log(`algo: ${args.algo}`);
  if (args.algo === 'fixed') {
    console.log(`fixed window: window=${args.windowSec}s limit=${args.limit}`);
  } else {
    console.log(`token bucket: rate=${args.ratePerMin}/min burst=${args.burst}`);
  }
  console.log('────────────────────────────────────────────────────────────────');
}

function main() {
  const args = parseArgs(process.argv);
  if (args.help) {
    console.log('Usage: node rate-limit-demo.js [--algo fixed|token] [--window 60 --limit 10] [--rate 5 --burst 10]');
    process.exit(0);
  }

  const times = buildRequests();

  let result;
  if (args.algo === 'fixed') {
    result = simulateFixedWindow(times, args.windowSec, args.limit);
  } else if (args.algo === 'token') {
    result = simulateTokenBucket(times, args.ratePerMin, args.burst);
  } else {
    console.error(`Unknown --algo: ${args.algo} (use fixed|token)`);
    process.exit(2);
  }

  printHeader(args);

  for (const r of result) {
    const status = r.allowed ? 'allow' : 'LIMIT';

    let detail = '';
    if (args.algo === 'fixed') {
      detail = `win=${padLeft(r.meta.windowId, 2)} count=${padLeft(r.meta.count, 2)}/${r.meta.limit}`;
    } else {
      detail = `remaining=${r.meta.remaining.toFixed(2)} rate=${r.meta.ratePerMin}/min burst=${r.meta.burst}`;
    }

    console.log(`${formatTime(r.t)}  ${padLeft(status, 5)}  ${detail}`);
  }

  console.log('\nTips:');
  console.log('- 固定窗口在边界附近可能更“尖”。');
  console.log('- 令牌桶允许短 burst，但会把持续高频压回 rate。');
  console.log('- 实战里 key 的选择（IP vs UserID vs Path）往往比阈值更关键。');
}

main();
