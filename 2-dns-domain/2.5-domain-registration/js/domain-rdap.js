/**
 * RDAP 域名信息查询（替代传统 WHOIS 的方向）
 *
 * 使用：
 *   node domain-rdap.js <domain>
 *
 * 示例：
 *   node domain-rdap.js cloudflare.com
 */

const https = require('https');

function usage() {
  console.log('用法: node domain-rdap.js <domain>');
  process.exit(1);
}

function httpGetJson(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { accept: 'application/rdap+json' } }, (res) => {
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

function pickEvent(events, action) {
  if (!Array.isArray(events)) return null;
  const ev = events.find((e) => e && String(e.eventAction || '').toLowerCase() === action);
  return ev ? ev.eventDate : null;
}

function pickRegistrar(entities) {
  if (!Array.isArray(entities)) return null;
  // 尝试找 role=registrar 的 entity
  for (const ent of entities) {
    const roles = (ent && ent.roles) || [];
    if (Array.isArray(roles) && roles.map((r) => String(r).toLowerCase()).includes('registrar')) {
      // vcardArray: ['vcard', [[key, {}, 'text', value], ...]]
      const v = ent.vcardArray;
      if (Array.isArray(v) && Array.isArray(v[1])) {
        const org = v[1].find((row) => Array.isArray(row) && row[0] === 'fn');
        if (org && org[3]) return org[3];
      }
    }
  }
  return null;
}

async function main() {
  const domain = process.argv[2];
  if (!domain) usage();

  // rdap.org 是一个聚合入口，适合教学与快速查询
  const url = `https://rdap.org/domain/${encodeURIComponent(domain)}`;

  console.log(`\n🔎 RDAP: ${url}`);
  console.log('─'.repeat(80));

  try {
    const { statusCode, json } = await httpGetJson(url);
    console.log(`HTTP: ${statusCode}`);

    if (!json || typeof json !== 'object') {
      console.log('返回为空或非JSON对象');
      return;
    }

    const registrar = pickRegistrar(json.entities);
    const statuses = Array.isArray(json.status) ? json.status : [];
    const nameservers = Array.isArray(json.nameservers)
      ? json.nameservers.map((ns) => ns && ns.ldhName).filter(Boolean)
      : [];

    const created = pickEvent(json.events, 'registration');
    const updated = pickEvent(json.events, 'last changed');
    const expires = pickEvent(json.events, 'expiration');

    console.log(`Domain    : ${json.ldhName || domain}`);
    if (registrar) console.log(`Registrar : ${registrar}`);
    if (created) console.log(`Created   : ${created}`);
    if (updated) console.log(`Updated   : ${updated}`);
    if (expires) console.log(`Expires   : ${expires}`);

    console.log('\nStatus:');
    if (statuses.length === 0) console.log('(none)');
    else for (const s of statuses) console.log(`- ${s}`);

    console.log('\nNameservers:');
    if (nameservers.length === 0) console.log('(none)');
    else for (const ns of nameservers) console.log(`- ${ns}`);

    console.log('\nTips:');
    console.log('- 看到 clientTransferProhibited 往往表示启用了转移锁(需在注册商解锁)。');
    console.log('- RDAP 返回可能因TLD/隐私策略而字段不同；以注册商控制台为准。');
  } catch (e) {
    console.error(`❌ 查询失败: ${e.message}`);
    process.exitCode = 2;
  }
}

main();
