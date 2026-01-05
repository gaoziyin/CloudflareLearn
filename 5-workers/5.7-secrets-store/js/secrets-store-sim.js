#!/usr/bin/env node
'use strict';

/**
 * Secrets Store simulator (teaching-only)
 *
 * Demonstrates:
 * - centralized secret lookup (simulated)
 * - network latency + TTL cache
 * - rotation with versions
 * - safe logging (fingerprint, never plaintext)
 *
 * This does NOT represent Cloudflare's actual implementation.
 */

const crypto = require('node:crypto');

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function sha256Hex(str) {
  return crypto.createHash('sha256').update(String(str), 'utf8').digest('hex');
}

function fingerprint(secret) {
  if (secret == null) return '(missing)';
  const s = String(secret);
  return `sha256:${sha256Hex(s).slice(0, 12)} len=${s.length}`;
}

class SecretsStoreSim {
  constructor({ networkDelayMs = 120 } = {}) {
    this.networkDelayMs = networkDelayMs;
    /** @type {Map<string, Array<{version:number, value:string, createdAt:number}>>} */
    this.db = new Map();
  }

  putNew(name, value) {
    const list = this.db.get(name) || [];
    const version = (list[list.length - 1]?.version || 0) + 1;
    list.push({ version, value, createdAt: Date.now() });
    this.db.set(name, list);
    return version;
  }

  rotate(name) {
    const newVal = crypto.randomBytes(18).toString('base64url');
    return this.putNew(name, newVal);
  }

  async getLatest(name) {
    // Simulate a remote call
    await sleep(this.networkDelayMs);

    const list = this.db.get(name) || [];
    if (!list.length) return null;
    return list[list.length - 1];
  }
}

class SecretClient {
  constructor(store, { ttlMs = 1000 } = {}) {
    this.store = store;
    this.ttlMs = ttlMs;
    /** @type {Map<string, {expiresAt:number, version:number, value:string}>} */
    this.cache = new Map();
  }

  async getSecret(name) {
    const now = Date.now();
    const cached = this.cache.get(name);
    if (cached && cached.expiresAt > now) {
      return { fromCache: true, version: cached.version, value: cached.value };
    }

    const latest = await this.store.getLatest(name);
    if (!latest) return { fromCache: false, version: 0, value: null };

    this.cache.set(name, {
      expiresAt: now + this.ttlMs,
      version: latest.version,
      value: latest.value,
    });

    return { fromCache: false, version: latest.version, value: latest.value };
  }
}

async function workerFlow(client) {
  // Simulate two routes: /public does not need secrets; /api needs secrets.
  const routes = ['/public', '/api', '/api', '/public', '/api'];

  console.log('Worker simulation:');
  for (const r of routes) {
    if (r === '/public') {
      console.log(`- ${r}: no secret needed`);
      continue;
    }

    const s = await client.getSecret('UPSTREAM_API_TOKEN');
    const cache = s.fromCache ? 'HIT' : 'MISS';
    console.log(`- ${r}: secret ${cache}, version=v${s.version}, fp=${fingerprint(s.value)}`);

    // Never log plaintext!
  }
}

async function main() {
  console.log('Secrets Store simulator (teaching-only)');
  console.log('────────────────────────────────────────');

  const store = new SecretsStoreSim({ networkDelayMs: 150 });
  store.putNew('UPSTREAM_API_TOKEN', 'demo_token_do_not_use_in_prod');

  const client = new SecretClient(store, { ttlMs: 1200 });

  console.log('Initial reads (expect MISS then HIT within TTL):');
  await workerFlow(client);

  console.log('\nRotate secret (new version appears):');
  const newV = store.rotate('UPSTREAM_API_TOKEN');
  console.log(`- rotated to v${newV} (value not shown)`);

  console.log('\nReads after rotation:');
  // Depending on TTL, first read might still be cached old version.
  await workerFlow(client);

  console.log('\nWait for cache TTL to expire...');
  await sleep(1300);

  console.log('\nReads after TTL expiry (should fetch latest):');
  await workerFlow(client);

  console.log('\nNotes:');
  console.log('- Real secret stores add access control, audit logs, and stronger guarantees.');
  console.log('- Caching reduces latency but interacts with rotation; keep TTL short enough for your risk.');
}

main().catch((e) => {
  console.error('Error:', e && e.message ? e.message : e);
  process.exit(1);
});
