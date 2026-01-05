/**
 * TLS Inspector
 *
 * 目标：对一个 https URL 打印 TLS/证书信息（不依赖外部库）。
 *
 * 使用：
 *   node tls-inspector.js <https_url>
 *
 * 示例：
 *   node tls-inspector.js https://www.cloudflare.com/
 */

const https = require('https');

function usage() {
  console.log('用法: node tls-inspector.js <https_url>');
  process.exit(1);
}

function pick(headers, name) {
  const v = headers[String(name).toLowerCase()];
  return v == null ? null : v;
}

function formatDate(d) {
  if (!d) return '(unknown)';
  const dd = typeof d === 'string' ? new Date(d) : d;
  if (Number.isNaN(dd.getTime())) return String(d);
  return dd.toISOString();
}

function requestOnce(url) {
  return new Promise((resolve) => {
    const u = new URL(url);
    const req = https.request(
      {
        protocol: u.protocol,
        hostname: u.hostname,
        port: u.port || 443,
        path: `${u.pathname}${u.search}`,
        method: 'GET',
        servername: u.hostname, // SNI
        headers: {
          Host: u.hostname,
          'User-Agent': 'CloudflareLearn/tls-inspector',
        },
      },
      (res) => {
        res.resume();
        const socket = res.socket;

        const protocol = socket && socket.getProtocol ? socket.getProtocol() : '(unknown)';
        const cipher = socket && socket.getCipher ? socket.getCipher() : null;
        const alpn = socket && socket.alpnProtocol ? socket.alpnProtocol : '(unknown)';
        const cert = socket && socket.getPeerCertificate ? socket.getPeerCertificate(true) : null;

        resolve({
          ok: true,
          statusCode: res.statusCode,
          headers: res.headers,
          protocol,
          alpn,
          cipher,
          cert,
        });
      }
    );

    req.on('error', (e) => resolve({ ok: false, error: e.message }));
    req.setTimeout(20000, () => req.destroy(new Error('timeout')));
    req.end();
  });
}

function printCert(cert) {
  if (!cert || Object.keys(cert).length === 0) {
    console.log('cert: (none)');
    return;
  }

  // Node may return a chain object; leaf is at cert.subject / cert.issuer
  console.log('cert.subject:', cert.subject || '(unknown)');
  console.log('cert.issuer :', cert.issuer || '(unknown)');
  if (cert.subjectaltname) console.log('cert.SAN   :', cert.subjectaltname);
  if (cert.serialNumber) console.log('cert.serial:', cert.serialNumber);
  if (cert.fingerprint256) console.log('cert.fp256 :', cert.fingerprint256);
  console.log('cert.notBefore:', formatDate(cert.valid_from));
  console.log('cert.notAfter :', formatDate(cert.valid_to));
}

async function main() {
  const url = process.argv[2];
  if (!url || !/^https:\/\//i.test(url)) usage();

  const r = await requestOnce(url);
  if (!r.ok) {
    console.error(`❌ 请求失败: ${r.error}`);
    process.exitCode = 2;
    return;
  }

  console.log(`\n🔎 URL: ${url}`);
  console.log(`HTTP ${r.statusCode}`);
  console.log(`tls: ${r.protocol}`);
  console.log(`alpn: ${r.alpn}`);
  if (r.cipher) console.log(`cipher: ${r.cipher.name} (${r.cipher.version})`);

  const altSvc = pick(r.headers, 'alt-svc');
  const hsts = pick(r.headers, 'strict-transport-security');
  if (altSvc) console.log(`alt-svc: ${altSvc}`);
  if (hsts) console.log(`hsts: ${hsts}`);

  console.log('─'.repeat(90));
  printCert(r.cert);

  console.log('\nTips:');
  console.log('- 橙云代理下，客户端看到的是 Cloudflare 边缘证书；灰云下看到源站证书。');
  console.log('- 若遇到证书错误，优先检查域名匹配(SAN)、有效期、链完整性。');
}

main();
