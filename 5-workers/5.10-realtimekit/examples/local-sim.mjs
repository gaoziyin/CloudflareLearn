import http from 'node:http';

import worker from './realtimekit-worker.mjs';
import { startMediaPlane } from './media-plane.mjs';

function expect(cond, msg) {
  if (!cond) throw new Error(`Assertion failed: ${msg}`);
}

function startWorkerServer({ env }) {
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) {
      if (typeof v === 'string') headers.set(k, v);
      else if (Array.isArray(v)) headers.set(k, v.join(', '));
    }

    const request = new Request(url.toString(), { method: req.method || 'GET', headers });
    const response = await worker.fetch(request, env, {});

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
        baseUrl: `http://127.0.0.1:${addr.port}`,
        close: () => new Promise((r) => server.close(r)),
      });
    });
  });
}

async function getJson(url, { headers = {} } = {}) {
  const resp = await fetch(url, { headers });
  return { status: resp.status, body: await resp.json(), headers: Object.fromEntries(resp.headers.entries()) };
}

async function main() {
  const media = await startMediaPlane({ secret: 'dev-secret' });
  const env = {
    REALTIMEKIT_SHARED_SECRET: 'dev-secret',
    MEDIA_BASE: media.baseUrl,
  };

  const srv = await startWorkerServer({ env });

  try {
    console.log('== 1) Join without token (401) ==');
    const r1 = await getJson(`${srv.baseUrl}/api/join`);
    console.log(r1.status, r1.body);
    expect(r1.status === 401, 'join without token should be 401');

    console.log('\n== 2) Mint token ==');
    const r2 = await getJson(`${srv.baseUrl}/api/token?userId=u1&roomId=lobby&ttl=60`);
    console.log(r2.status, { userId: r2.body.userId, roomId: r2.body.roomId });
    expect(r2.status === 200, 'token should be 200');
    expect(typeof r2.body.token === 'string' && r2.body.token.includes('.'), 'token should look signed');

    console.log('\n== 3) Join with token (200) ==');
    const r3 = await getJson(`${srv.baseUrl}/api/join`, { headers: { authorization: `Bearer ${r2.body.token}` } });
    console.log(r3.status, { sessionId: r3.body?.media?.sessionId, roomId: r3.body?.media?.roomId });
    expect(r3.status === 200, 'join should be 200');
    expect(r3.body?.media?.roomId === 'lobby', 'roomId should match');
    expect(r3.body?.media?.requestId, 'media should receive x-request-id');

    console.log('\nAll checks passed.');
  } finally {
    await srv.close();
    await media.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
