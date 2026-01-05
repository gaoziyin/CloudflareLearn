#!/usr/bin/env node
'use strict';

/**
 * env + secrets demo (teaching-only)
 *
 * Shows:
 * - separating vars from secrets
 * - environment layering (dev/prod)
 * - safe logging (fingerprint instead of plaintext)
 *
 * You can override via process env:
 * - CF_MODE
 * - CF_API_BASE
 * - CF_API_TOKEN
 */

const crypto = require('node:crypto');

function sha256Hex(str) {
  return crypto.createHash('sha256').update(String(str), 'utf8').digest('hex');
}

function fingerprintSecret(secret) {
  if (!secret) return { present: false };
  const hex = sha256Hex(secret);
  return {
    present: true,
    length: String(secret).length,
    sha256Prefix: hex.slice(0, 12),
  };
}

function loadEnv() {
  const mode = (process.env.CF_MODE || 'dev').toLowerCase();

  const baseVars = {
    MODE: mode,
    API_BASE: process.env.CF_API_BASE || 'https://api.example.com',
  };

  // teaching-only: use a fake secret if user did not provide one.
  // In real deployments, secrets come from a secret store (not from code).
  const secrets = {
    API_TOKEN: process.env.CF_API_TOKEN || 'demo_token_do_not_use_in_prod',
  };

  return { vars: baseVars, secrets };
}

function main() {
  console.log('Env + Secrets demo (teaching-only)');
  console.log('────────────────────────────────');

  const { vars, secrets } = loadEnv();

  // Vars are safe-ish to log (still avoid logging sensitive URLs if needed).
  console.log('vars:');
  console.log(`- MODE: ${vars.MODE}`);
  console.log(`- API_BASE: ${vars.API_BASE}`);

  // Secrets: never log plaintext.
  console.log('\nsecrets (safe log):');
  const fp = fingerprintSecret(secrets.API_TOKEN);
  if (!fp.present) {
    console.log('- API_TOKEN: (missing)');
  } else {
    console.log(`- API_TOKEN: present=yes, length=${fp.length}, tokenFingerprint=sha256:${fp.sha256Prefix}`);
  }

  console.log('\nanti-patterns:');
  console.log('- Do NOT print API_TOKEN plaintext in logs.');
  console.log('- Do NOT commit secrets into Git or wrangler.toml.');

  console.log('\nnotes:');
  console.log('- In Workers, env is injected at runtime; your code should not contain secrets.');
  console.log('- Fingerprints help confirm which secret is active without leaking it.');
}

main();
