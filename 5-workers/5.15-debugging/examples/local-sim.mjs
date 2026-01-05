import worker from './debug-worker.mjs';

async function runCase(name, request) {
  const res = await worker.fetch(request, {}, {});
  const body = await res.text();
  return {
    name,
    status: res.status,
    requestId: res.headers.get('x-request-id') || '',
    body,
  };
}

function print(out) {
  console.log(`\n${out.name}`);
  console.log(`status: ${out.status}`);
  if (out.requestId) console.log(`x-request-id: ${out.requestId}`);
  console.log('body:');
  console.log(out.body);
}

async function main() {
  console.log('Debugging local sim');
  console.log('──────────────────');

  // 1) ok
  print(
    await runCase('GET /ok', new Request('http://edge.test/ok', { method: 'GET' }))
  );

  // 2) echo with sensitive headers
  print(
    await runCase(
      'GET /echo (with sensitive headers)',
      new Request('http://edge.test/echo?token=secret', {
        method: 'GET',
        headers: {
          authorization: 'Bearer super-secret',
          cookie: 'sid=abc',
          'x-api-key': 'k123',
          'x-request-id': 'req_demo_123',
        },
      })
    )
  );

  // 3) slow
  print(
    await runCase('GET /slow?ms=120', new Request('http://edge.test/slow?ms=120'))
  );

  // 4) error
  print(await runCase('GET /error', new Request('http://edge.test/error')));
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
