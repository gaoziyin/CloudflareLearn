import http from 'node:http';

import worker from './gateway-worker.mjs';

async function startUpstream(modulePath) {
  const mod = await import(modulePath);

  if (typeof mod.startUsersService === 'function') {
    const svc = await mod.startUsersService({ port: 0 });
    return { base: svc.baseUrl, close: svc.close };
  }
  if (typeof mod.startOrdersService === 'function') {
    const svc = await mod.startOrdersService({ port: 0 });
    return { base: svc.baseUrl, close: svc.close };
  }

  throw new TypeError(`No startUsersService/startOrdersService export in ${modulePath}`);
}

function startGateway({ env }) {
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

    // Build Fetch API Request
    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) {
      if (typeof v === 'string') headers.set(k, v);
      else if (Array.isArray(v)) headers.set(k, v.join(', '));
    }

    const request = new Request(url.toString(), { method: req.method || 'GET', headers });

    let response;
    try {
      response = await worker.fetch(request, env, {});
    } catch (e) {
      res.statusCode = 500;
      res.setHeader('content-type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: 'local sim failed', detail: String(e) }));
      return;
    }

    res.statusCode = response.status;
    response.headers.forEach((v, k) => res.setHeader(k, v));

    const buf = Buffer.from(await response.arrayBuffer());
    res.end(buf);
  });

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        server,
        base: `http://127.0.0.1:${addr.port}`,
      });
    });
  });
}

async function httpJson(url, { headers = {} } = {}) {
  const resp = await fetch(url, { headers });
  const text = await resp.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    body = text;
  }
  return { status: resp.status, headers: Object.fromEntries(resp.headers.entries()), body };
}

function expect(cond, msg) {
  if (!cond) throw new Error(`Assertion failed: ${msg}`);
}

async function main() {
  const users = await startUpstream('./upstream-users.mjs');
  const orders = await startUpstream('./upstream-orders.mjs');

  const env = {
    USERS_BASE: users.base,
    ORDERS_BASE: orders.base,
  };

  const gw = await startGateway({ env });

  try {
    const headersOk = { authorization: 'Bearer demo', 'x-client-id': 'student-1' };

    console.log('== 1) Unauthorized ==');
    const r1 = await httpJson(`${gw.base}/api/users`);
    console.log(r1.status, r1.body);
    expect(r1.status === 401, 'unauthorized should be 401');

    console.log('\n== 2) Users (cache miss) ==');
    const r2 = await httpJson(`${gw.base}/api/users`, { headers: headersOk });
    console.log(r2.status, r2.headers['x-cache'], r2.body?.via);
    expect(r2.status === 200, 'users should be 200');
    expect(r2.headers['x-cache'] === 'miss', 'first users should be cache miss');

    console.log('\n== 3) Users (cache hit) ==');
    const r3 = await httpJson(`${gw.base}/api/users`, { headers: headersOk });
    console.log(r3.status, r3.headers['x-cache'], r3.body?.via);
    expect(r3.status === 200, 'users should be 200');
    expect(r3.headers['x-cache'] === 'hit', 'second users should be cache hit');

    console.log('\n== 4) Aggregate ==');
    const r4 = await httpJson(`${gw.base}/api/aggregate`, { headers: headersOk });
    console.log(r4.status, { totalMs: r4.body?.totalMs });
    expect(r4.status === 200, 'aggregate should be 200');
    expect(Array.isArray(r4.body?.users?.users), 'aggregate.users.users should be array');
    expect(Array.isArray(r4.body?.orders?.orders), 'aggregate.orders.orders should be array');

    console.log('\n== 5) Rate limit (expect one 429) ==');
    let got429 = false;
    for (let i = 0; i < 20; i++) {
      const r = await httpJson(`${gw.base}/api/orders`, { headers: headersOk });
      if (r.status === 429) {
        got429 = true;
        console.log('hit 429 at attempt', i + 1);
        break;
      }
    }
    expect(got429, 'should hit 429 eventually');

    console.log('\n== 6) Timeout (expect 504) ==');
    const r6 = await httpJson(`${gw.base}/api/timeout?delay=400`, { headers: headersOk });
    console.log(r6.status, r6.body);
    expect(r6.status === 504, 'timeout should be 504');

    console.log('\nAll checks passed.');
  } finally {
    await new Promise((r) => gw.server.close(r));
    await users.close();
    await orders.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
