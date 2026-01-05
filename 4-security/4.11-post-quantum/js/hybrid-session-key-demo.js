#!/usr/bin/env node
'use strict';

/**
 * Hybrid session key demo (teaching-only)
 *
 * This script shows how a final session key can be derived from multiple
 * shared secrets via HKDF.
 *
 * - Classic part: X25519 key agreement (real)
 * - PQC part: simulated shared secret (random bytes) to demonstrate composition
 *
 * No third-party dependencies.
 */

const crypto = require('node:crypto');

function hex(buf, max = 24) {
  const h = Buffer.from(buf).toString('hex');
  if (h.length <= max) return h;
  return h.slice(0, max) + '…';
}

function hkdfSha256(ikm, salt, info, length) {
  // Node supports hkdfSync in modern versions.
  return crypto.hkdfSync('sha256', ikm, salt, info, length);
}

function main() {
  console.log('Hybrid session key demo (teaching-only)');
  console.log('────────────────────────────────────────');

  // 1) Classic key agreement (X25519)
  const client = crypto.generateKeyPairSync('x25519');
  const server = crypto.generateKeyPairSync('x25519');

  const ecdhClient = crypto.diffieHellman({
    privateKey: client.privateKey,
    publicKey: server.publicKey,
  });

  const ecdhServer = crypto.diffieHellman({
    privateKey: server.privateKey,
    publicKey: client.publicKey,
  });

  const same = crypto.timingSafeEqual(ecdhClient, ecdhServer);
  console.log(`ecdhSecret(client) = ${hex(ecdhClient)} (len=${ecdhClient.length})`);
  console.log(`ecdhSecret(server) = ${hex(ecdhServer)} (len=${ecdhServer.length})`);
  console.log(`ecdh secrets equal: ${same ? 'YES' : 'NO'}`);

  // 2) Simulated PQC shared secret
  // In real life this would come from a PQC KEM (e.g., client encapsulates using
  // server PQ public key; server decaps with private key; both obtain same secret).
  // Here we generate one shared value to demonstrate KDF composition only.
  const pqcSecret = crypto.randomBytes(32);
  console.log(`pqcSecret(simulated) = ${hex(pqcSecret)} (len=${pqcSecret.length})`);

  // 3) Combine secrets
  // Combine inputs into a single IKM. A typical construction is to concatenate
  // or use a structured transcript. We keep it simple for teaching.
  const ikm = Buffer.concat([ecdhClient, pqcSecret]);

  // Salt and info can include handshake context / transcript hash.
  const salt = crypto.randomBytes(16);
  const info = Buffer.from('CloudflareLearn hybrid session key v1', 'utf8');

  const sessionKey = hkdfSha256(ikm, salt, info, 32);
  console.log(`sessionKey(HKDF) = ${hex(sessionKey)} (len=${sessionKey.length})`);

  // Sanity: if we change either secret, key changes.
  const sessionKeyNoPqc = hkdfSha256(Buffer.concat([ecdhClient, Buffer.alloc(32, 0)]), salt, info, 32);
  const changed = !crypto.timingSafeEqual(sessionKey, sessionKeyNoPqc);
  console.log(`changing pqcSecret changes key: ${changed ? 'YES' : 'NO'}`);

  console.log('\nNotes:');
  console.log('- This does NOT implement real PQC algorithms; pqcSecret is simulated.');
  console.log('- The key idea is: multiple secrets -> KDF -> one traffic key.');
}

main();
