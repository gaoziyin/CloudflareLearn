/**
 * DoH 查询示例（Cloudflare DNS JSON）
 *
 * 使用：
 *   node doh-query.js <name> <type>
 *
 * 示例：
 *   node doh-query.js example.com A
 *   node doh-query.js cloudflare.com TXT
 *
 * 说明：
 * - 使用 Cloudflare DoH JSON 端点：https://cloudflare-dns.com/dns-query
 * - 通过 Accept: application/dns-json 请求 JSON 结果
 */

const https = require('https');

function usage() {
  console.log('用法: node doh-query.js <name> <type>');
  console.log('type 示例: A | AAAA | CNAME | NS | MX | TXT');
  process.exit(1);
}

function httpGetJson(url, headers) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers }, (res) => {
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

function printAnswer(answer) {
  if (!Array.isArray(answer) || answer.length === 0) {
    console.log('(no answers)');
    return;
  }

  for (const a of answer) {
    // Cloudflare DNS JSON: { name, type, TTL, data }
    const ttl = a.TTL != null ? ` TTL=${a.TTL}` : '';
    console.log(`- type=${a.type}${ttl} data=${a.data}`);
  }
}

async function main() {
  const name = process.argv[2];
  const type = (process.argv[3] || '').trim().toUpperCase();
  if (!name || !type) usage();

  const url = `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${encodeURIComponent(type)}`;

  console.log(`\n🔎 DoH(JSON): ${name} ${type}`);
  console.log(`🌐 URL: ${url}`);
  console.log('─'.repeat(80));

  try {
    const { statusCode, json } = await httpGetJson(url, { accept: 'application/dns-json' });
    console.log(`HTTP: ${statusCode}`);

    // 常见字段：Status/TC/RD/RA/AD/CD
    if (Object.prototype.hasOwnProperty.call(json, 'AD')) console.log(`AD (Authenticated Data): ${json.AD}`);
    if (Object.prototype.hasOwnProperty.call(json, 'CD')) console.log(`CD (Checking Disabled) : ${json.CD}`);

    console.log('\nAnswer:');
    printAnswer(json.Answer);

    if (json.Comment) {
      console.log('\nComment:');
      console.log(json.Comment);
    }
  } catch (e) {
    console.error(`❌ 查询失败: ${e.message}`);
    process.exitCode = 2;
  }
}

main();
