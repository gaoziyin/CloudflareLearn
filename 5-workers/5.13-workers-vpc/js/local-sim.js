// End-to-end local simulation for Workers VPC chapter.
// Starts a private origin, then calls the worker's fetch handler.

import crypto from 'node:crypto';
import worker from './vpc-worker.mjs';
import { startPrivateOrigin } from './private-origin.js';

async function call(workerFetch, { url, env }) {
  const req = new Request(url, { method: 'GET', headers: { accept: 'application/json' } });
  const res = await workerFetch(req, env, {});
  const body = await res.text();
  return { status: res.status, headers: Object.fromEntries(res.headers.entries()), body };
}

function print(title, out) {
  console.log(`\n${title}`);
  console.log(`status: ${out.status}`);
  if (out.headers['x-worker-demo']) console.log(`x-worker-demo: ${out.headers['x-worker-demo']}`);
  console.log('body:');
  console.log(out.body);
}

async function main() {
  console.log('Workers VPC local sim');
  console.log('────────────────────');

  const vpcToken = crypto.randomBytes(12).toString('hex');
  const privateOrigin = await startPrivateOrigin({ vpcToken });

  const env = {
    PRIVATE_ORIGIN_BASE: privateOrigin.baseUrl,
    VPC_TOKEN: vpcToken,
  };

  console.log(`Private origin: ${privateOrigin.baseUrl}`);

  // 1) Allowed path
  const ok = await call(worker.fetch, {
    url: 'http://local.test/api/private?path=/internal/health',
    env,
  });
  print('GET /api/private?path=/internal/health (allowed)', ok);

  // 2) Denied path by policy
  const deny = await call(worker.fetch, {
    url: 'http://local.test/api/private?path=/internal/admin',
    env,
  });
  print('GET /api/private?path=/internal/admin (policy deny)', deny);

  // 3) Missing token in env -> 500
  const missingToken = await call(worker.fetch, {
    url: 'http://local.test/api/private?path=/internal/profile',
    env: { ...env, VPC_TOKEN: '' },
  });
  print('GET /api/private?path=/internal/profile (missing token)', missingToken);

  await privateOrigin.close();
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
