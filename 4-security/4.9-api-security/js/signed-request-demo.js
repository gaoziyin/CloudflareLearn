#!/usr/bin/env node
'use strict';

/**
 * Signed request demo (offline)
 *
 * Demonstrates a simple anti-replay pattern:
 * - X-Timestamp: unix seconds
 * - X-Nonce: random per request
 * - X-Signature: HMAC-SHA256 over canonical string
 *
 * This script does NOT make network requests.
 */

const crypto = require('node:crypto');

const SHARED_SECRET = 'demo-secret-change-me';
const ALLOWED_SKEW_SEC = 60;

function sha256Hex(text) {
  return crypto.createHash('sha256').update(text).digest('hex');
}

function hmacHex(secret, text) {
  return crypto.createHmac('sha256', secret).update(text).digest('hex');
}

function canonicalString(req) {
  // Minimal canonicalization for demo purposes.
  // In production you would define a strict canonical scheme.
  const bodyHash = sha256Hex(req.body || '');
  return [
    req.method.toUpperCase(),
    req.path,
    String(req.headers['x-timestamp'] || ''),
    String(req.headers['x-nonce'] || ''),
    bodyHash,
  ].join('\n');
}

function signRequest(req, secret) {
  const canon = canonicalString(req);
  const sig = hmacHex(secret, canon);
  req.headers['x-signature'] = sig;
  return req;
}

function makeRequest({ method, path, body, timestampSec, nonce }) {
  return {
    method,
    path,
    body: body || '',
    headers: {
      'x-timestamp': String(timestampSec),
      'x-nonce': String(nonce),
      'content-type': 'application/json',
    },
  };
}

function createServerVerifier() {
  // nonce store with simple TTL behavior (in-memory demo)
  const seenNonces = new Map();

  function gc(nowSec) {
    for (const [nonce, ts] of seenNonces.entries()) {
      if (nowSec - ts > ALLOWED_SKEW_SEC * 2) seenNonces.delete(nonce);
    }
  }

  return function verify(req, nowSec) {
    gc(nowSec);

    const ts = Number(req.headers['x-timestamp']);
    const nonce = String(req.headers['x-nonce'] || '');
    const sig = String(req.headers['x-signature'] || '');

    if (!Number.isFinite(ts) || !nonce || !sig) {
      return { ok: false, status: 401, reason: 'missing timestamp/nonce/signature' };
    }

    if (Math.abs(nowSec - ts) > ALLOWED_SKEW_SEC) {
      return { ok: false, status: 403, reason: 'expired timestamp (outside allowed window)' };
    }

    if (seenNonces.has(nonce)) {
      return { ok: false, status: 403, reason: 'replay detected (nonce reused)' };
    }

    const expected = hmacHex(SHARED_SECRET, canonicalString(req));
    // timing-safe compare for demo completeness
    const a = Buffer.from(sig, 'hex');
    const b = Buffer.from(expected, 'hex');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return { ok: false, status: 403, reason: 'bad signature' };
    }

    seenNonces.set(nonce, ts);
    return { ok: true, status: 200, reason: 'ok' };
  };
}

function printResult(label, res) {
  const status = res.ok ? 'OK ' : 'ERR';
  console.log(`${status} ${label} -> HTTP ${res.status} (${res.reason})`);
}

function main() {
  const nowSec = Math.floor(Date.now() / 1000);
  const verify = createServerVerifier();

  // 1) Valid request
  const req1 = signRequest(
    makeRequest({
      method: 'POST',
      path: '/api/orders',
      body: JSON.stringify({ sku: 'A-123', qty: 1 }),
      timestampSec: nowSec,
      nonce: crypto.randomUUID(),
    }),
    SHARED_SECRET
  );

  const r1 = verify(req1, nowSec);
  printResult('valid request', r1);

  // 2) Tamper body after signing (use a fresh nonce/time so we hit signature failure, not replay)
  const req3 = JSON.parse(JSON.stringify(req1));
  req3.body = JSON.stringify({ sku: 'A-123', qty: 999 });
  req3.headers['x-timestamp'] = String(nowSec + 3);
  req3.headers['x-nonce'] = crypto.randomUUID();
  const r2 = verify(req3, nowSec + 3);
  printResult('tampered body (bad signature)', r2);

  // 3) Replay the same request
  const r3 = verify(req1, nowSec + 4);
  printResult('replay same request', r3);

  // 4) Expired timestamp
  const req4 = signRequest(
    makeRequest({
      method: 'POST',
      path: '/api/orders',
      body: JSON.stringify({ sku: 'B-456', qty: 1 }),
      timestampSec: nowSec - 3600,
      nonce: crypto.randomUUID(),
    }),
    SHARED_SECRET
  );
  const r4 = verify(req4, nowSec);
  printResult('expired timestamp', r4);

  console.log('\nNotes:');
  console.log(`- allowed timestamp skew: ±${ALLOWED_SKEW_SEC}s`);
  console.log('- production 通常还会把 key/token 与权限系统结合，并对 nonce 做更可靠的存储（例如 KV/DO/DB）。');
}

main();
