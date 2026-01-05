/**
 * DNSSEC 快速检查（DoH JSON）
 *
 * 用途：在不依赖 dig 的情况下，快速观察 DNSSEC 相关信号（如 AD 标记）。
 *
 * 默认使用 Google DoH JSON API（稳定返回 ad/cd 字段）：
 *   https://dns.google/resolve?name=...&type=...&do=1
 *
 * 使用：
 *   node dnssec-check.js <name> <type>
 *
 * 示例：
 *   node dnssec-check.js cloudflare.com A
 *   node dnssec-check.js cloudflare.com DNSKEY
 */

const https = require('https');

function usage() {
  console.log('用法: node dnssec-check.js <name> <type>');
  console.log('type 示例: A | AAAA | CNAME | NS | MX | TXT | DNSKEY | DS | RRSIG');
  process.exit(1);
}

function httpGetJson(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { accept: 'application/dns-json' } }, (res) => {
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => {
          try {
            resolve({ statusCode: res.statusCode, json: JSON.parse(data) });
          } catch (e) {
            reject(new Error(`JSON 解析失败: ${e.message}`));
          }
        });
      })
      .on('error', reject);
  });
}

function printAnswers(list) {
  if (!Array.isArray(list) || list.length === 0) {
    console.log('(no answers)');
    return;
  }

  for (const a of list) {
    // Google DoH JSON: { name, type, TTL, data }
    const ttl = a.TTL != null ? ` TTL=${a.TTL}` : '';
    console.log(`- type=${a.type}${ttl} data=${a.data}`);
  }
}

async function main() {
  const name = process.argv[2];
  const type = (process.argv[3] || '').trim().toUpperCase();
  if (!name || !type) usage();

  const url = `https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${encodeURIComponent(type)}&do=1`;

  console.log(`\n🔎 DoH: ${url}`);
  console.log('─'.repeat(80));

  try {
    const { statusCode, json } = await httpGetJson(url);
    console.log(`HTTP: ${statusCode}`);

    // 常见字段：Status, TC, RD, RA, AD, CD
    if (Object.prototype.hasOwnProperty.call(json, 'AD')) console.log(`AD (Authenticated Data): ${json.AD}`);
    if (Object.prototype.hasOwnProperty.call(json, 'CD')) console.log(`CD (Checking Disabled) : ${json.CD}`);

    console.log('\nAnswer:');
    printAnswers(json.Answer);

    if (json.Comment) {
      console.log('\nComment:');
      console.log(json.Comment);
    }
  } catch (e) {
    console.error(`❌ 请求失败: ${e.message}`);
    process.exitCode = 2;
  }
}

main();
