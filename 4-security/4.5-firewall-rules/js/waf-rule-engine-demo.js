#!/usr/bin/env node
'use strict';

/**
 * WAF / Firewall rules decision demo (offline simulation)
 *
 * This script does NOT send any traffic and does NOT contain attack payloads.
 * It simulates how rule order, scope, and exemptions affect outcomes.
 *
 * Usage:
 *   node .\4-security\4.4-waf-firewall-rules\examples\waf-rule-engine-demo.js
 */

const RULE_ACTION = {
  ALLOW: 'allow',
  LOG: 'log',
  CHALLENGE: 'challenge',
  BLOCK: 'block',
  RATE_LIMIT: 'rate-limit',
};

function padLeft(value, width) {
  const text = String(value);
  return text.length >= width ? text : ' '.repeat(width - text.length) + text;
}

function parseArgs(argv) {
  const args = { rateLimitPerMinute: 8 };

  for (let i = 2; i < argv.length; i++) {
    const token = argv[i];
    if (token === '--rate' && i + 1 < argv.length) {
      args.rateLimitPerMinute = Number(argv[++i]);
    } else if (token === '--help' || token === '-h') {
      args.help = true;
    }
  }

  return args;
}

function formatRequest(req) {
  return `${req.minute.toString().padStart(2, '0')}:${req.second.toString().padStart(2, '0')}  ${padLeft(req.ip, 15)}  ${padLeft(req.method, 4)}  ${req.path}  ua=${req.ua || '(empty)'}`;
}

function buildRateIndex(requests) {
  // key: `${minute}|${ip}` -> count
  const counts = new Map();
  for (const r of requests) {
    const key = `${r.minute}|${r.ip}`;
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return counts;
}

function evaluateRules(req, context) {
  for (const rule of context.rules) {
    const match = rule.match(req, context);
    if (!match) continue;

    return {
      action: rule.action,
      ruleId: rule.id,
      ruleName: rule.name,
      reason: rule.reason(req, context),
    };
  }

  return { action: RULE_ACTION.ALLOW, ruleId: 'default', ruleName: 'default allow', reason: 'no rule matched' };
}

function main() {
  const args = parseArgs(process.argv);
  if (args.help) {
    console.log('Usage: node waf-rule-engine-demo.js [--rate N]');
    console.log('  --rate N   Rate limit threshold per minute per IP (default: 8)');
    process.exit(0);
  }

  // A small, realistic-ish request stream (no attack payloads).
  // Intentional patterns:
  // - Office IP should always be allowed
  // - Sensitive paths should be protected
  // - A burst from one IP triggers rate limit
  const requests = [
    // Normal browsing
    { minute: 0, second: 3, ip: '203.0.113.10', method: 'GET', path: '/', ua: 'Mozilla/5.0' },
    { minute: 0, second: 7, ip: '203.0.113.10', method: 'GET', path: '/products', ua: 'Mozilla/5.0' },

    // Office admin access (should be allowed)
    { minute: 0, second: 11, ip: '198.51.100.20', method: 'GET', path: '/admin', ua: 'Mozilla/5.0' },
    { minute: 0, second: 12, ip: '198.51.100.20', method: 'POST', path: '/admin/login', ua: 'Mozilla/5.0' },

    // External admin probing (should be challenged/blocked)
    { minute: 0, second: 15, ip: '203.0.113.77', method: 'GET', path: '/admin', ua: 'Mozilla/5.0' },
    { minute: 0, second: 16, ip: '203.0.113.77', method: 'POST', path: '/login', ua: 'Mozilla/5.0' },

    // Empty UA from an old client hitting API (should be log or challenge, not instant block)
    { minute: 1, second: 2, ip: '203.0.113.88', method: 'POST', path: '/api/orders', ua: '' },
    { minute: 1, second: 9, ip: '203.0.113.88', method: 'POST', path: '/api/orders', ua: '' },

    // Burst traffic (rate limit)
    { minute: 2, second: 1, ip: '203.0.113.99', method: 'GET', path: '/search?q=cloudflare', ua: 'Mozilla/5.0' },
    { minute: 2, second: 2, ip: '203.0.113.99', method: 'GET', path: '/search?q=waf', ua: 'Mozilla/5.0' },
    { minute: 2, second: 3, ip: '203.0.113.99', method: 'GET', path: '/search?q=rules', ua: 'Mozilla/5.0' },
    { minute: 2, second: 4, ip: '203.0.113.99', method: 'GET', path: '/search?q=rate', ua: 'Mozilla/5.0' },
    { minute: 2, second: 5, ip: '203.0.113.99', method: 'GET', path: '/search?q=log', ua: 'Mozilla/5.0' },
    { minute: 2, second: 6, ip: '203.0.113.99', method: 'GET', path: '/search?q=block', ua: 'Mozilla/5.0' },
    { minute: 2, second: 7, ip: '203.0.113.99', method: 'GET', path: '/search?q=challenge', ua: 'Mozilla/5.0' },
    { minute: 2, second: 8, ip: '203.0.113.99', method: 'GET', path: '/search?q=cdn', ua: 'Mozilla/5.0' },
    { minute: 2, second: 9, ip: '203.0.113.99', method: 'GET', path: '/search?q=dns', ua: 'Mozilla/5.0' },
    { minute: 2, second: 10, ip: '203.0.113.99', method: 'GET', path: '/search?q=tls', ua: 'Mozilla/5.0' },
  ];

  const allowlistedIps = new Set(['198.51.100.20']); // office/VPN exit
  const rateIndex = buildRateIndex(requests);

  // Rule order matters. This order is intentionally “safe-ish”:
  // allowlist -> explicit block -> managed-like -> rate-limit -> default allow
  const rules = [
    {
      id: 'allow-office',
      name: 'Allow office/VPN IPs',
      action: RULE_ACTION.ALLOW,
      match: (req) => allowlistedIps.has(req.ip),
      reason: () => 'trusted source allowlist',
    },
    {
      id: 'block-sensitive-files',
      name: 'Block sensitive file paths (example)',
      action: RULE_ACTION.BLOCK,
      match: (req) => req.path === '/.env' || req.path === '/config.php',
      reason: (req) => `explicitly blocked path: ${req.path}`,
    },
    {
      id: 'protect-admin',
      name: 'Protect /admin and /login (challenge external)',
      action: RULE_ACTION.CHALLENGE,
      match: (req) => {
        const isSensitive = req.path.startsWith('/admin') || req.path === '/login';
        if (!isSensitive) return false;
        return !allowlistedIps.has(req.ip);
      },
      reason: (req) => `sensitive entrypoint: ${req.path}`,
    },
    {
      id: 'managed-like-empty-ua-api',
      name: 'Managed-like: empty UA on POST /api/* (log first)',
      action: RULE_ACTION.LOG,
      match: (req) => req.method === 'POST' && req.path.startsWith('/api/') && (!req.ua || req.ua.trim() === ''),
      reason: () => 'empty UA on API POST (log for investigation)',
    },
    {
      id: 'rate-limit',
      name: 'Rate limit per IP per minute',
      action: RULE_ACTION.RATE_LIMIT,
      match: (req, ctx) => {
        const key = `${req.minute}|${req.ip}`;
        const count = ctx.rateIndex.get(key) || 0;
        return count > ctx.rateLimitPerMinute;
      },
      reason: (req, ctx) => {
        const key = `${req.minute}|${req.ip}`;
        const count = ctx.rateIndex.get(key) || 0;
        return `burst detected: ${count}/min > ${ctx.rateLimitPerMinute}`;
      },
    },
  ];

  const context = {
    rules,
    rateIndex,
    rateLimitPerMinute: args.rateLimitPerMinute,
  };

  console.log('WAF / Firewall rules demo (offline)');
  console.log(`rate limit threshold: ${args.rateLimitPerMinute}/min per IP`);
  console.log('Rule order: allowlist -> blocklist -> challenge sensitive -> log managed-like -> rate-limit -> default allow');
  console.log('──────────────────────────────────────────────────────────────────────────────');

  for (const req of requests) {
    const res = evaluateRules(req, context);
    const line = `${formatRequest(req)}  =>  ${padLeft(res.action, 10)}  (${res.ruleId}) ${res.reason}`;
    console.log(line);
  }

  console.log('\nTips:');
  console.log('- 新规则先用 log 收集命中样本，再逐步收紧。');
  console.log('- 规则尽量缩小范围（路径/方法/来源），并为内部系统留出 allowlist。');
  console.log('- 把“优先级”当成需求的一部分：先 allow 再 block 通常更不容易自锁。');
}

main();
