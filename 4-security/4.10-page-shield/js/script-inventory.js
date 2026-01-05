#!/usr/bin/env node
'use strict';

/**
 * Script inventory (Page Shield concept demo)
 *
 * - Fetches HTML for a URL
 * - Extracts <script src="..."> and inline scripts
 * - Prints domains distribution and script list
 * - Optional: fetch external scripts and compute sha256 (bounded by --max-kb)
 *
 * No third-party dependencies.
 */

const https = require('node:https');
const http = require('node:http');
const { URL } = require('node:url');
const crypto = require('node:crypto');

function parseArgs(argv) {
  const args = {
    url: argv[2] || 'https://www.cloudflare.com/',
    fetch: false,
    maxKb: 256,
    timeoutMs: 15000,
  };

  for (let i = 2; i < argv.length; i++) {
    const t = argv[i];
    if (t === '--fetch') args.fetch = true;
    else if (t === '--max-kb' && i + 1 < argv.length) args.maxKb = Number(argv[++i]);
    else if (t === '--timeout' && i + 1 < argv.length) args.timeoutMs = Number(argv[++i]);
    else if (t === '--help' || t === '-h') args.help = true;
    else if (!t.startsWith('--') && i === 2) args.url = t;
  }

  return args;
}

function fetchUrl(url, { timeoutMs, maxBytes }) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const lib = u.protocol === 'https:' ? https : http;

    const req = lib.request(
      {
        method: 'GET',
        hostname: u.hostname,
        port: u.port || undefined,
        path: u.pathname + (u.search || ''),
        headers: {
          'User-Agent': 'CloudflareLearn/1.0 (script-inventory)',
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        },
      },
      (res) => {
        const chunks = [];
        let total = 0;

        res.on('data', (d) => {
          total += d.length;
          if (maxBytes && total > maxBytes) {
            req.destroy(new Error(`Response too large (> ${maxBytes} bytes)`));
            return;
          }
          chunks.push(d);
        });

        res.on('end', () => {
          const buf = Buffer.concat(chunks);
          resolve({
            statusCode: res.statusCode || 0,
            headers: res.headers,
            body: buf,
          });
        });
      }
    );

    req.on('error', reject);
    req.setTimeout(timeoutMs, () => req.destroy(new Error(`Timeout after ${timeoutMs}ms`)));
    req.end();
  });
}

function sha256Base64(buf) {
  return crypto.createHash('sha256').update(buf).digest('base64');
}

function extractScripts(html) {
  const text = html.toString('utf8');

  const external = [];
  const inline = [];

  // Very small HTML parser: best-effort regex.
  // Good enough for teaching; not production-grade.
  const scriptTagRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = scriptTagRe.exec(text))) {
    const attrs = m[1] || '';
    const content = (m[2] || '').trim();

    const srcMatch = attrs.match(/\ssrc\s*=\s*(["'])(.*?)\1/i);
    if (srcMatch && srcMatch[2]) {
      external.push(srcMatch[2]);
    } else if (content) {
      inline.push(content);
    } else {
      inline.push('');
    }
  }

  return { external, inline };
}

function toAbsolute(baseUrl, maybeRelative) {
  try {
    return new URL(maybeRelative, baseUrl).toString();
  } catch {
    return null;
  }
}

function domainOf(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return '(invalid)';
  }
}

async function main() {
  const args = parseArgs(process.argv);

  if (args.help) {
    console.log('Usage: node script-inventory.js <url> [--fetch] [--max-kb 256] [--timeout 15000]');
    process.exit(0);
  }

  const pageUrl = args.url;
  const page = await fetchUrl(pageUrl, { timeoutMs: args.timeoutMs, maxBytes: 2 * 1024 * 1024 });

  console.log('Script inventory (Page Shield concept)');
  console.log(`URL: ${pageUrl}`);
  console.log(`HTTP: ${page.statusCode}`);

  const csp = page.headers['content-security-policy'];
  if (csp) console.log('content-security-policy:', String(csp).slice(0, 200) + (String(csp).length > 200 ? '…' : ''));
  const ct = page.headers['content-type'];
  if (ct) console.log('content-type:', ct);

  console.log('────────────────────────────────────────────────────────');

  const { external, inline } = extractScripts(page.body);

  const absExternal = external.map((s) => toAbsolute(pageUrl, s)).filter(Boolean);

  console.log(`external scripts: ${absExternal.length}`);
  console.log(`inline scripts:   ${inline.length}`);

  const byDomain = new Map();
  for (const s of absExternal) {
    const d = domainOf(s);
    byDomain.set(d, (byDomain.get(d) || 0) + 1);
  }

  if (absExternal.length) {
    console.log('\nDomains:');
    for (const [d, n] of Array.from(byDomain.entries()).sort((a, b) => b[1] - a[1])) {
      console.log(`- ${d}: ${n}`);
    }

    console.log('\nExternal list:');
    for (const s of absExternal) console.log(`- ${s}`);
  }

  if (args.fetch && absExternal.length) {
    const maxBytes = Math.max(1, args.maxKb) * 1024;
    console.log(`\nHashes (sha256, max ${args.maxKb}KB each):`);

    for (const s of absExternal) {
      try {
        const res = await fetchUrl(s, { timeoutMs: args.timeoutMs, maxBytes });
        const hash = sha256Base64(res.body);
        console.log(`- ${s}`);
        console.log(`  sha256-${hash}  (HTTP ${res.statusCode}, bytes=${res.body.length})`);
      } catch (e) {
        console.log(`- ${s}`);
        console.log(`  (skipped: ${e && e.message ? e.message : String(e)})`);
      }
    }
  }

  if (inline.length) {
    const nonEmpty = inline.filter((x) => x && x.length > 0);
    const totalChars = nonEmpty.reduce((sum, x) => sum + x.length, 0);
    console.log(`\nInline summary: non-empty=${nonEmpty.length}/${inline.length}, totalChars=${totalChars}`);
  }

  console.log('\nTips:');
  console.log('- 先用清单找出第三方脚本来源，再考虑 CSP/SRI 收紧。');
  console.log('- 对频繁变化的第三方脚本，SRI 维护成本高，优先做来源约束与可见性告警。');
}

main().catch((e) => {
  console.error('Error:', e && e.message ? e.message : e);
  process.exit(1);
});
