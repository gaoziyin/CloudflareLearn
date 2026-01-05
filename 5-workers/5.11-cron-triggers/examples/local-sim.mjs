import worker from './cron-worker.mjs';

function expect(cond, msg) {
  if (!cond) throw new Error(`Assertion failed: ${msg}`);
}

async function readState(env) {
  const resp = await worker.fetch(new Request('http://local/state'), env, {});
  return await resp.json();
}

async function main() {
  const env = {};
  const ctx = { waitUntil() {} };

  const fixedTime = Date.now();

  console.log('== 1) First scheduled run ==');
  await worker.scheduled({ cron: '0 * * * *', scheduledTime: fixedTime }, env, ctx);
  const s1 = await readState(env);
  console.log(s1);
  expect(s1.runs === 1, 'runs should be 1 after first run');

  console.log('\n== 2) Duplicate scheduled run (same hour bucket) ==');
  await worker.scheduled({ cron: '0 * * * *', scheduledTime: fixedTime + 10_000 }, env, ctx);
  const s2 = await readState(env);
  console.log(s2);
  expect(s2.runs === 1, 'runs should still be 1 due to idempotency');

  console.log('\n== 3) Next hour bucket should run again ==');
  await worker.scheduled({ cron: '0 * * * *', scheduledTime: fixedTime + 60 * 60 * 1000 }, env, ctx);
  const s3 = await readState(env);
  console.log(s3);
  expect(s3.runs === 2, 'runs should be 2 in next hour bucket');

  console.log('\nAll checks passed.');
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
