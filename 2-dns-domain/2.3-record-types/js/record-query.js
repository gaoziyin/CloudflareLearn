/**
 * DNS 记录查询示例
 *
 * 用途：用指定递归解析器查询某条记录，建立“记录类型 ↔ 返回结构”的直觉。
 *
 * 使用：
 *   node record-query.js <name> <type> [resolverIp]
 *
 * 示例：
 *   node record-query.js cloudflare.com A 1.1.1.1
 *   node record-query.js cloudflare.com MX 8.8.8.8
 */

const dns = require('dns');

function usage() {
  console.log('用法: node record-query.js <name> <type> [resolverIp]');
  console.log('type 支持: A | AAAA | CNAME | NS | MX | TXT');
  process.exit(1);
}

function normalizeType(v) {
  const t = String(v || '').trim().toUpperCase();
  const allowed = new Set(['A', 'AAAA', 'CNAME', 'NS', 'MX', 'TXT']);
  return allowed.has(t) ? t : null;
}

async function main() {
  const name = process.argv[2];
  const type = normalizeType(process.argv[3]);
  const resolverIp = process.argv[4] || '1.1.1.1';

  if (!name || !type) usage();

  const resolver = new dns.Resolver();
  resolver.setServers([resolverIp]);

  console.log(`\n🔎 ${name}`);
  console.log(`🧾 ${type}`);
  console.log(`🛰️  ${resolverIp}`);
  console.log('─'.repeat(60));

  try {
    const answers = await resolver.resolve(name, type);

    if (!answers || answers.length === 0) {
      console.log('(empty)');
      return;
    }

    if (type === 'MX') {
      for (const a of answers) console.log(`priority=${a.priority} exchange=${a.exchange}`);
      return;
    }

    if (type === 'TXT') {
      for (const chunks of answers) console.log(chunks.join(''));
      return;
    }

    for (const a of answers) console.log(a);
  } catch (e) {
    console.error(`❌ 查询失败: ${e && e.message ? e.message : String(e)}`);
    process.exitCode = 2;
  }
}

main();
