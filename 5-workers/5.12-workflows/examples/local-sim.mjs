import http from 'node:http';

import worker from './workflow-worker.mjs';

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

    const chunks = [];
    for await (const c of req) chunks.push(c);
    const body = chunks.length ? Buffer.concat(chunks) : null;

    const request = new Request(url.toString(), {
      method: req.method || 'GET',
      headers,
      body: body ? body : undefined,
    });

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
        baseUrl: `http://127.0.0.1:${addr.port}`,
        close: () => new Promise((r) => server.close(r)),
      });
    });
  });
}

async function httpJson(url, { method = 'GET', body } = {}) {
  const resp = await fetch(url, {
    method,
    headers: body ? { 'content-type': 'application/json; charset=utf-8' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: resp.status, body: await resp.json() };
}

async function main() {
  const env = {};
  const srv = await startWorkerServer({ env });

  try {
    const id = 'wf_demo_1';

    console.log('== 1) Start workflow with simulated crash ==');
    const start = await httpJson(`${srv.baseUrl}/api/workflows/start?id=${id}&crashAtStep=2`, {
      method: 'POST',
      body: { input: { userId: 'u1', amount: 42 } },
    });
    console.log(start.status, start.body.error || 'ok');
    expect(start.status === 500, 'start should crash and return 500');

    console.log('\n== 2) Status should be running with checkpoint < completed ==');
    const st1 = await httpJson(`${srv.baseUrl}/api/workflows/status?id=${id}`);
    console.log(st1.status, { status: st1.body?.state?.status, stepIndex: st1.body?.state?.stepIndex });
    expect(st1.status === 200, 'status should be 200');
    expect(st1.body.state.status === 'running', 'workflow should still be running after crash');

    console.log('\n== 3) Resume workflow to completion ==');
    const resume = await httpJson(`${srv.baseUrl}/api/workflows/resume?id=${id}`, { method: 'POST', body: { id } });
    console.log(resume.status, resume.body.state?.status);
    expect(resume.status === 200, 'resume should complete with 200');
    expect(resume.body.state.status === 'completed', 'workflow should be completed');

    console.log('\n== 4) Verify transient retry happened for charge step ==');
    const trace = resume.body.state.trace || [];
    const chargeAttempts = trace.filter((t) => t.step === 'charge');
    console.log({ chargeEvents: chargeAttempts.length });
    expect(chargeAttempts.length >= 2, 'charge should have at least 2 events (fail then succeed)');

    console.log('\nAll checks passed.');
  } finally {
    await srv.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
