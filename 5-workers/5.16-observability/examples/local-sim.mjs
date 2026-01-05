import worker from './observability-worker.mjs';

async function hit(path, { traceId } = {}) {
  const headers = new Headers();
  if (traceId) headers.set('x-trace-id', traceId);
  const req = new Request(`http://edge.test${path}`, { method: 'GET', headers });
  const res = await worker.fetch(req);
  const text = await res.text();
  return {
    path,
    status: res.status,
    traceId: res.headers.get('x-trace-id') || '',
    contentType: res.headers.get('content-type') || '',
    body: text,
  };
}

function print(out) {
  console.log(`\nGET ${out.path}`);
  console.log(`status: ${out.status}`);
  if (out.traceId) console.log(`x-trace-id: ${out.traceId}`);
  console.log(`content-type: ${out.contentType}`);
  console.log('body:');
  console.log(out.body);
}

async function main() {
  console.log('Observability local sim');
  console.log('──────────────────────');

  // send a few requests
  print(await hit('/ok'));
  print(await hit('/slow?ms=80'));
  print(await hit('/slow?ms=220'));
  print(await hit('/error?type=upstream', { traceId: 'trace_demo_1' }));
  print(await hit('/not-found'));

  // scrape metrics
  const metrics = await hit('/metrics');
  console.log('\n/metrics snapshot (trimmed)');
  console.log('──────────────────────────');
  console.log(metrics.body.split('\n').slice(0, 30).join('\n'));
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
