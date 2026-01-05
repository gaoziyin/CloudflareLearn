/**
 * CDN 响应头观察器（适合 Cloudflare/CDN 入门）
 *
 * 用途：打印一组与 CDN/缓存相关的响应头，帮助你判断：
 * - 是否走到了 Cloudflare/CDN
 * - 缓存状态（HIT/MISS/BYPASS...）
 * - 缓存策略（cache-control / expires）
 *
 * 使用：
 *   node cdn-inspector.js <url>
 *
 * 示例：
 *   node cdn-inspector.js https://www.cloudflare.com/
 */

const http = require('http');
const https = require('https');

function usage() {
  console.log('用法: node cdn-inspector.js <url>');
  process.exit(1);
}

function pick(headers, name) {
  const v = headers[String(name).toLowerCase()];
  return v == null ? null : v;
}

function requestOnce(url) {
  return new Promise((resolve) => {
    const lib = url.startsWith('https://') ? https : http;

    const req = lib.request(url, { method: 'GET' }, (res) => {
      // 只取头，不需要完整 body
      res.resume();
      resolve({ ok: true, statusCode: res.statusCode, headers: res.headers });
    });

    req.on('error', (e) => resolve({ ok: false, error: e.message }));
    req.setTimeout(15000, () => {
      req.destroy(new Error('timeout'));
    });
    req.end();
  });
}

async function main() {
  const url = process.argv[2];
  if (!url) usage();

  const result = await requestOnce(url);
  if (!result.ok) {
    console.error(`❌ 请求失败: ${result.error}`);
    process.exitCode = 2;
    return;
  }

  const h = result.headers;

  console.log(`\n🔎 URL: ${url}`);
  console.log(`HTTP: ${result.statusCode}`);
  console.log('─'.repeat(80));

  const interesting = [
    'server',
    'cf-ray',
    'cf-cache-status',
    'age',
    'cache-control',
    'expires',
    'etag',
    'last-modified',
    'vary',
    'content-type',
  ];

  for (const k of interesting) {
    const v = pick(h, k);
    if (v != null) console.log(`${k}: ${v}`);
  }

  console.log('\nTips:');
  console.log('- 看到 cf-ray 往往说明经过 Cloudflare 边缘。');
  console.log('- cf-cache-status 可快速判断 HIT/MISS/BYPASS/DYNAMIC。');
  console.log('- age 若存在且递增，通常说明从缓存返回(但不绝对)。');
}

main();
