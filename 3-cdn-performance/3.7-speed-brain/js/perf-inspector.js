/**
 * 性能排障最小脚本（不依赖外部库）
 *
 * 输出：
 * - total: 总耗时（ms）
 * - ttfb: 近似 TTFB（从发起请求到收到首字节）
 * - 关键响应头：cf-cache-status/age/cache-control/content-encoding/content-type/vary
 *
 * 使用：
 *   node perf-inspector.js <url>
 */

const http = require('http');
const https = require('https');
const { performance } = require('perf_hooks');

function usage() {
  console.log('用法: node perf-inspector.js <url>');
  process.exit(1);
}

function pick(headers, name) {
  const v = headers[String(name).toLowerCase()];
  return v == null ? null : v;
}

function requestTiming(url) {
  return new Promise((resolve) => {
    const lib = url.startsWith('https://') ? https : http;

    const start = performance.now();
    let firstByteAt = null;

    const req = lib.request(url, { method: 'GET' }, (res) => {
      res.once('data', () => {
        if (firstByteAt == null) firstByteAt = performance.now();
      });

      let bytes = 0;
      res.on('data', (chunk) => {
        bytes += chunk.length;
      });

      res.on('end', () => {
        const end = performance.now();
        const ttfb = firstByteAt == null ? null : firstByteAt - start;
        resolve({
          ok: true,
          statusCode: res.statusCode,
          headers: res.headers,
          bytes,
          totalMs: end - start,
          ttfbMs: ttfb,
        });
      });

      res.on('error', (e) => resolve({ ok: false, error: e.message }));
    });

    req.on('error', (e) => resolve({ ok: false, error: e.message }));
    req.setTimeout(20000, () => req.destroy(new Error('timeout')));
    req.end();
  });
}

async function main() {
  const url = process.argv[2];
  if (!url) usage();

  const r = await requestTiming(url);
  if (!r.ok) {
    console.error(`❌ 请求失败: ${r.error}`);
    process.exitCode = 2;
    return;
  }

  console.log(`\n🔎 URL: ${url}`);
  console.log(`HTTP ${r.statusCode}`);
  console.log(`total(ms): ${r.totalMs.toFixed(1)}`);
  console.log(`ttfb(ms): ${r.ttfbMs == null ? '(unknown)' : r.ttfbMs.toFixed(1)}`);
  console.log(`downloaded-bytes: ${r.bytes}`);

  console.log('─'.repeat(90));
  const keys = [
    'cf-ray',
    'cf-cache-status',
    'age',
    'cache-control',
    'content-encoding',
    'content-type',
    'vary',
    'server',
  ];
  for (const k of keys) {
    const v = pick(r.headers, k);
    if (v != null) console.log(`${k}: ${v}`);
  }

  console.log('\nTips:');
  console.log('- ttfb 高通常指向回源/后端慢或缓存未命中。');
  console.log('- 下载阶段慢通常指向资源体积或压缩/图片策略。');
}

main();
