/**
 * HTTP/3/QUIC 最小验证脚本
 *
 * 目标：
 * - 打印响应头 alt-svc（是否宣告 h3 支持）
 * - 打印 TLS ALPN 协商结果（h2 / http/1.1）
 *
 * 说明：Node 内置 https 客户端通常不直接跑 HTTP/3；
 * 但可以通过 alt-svc 判断“是否宣告支持 h3”。
 *
 * 使用：
 *   node http3-inspector.js <url>
 */

const https = require('https');
const http = require('http');

function usage() {
  console.log('用法: node http3-inspector.js <url>');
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

      const socket = res.socket;
      const alpn = socket && socket.alpnProtocol ? socket.alpnProtocol : '(unknown)';

      resolve({
        ok: true,
        statusCode: res.statusCode,
        headers: res.headers,
        alpn,
      });
    });

    req.on('error', (e) => resolve({ ok: false, error: e.message }));
    req.setTimeout(15000, () => req.destroy(new Error('timeout')));
    req.end();
  });
}

async function main() {
  const url = process.argv[2];
  if (!url) usage();

  const r = await requestOnce(url);
  if (!r.ok) {
    console.error(`❌ 请求失败: ${r.error}`);
    process.exitCode = 2;
    return;
  }

  const altSvc = pick(r.headers, 'alt-svc');
  const cfRay = pick(r.headers, 'cf-ray');
  const server = pick(r.headers, 'server');

  console.log(`\n🔎 URL: ${url}`);
  console.log(`HTTP ${r.statusCode}`);
  console.log(`alpn: ${r.alpn}`);
  if (server) console.log(`server: ${server}`);
  if (cfRay) console.log(`cf-ray: ${cfRay}`);

  console.log('─'.repeat(90));
  if (altSvc) {
    console.log('alt-svc:');
    console.log(altSvc);
    const hasH3 = /(^|,|\s)h3=/.test(String(altSvc));
    console.log(`\n宣告 h3: ${hasH3 ? 'YES' : 'NO'}`);
  } else {
    console.log('alt-svc: (none)');
    console.log('\n宣告 h3: NO（可能未启用/未宣告/被中间层移除）');
  }

  console.log('\nTips:');
  console.log('- alt-svc 表示“支持 h3”，不等于“当前已用 h3”。');
  console.log('- 是否实际使用 h3，请用浏览器 DevTools 的 Protocol 列确认。');
}

main();
