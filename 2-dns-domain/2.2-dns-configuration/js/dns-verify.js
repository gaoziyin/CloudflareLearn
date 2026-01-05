/**
 * DNS 解析验证小工具
 *
 * 用途：快速对比不同递归解析器的返回结果，辅助排查“看起来没生效”。
 *
 * 使用方法：
 *   node dns-verify.js example.com NS
 *   node dns-verify.js www.example.com A
 *   node dns-verify.js example.com TXT 1.1.1.1
 *
 * 说明：
 * - 第三个参数可选：指定递归解析器（默认 1.1.1.1）
 * - 支持：A / AAAA / CNAME / NS / MX / TXT
 */

const dns = require('dns');

function usageAndExit() {
  console.log('用法: node dns-verify.js <name> <type> [resolverIp]');
  console.log('示例:');
  console.log('  node dns-verify.js example.com NS');
  console.log('  node dns-verify.js www.example.com A 8.8.8.8');
  process.exit(1);
}

function normalizeType(input) {
  const t = String(input || '').trim().toUpperCase();
  const allowed = new Set(['A', 'AAAA', 'CNAME', 'NS', 'MX', 'TXT']);
  if (!allowed.has(t)) return null;
  return t;
}

async function main() {
  const name = process.argv[2];
  const recordType = normalizeType(process.argv[3]);
  const resolverIp = process.argv[4] || '1.1.1.1';

  if (!name || !recordType) usageAndExit();

  const resolver = new dns.Resolver();
  resolver.setServers([resolverIp]);

  console.log(`\n🔎 Query: ${name}`);
  console.log(`🧾 Type : ${recordType}`);
  console.log(`🛰️  DNS  : ${resolverIp}`);
  console.log('─'.repeat(60));

  try {
    const answers = await resolver.resolve(name, recordType);

    if (!answers || answers.length === 0) {
      console.log('(empty)');
      return;
    }

    if (recordType === 'MX') {
      // MX: [{exchange, priority}, ...]
      for (const item of answers) {
        console.log(`priority=${item.priority} exchange=${item.exchange}`);
      }
      return;
    }

    if (recordType === 'TXT') {
      // TXT: string[][]
      for (const chunks of answers) {
        console.log(chunks.join(''));
      }
      return;
    }

    for (const item of answers) console.log(item);
  } catch (err) {
    console.error(`❌ 查询失败: ${err && err.message ? err.message : String(err)}`);
    process.exitCode = 2;
  }
}

main();
