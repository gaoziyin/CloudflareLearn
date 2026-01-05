/**
 * Revalidation 对照脚本（ETag / Last-Modified → 304）
 *
 * 目标：
 * 1) 第一次请求拿到 etag/last-modified
 * 2) 第二次带 If-None-Match / If-Modified-Since 看是否 304
 *
 * 使用：
 *   node revalidation-inspector.js <url>
 */

const http = require('http');
const https = require('https');

function usage() {
  console.log('用法: node revalidation-inspector.js <url>');
  process.exit(1);
}

function pick(headers, name) {
  const v = headers[String(name).toLowerCase()];
  return v == null ? null : v;
}

function requestOnce(url, headers = {}) {
  return new Promise((resolve) => {
    const lib = url.startsWith('https://') ? https : http;

    const req = lib.request(url, { method: 'GET', headers }, (res) => {
      let bytes = 0;
      res.on('data', (chunk) => {
        bytes += chunk.length;
      });
      res.on('end', () => {
        resolve({ ok: true, statusCode: res.statusCode, headers: res.headers, bytes });
      });
      res.on('error', (e) => resolve({ ok: false, error: e.message }));
    });

    req.on('error', (e) => resolve({ ok: false, error: e.message }));
    req.setTimeout(20000, () => req.destroy(new Error('timeout')));
    req.end();
  });
}

function print(r, title) {
  if (!r.ok) {
    console.log(`${title}: ❌ ${r.error}`);
    return;
  }

  const etag = pick(r.headers, 'etag');
  const lm = pick(r.headers, 'last-modified');
  const cc = pick(r.headers, 'cache-control');
  const vary = pick(r.headers, 'vary');
  const cfCache = pick(r.headers, 'cf-cache-status');
  const age = pick(r.headers, 'age');

  console.log(`${title} HTTP ${r.statusCode}`);
  if (cfCache) console.log(`  cf-cache-status: ${cfCache}`);
  if (age) console.log(`  age: ${age}`);
  if (cc) console.log(`  cache-control: ${cc}`);
  if (vary) console.log(`  vary: ${vary}`);
  if (etag) console.log(`  etag: ${etag}`);
  if (lm) console.log(`  last-modified: ${lm}`);
  console.log(`  downloaded-bytes: ${r.bytes}`);
}

async function main() {
  const url = process.argv[2];
  if (!url) usage();

  console.log(`\n🔎 URL: ${url}`);
  console.log('─'.repeat(90));

  const r1 = await requestOnce(url);
  print(r1, '[1] first');

  if (!r1.ok) {
    process.exitCode = 2;
    return;
  }

  const etag = pick(r1.headers, 'etag');
  const lm = pick(r1.headers, 'last-modified');

  const headers = {};
  if (etag) headers['If-None-Match'] = etag;
  if (lm) headers['If-Modified-Since'] = lm;

  console.log('─'.repeat(90));
  console.log('[2] second (conditional)');
  if (!etag && !lm) {
    console.log('  ⚠️  first response has no etag/last-modified; 可能无法触发 304（这也正常）');
  }

  const r2 = await requestOnce(url, headers);
  print(r2, '');

  console.log('\nTips:');
  console.log('- 304 不一定出现：很多站点对 HTML 不启用 ETag，或中间层会改写行为。');
  console.log('- 对静态资源（js/css）更容易观察到 304。');
}

main();
