#!/usr/bin/env node
'use strict';

/**
 * Local simulator for fetch-worker.mjs
 *
 * Starts a local upstream server, then calls worker.fetch(Request) with env.UPSTREAM_BASE.
 */

const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { startUpstream } = require('./upstream-server');

async function run(worker, label, req, env) {
  const res = await worker.fetch(req, env, {});
  const text = await res.text();
  console.log(`\n${label}`);
  console.log(`status: ${res.status}`);
  console.log(`x-worker-demo: ${res.headers.get('x-worker-demo') || ''}`);
  console.log('body:');
  console.log(text);
}

async function main() {
  console.log('Fetch API local sim');
  console.log('───────────────────');

  const upstream = await startUpstream({ port: 0 });
  console.log('Upstream base:', upstream.baseUrl);

  try {
    const workerPath = path.resolve(__dirname, 'fetch-worker.mjs');
    const mod = await import(pathToFileURL(workerPath).href);
    const worker = mod.default;

    const env = { UPSTREAM_BASE: upstream.baseUrl };
    const base = 'http://edge.local';

    await run(worker, 'GET /api/proxy?path=/hello', new Request(base + '/api/proxy?path=/hello', { method: 'GET' }), env);
    await run(worker, 'GET /api/parallel', new Request(base + '/api/parallel', { method: 'GET' }), env);
    await run(worker, 'GET /api/timeout?ms=300 (should timeout)', new Request(base + '/api/timeout?ms=300', { method: 'GET' }), env);
  } finally {
    await upstream.close();
  }
}

main().catch((e) => {
  console.error('Error:', e && e.message ? e.message : e);
  process.exit(1);
});
