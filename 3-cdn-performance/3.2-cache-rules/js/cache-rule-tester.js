/**
 * Cache Rules 对照测试脚本
 *
 * 目标：快速观察“同一 URL 多次请求”的缓存信号，并对比 URL 变体（带 query）带来的差异。
 *
 * 使用：
 *   node cache-rule-tester.js <url> [times]
 *
 * 示例：
 *   node cache-rule-tester.js https://www.cloudflare.com/ 3
 */

const http = require('http');
const https = require('https');

function usage() {
  console.log('用法: node cache-rule-tester.js <url> [times]');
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
      res.resume();
      resolve({ ok: true, statusCode: res.statusCode, headers: res.headers });
    });
    req.on('error', (e) => resolve({ ok: false, error: e.message }));
    req.setTimeout(15000, () => req.destroy(new Error('timeout')));
    req.end();
  });
}

function withQuery(url, key, value) {
  const u = new URL(url);
  u.searchParams.set(key, value);
  return u.toString();
}

function printInteresting(prefix, r) {
  const h = r.headers;
  const interesting = ['cf-ray', 'cf-cache-status', 'age', 'cache-control', 'vary', 'content-type'];
  console.log(`${prefix} HTTP ${r.statusCode}`);
  for (const k of interesting) {
    const v = pick(h, k);
    if (v != null) console.log(`  ${k}: ${v}`);
  }
}

async function main() {
  const baseUrl = process.argv[2];
  const times = Number(process.argv[3] || '3');
  if (!baseUrl) usage();

  const urlA = baseUrl;
  const urlB = withQuery(baseUrl, 'cache_test', '1');
  const urlC = withQuery(baseUrl, 'cache_test', String(Date.now()));

  console.log(`\n🔎 Base: ${urlA}`);
  console.log(`🧪 Stable query : ${urlB}`);
  console.log(`🧨 Random query : ${urlC}`);
  console.log('─'.repeat(90));

  for (let i = 1; i <= times; i++) {
    const r1 = await requestOnce(urlA);
    if (!r1.ok) {
      console.error(`❌ 请求失败: ${r1.error}`);
      process.exitCode = 2;
      return;
    }
    printInteresting(`[A#${i}]`, r1);
  }

  console.log('─'.repeat(90));

  const r2 = await requestOnce(urlB);
  if (r2.ok) printInteresting('[B stable-query]', r2);
  else console.error(`❌ 请求失败: ${r2.error}`);

  const r3 = await requestOnce(urlC);
  if (r3.ok) printInteresting('[C random-query]', r3);
  else console.error(`❌ 请求失败: ${r3.error}`);

  console.log('\nTips:');
  console.log('- 若 random-query 总是 MISS，说明 query 参与缓存键；这可能是正常现象。');
  console.log('- 若你希望忽略某些无意义参数（utm_* 等），可以通过 Cache Rules 调整缓存键。');
}

main();
