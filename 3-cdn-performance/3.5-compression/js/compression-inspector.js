/**
 * Compression 对照测试脚本
 *
 * 目标：对同一个 URL，模拟不同 Accept-Encoding，观察：
 * - content-encoding 是否为 br/gzip/无
 * - vary 是否包含 accept-encoding
 * - 实际下载字节数是否变化
 *
 * 使用：
 *   node compression-inspector.js <url>
 */

const http = require('http');
const https = require('https');

function usage() {
  console.log('用法: node compression-inspector.js <url>');
  process.exit(1);
}

function pick(headers, name) {
  const v = headers[String(name).toLowerCase()];
  return v == null ? null : v;
}

function requestBytes(url, headers) {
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

function printResult(name, r) {
  if (!r.ok) {
    console.log(`${name}: ❌ ${r.error}`);
    return;
  }

  const ce = pick(r.headers, 'content-encoding');
  const ct = pick(r.headers, 'content-type');
  const vary = pick(r.headers, 'vary');
  const cc = pick(r.headers, 'cache-control');
  const age = pick(r.headers, 'age');
  const cfCache = pick(r.headers, 'cf-cache-status');

  console.log(`${name} HTTP ${r.statusCode}`);
  if (ct) console.log(`  content-type: ${ct}`);
  if (ce) console.log(`  content-encoding: ${ce}`);
  else console.log('  content-encoding: (none)');
  if (vary) console.log(`  vary: ${vary}`);
  if (cc) console.log(`  cache-control: ${cc}`);
  if (age) console.log(`  age: ${age}`);
  if (cfCache) console.log(`  cf-cache-status: ${cfCache}`);
  console.log(`  downloaded-bytes: ${r.bytes}`);
}

async function main() {
  const url = process.argv[2];
  if (!url) usage();

  const cases = [
    { name: '[1] prefer br', headers: { 'Accept-Encoding': 'br, gzip' } },
    { name: '[2] prefer gzip', headers: { 'Accept-Encoding': 'gzip' } },
    { name: '[3] identity', headers: { 'Accept-Encoding': 'identity' } },
  ];

  console.log(`\n🔎 URL: ${url}`);
  console.log('─'.repeat(90));

  for (const c of cases) {
    const r = await requestBytes(url, c.headers);
    printResult(c.name, r);
    console.log('─'.repeat(90));
  }

  console.log('\nTips:');
  console.log('- 文本资源（HTML/CSS/JS/JSON/SVG）最值得观察压缩收益。');
  console.log('- 若响应随编码变化，常见 vary: accept-encoding（缓存正确性需要）。');
}

main();
