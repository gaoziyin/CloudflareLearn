/**
 * Image Optimization 对照测试脚本
 *
 * 目标：对同一个图片 URL，模拟不同 Accept，观察：
 * - content-type 是否变成 image/avif 或 image/webp
 * - vary 是否包含 accept
 * - 实际下载字节数是否变化
 *
 * 使用：
 *   node image-opt-inspector.js <image_url>
 *
 * 示例：
 *   node image-opt-inspector.js https://example.com/images/photo.jpg
 */

const http = require('http');
const https = require('https');

function usage() {
  console.log('用法: node image-opt-inspector.js <image_url>');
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
        resolve({
          ok: true,
          statusCode: res.statusCode,
          headers: res.headers,
          bytes,
        });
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

  const ct = pick(r.headers, 'content-type');
  const vary = pick(r.headers, 'vary');
  const cc = pick(r.headers, 'cache-control');
  const cflen = pick(r.headers, 'content-length');
  const cfCache = pick(r.headers, 'cf-cache-status');

  console.log(`${name} HTTP ${r.statusCode}`);
  if (ct) console.log(`  content-type: ${ct}`);
  if (vary) console.log(`  vary: ${vary}`);
  if (cc) console.log(`  cache-control: ${cc}`);
  if (cfCache) console.log(`  cf-cache-status: ${cfCache}`);
  if (cflen) console.log(`  content-length(header): ${cflen}`);
  console.log(`  downloaded-bytes: ${r.bytes}`);
}

async function main() {
  const url = process.argv[2];
  if (!url) usage();

  const cases = [
    {
      name: '[1] prefer AVIF',
      headers: { Accept: 'image/avif,image/webp,image/*,*/*;q=0.8' },
    },
    {
      name: '[2] prefer WebP',
      headers: { Accept: 'image/webp,image/*,*/*;q=0.8' },
    },
    {
      name: '[3] legacy (no webp/avif)',
      headers: { Accept: 'image/jpeg,image/png,image/*,*/*;q=0.8' },
    },
  ];

  console.log(`\n🔎 URL: ${url}`);
  console.log('─'.repeat(90));

  for (const c of cases) {
    const r = await requestBytes(url, c.headers);
    printResult(c.name, r);
    console.log('─'.repeat(90));
  }

  console.log('\nTips:');
  console.log('- 若 content-type 随 Accept 变化，通常应该看到 vary: accept（避免缓存错版本）。');
  console.log('- 若 downloaded-bytes 明显下降，说明格式/压缩可能生效。');
  console.log('- 若站点不支持转码，三次结果可能完全一致，这也正常。');
}

main();
