#!/usr/bin/env node
'use strict';

/**
 * Local simulator for hello-worker.mjs
 *
 * Loads the Worker module via dynamic import and calls default.fetch(Request).
 * No wrangler required.
 */

const path = require('node:path');
const { pathToFileURL } = require('node:url');

async function runOne(worker, url) {
  const req = new Request(url, { method: 'GET' });
  const res = await worker.fetch(req, {}, {});

  const ct = res.headers.get('content-type') || '';
  const demo = res.headers.get('x-worker-demo') || '';
  const text = await res.text();

  console.log(`\nGET ${new URL(url).pathname}${new URL(url).search}`);
  console.log(`status: ${res.status}`);
  console.log(`x-worker-demo: ${demo}`);
  console.log(`content-type: ${ct}`);
  console.log('body:');
  console.log(text);
}

async function main() {
  const workerPath = path.resolve(__dirname, 'hello-worker.mjs');
  const mod = await import(pathToFileURL(workerPath).href);
  const worker = mod.default;

  if (!worker || typeof worker.fetch !== 'function') {
    throw new Error('Worker module must export default { fetch() }');
  }

  const base = 'http://local.test';

  await runOne(worker, base + '/');
  await runOne(worker, base + '/api/hello?name=alice');
  await runOne(worker, base + '/api/hello?name=' + 'x'.repeat(60));
  await runOne(worker, base + '/not-found');
}

main().catch((e) => {
  console.error('Error:', e && e.message ? e.message : e);
  process.exit(1);
});
