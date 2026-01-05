#!/usr/bin/env node
'use strict';

/**
 * Local simulator for reqres-worker.mjs
 *
 * Runs a few requests against worker.fetch(Request).
 */

const path = require('node:path');
const { pathToFileURL } = require('node:url');

async function run(worker, label, req) {
  const res = await worker.fetch(req, {}, {});
  const body = await res.text();
  const demo = res.headers.get('x-worker-demo') || '';

  console.log(`\n${label}`);
  console.log(`status: ${res.status}`);
  console.log(`x-worker-demo: ${demo}`);
  console.log('body:');
  console.log(body);
}

async function main() {
  const workerPath = path.resolve(__dirname, 'reqres-worker.mjs');
  const mod = await import(pathToFileURL(workerPath).href);
  const worker = mod.default;

  if (!worker || typeof worker.fetch !== 'function') throw new Error('Worker module must export default { fetch() }');

  const base = 'http://local.test';

  await run(worker, 'GET /inspect?name=alice', new Request(base + '/inspect?name=alice', { method: 'GET', headers: { accept: 'application/json' } }));

  await run(
    worker,
    'POST /api/echo (missing content-type)',
    new Request(base + '/api/echo', { method: 'POST', body: JSON.stringify({ msg: 'hi' }) })
  );

  await run(
    worker,
    'POST /api/echo (invalid JSON)',
    new Request(base + '/api/echo', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"msg":' })
  );

  await run(
    worker,
    'POST /api/echo (ok)',
    new Request(base + '/api/echo', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ msg: 'hello' }) })
  );

  await run(
    worker,
    'POST /api/echo (too large)',
    new Request(base + '/api/echo', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ msg: 'x'.repeat(9000) }),
    })
  );

  await run(worker, 'GET /not-found', new Request(base + '/nope', { method: 'GET' }));
}

main().catch((e) => {
  console.error('Error:', e && e.message ? e.message : e);
  process.exit(1);
});
