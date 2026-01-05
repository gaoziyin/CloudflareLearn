/**
 * Page Rules 效果观察器
 *
 * 用途：
 * - 打印重定向链路（Location）
 * - 打印 Cloudflare/CDN 相关头（cf-ray / cf-cache-status 等）
 *
 * 使用：
 *   node page-rule-inspector.js <url> [maxHops]
 *
 * 示例：
 *   node page-rule-inspector.js https://example.com/
 */

const http = require('http');
const https = require('https');

function usage() {
  console.log('用法: node page-rule-inspector.js <url> [maxHops]');
  process.exit(1);
}

function pick(headers, name) {
  const v = headers[String(name).toLowerCase()];
  return v == null ? null : v;
}

function requestHead(url) {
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

function isRedirect(code) {
  return code === 301 || code === 302 || code === 303 || code === 307 || code === 308;
}

function resolveLocation(currentUrl, location) {
  try {
    return new URL(location, currentUrl).toString();
  } catch {
    return null;
  }
}

async function main() {
  const startUrl = process.argv[2];
  const maxHops = Number(process.argv[3] || '8');
  if (!startUrl) usage();

  let url = startUrl;

  console.log(`\n🔎 Start: ${startUrl}`);
  console.log('─'.repeat(80));

  for (let i = 0; i <= maxHops; i++) {
    const r = await requestHead(url);
    if (!r.ok) {
      console.error(`❌ 请求失败: ${r.error}`);
      process.exitCode = 2;
      return;
    }

    const h = r.headers;
    console.log(`[${i}] ${r.statusCode} ${url}`);

    const interesting = ['location', 'server', 'cf-ray', 'cf-cache-status', 'age', 'cache-control'];
    for (const k of interesting) {
      const v = pick(h, k);
      if (v != null) console.log(`    ${k}: ${v}`);
    }

    if (!isRedirect(r.statusCode)) break;

    const loc = pick(h, 'location');
    const next = loc ? resolveLocation(url, loc) : null;
    if (!next) {
      console.log('    (redirect without valid location)');
      break;
    }

    url = next;
  }

  console.log('\nTips:');
  console.log('- 301 可能被浏览器强缓存；排错建议用无痕或清缓存。');
  console.log('- 若出现来回跳转，优先检查两条 Forwarding URL 是否互相指回。');
}

main();
