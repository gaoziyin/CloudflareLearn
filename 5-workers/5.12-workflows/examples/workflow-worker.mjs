import { loadWorkflow, runWorkflow, startWorkflow } from './engine.mjs';

function json(data, { status = 200, headers = {} } = {}) {
  const h = new Headers(headers);
  if (!h.has('content-type')) h.set('content-type', 'application/json; charset=utf-8');
  h.set('x-worker-demo', 'workflows');
  return new Response(JSON.stringify(data, null, 2), { status, headers: h });
}

function reqId(request) {
  const v = request.headers.get('x-request-id');
  if (v && v.trim()) return v.trim();
  return globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : String(Date.now());
}

async function readJson(request) {
  const txt = await request.text();
  if (!txt) return null;
  return JSON.parse(txt);
}

export default {
  async fetch(request, env) {
    const requestId = reqId(request);
    const url = new URL(request.url);

    if (url.pathname === '/health') return new Response('ok', { status: 200 });

    if (url.pathname === '/api/workflows/start' && request.method === 'POST') {
      const body = await readJson(request);
      const workflowId = url.searchParams.get('id') || body?.id;
      if (!workflowId) return json({ error: 'missing id', requestId }, { status: 400 });

      const state = startWorkflow(env, workflowId, body?.input || body);
      const crashAtStep = url.searchParams.get('crashAtStep');

      try {
        const out = await runWorkflow(env, workflowId, { crashAtStep: crashAtStep === null ? null : Number(crashAtStep) });
        return json({ ok: out.status === 'completed', requestId, state: out }, { status: out.status === 'completed' ? 200 : 500 });
      } catch (e) {
        const message = e instanceof Error ? e.message : String(e);
        return json({ ok: false, requestId, error: 'workflow crashed', detail: message, state }, { status: 500 });
      }
    }

    if (url.pathname === '/api/workflows/resume' && request.method === 'POST') {
      const body = await readJson(request);
      const workflowId = url.searchParams.get('id') || body?.id;
      if (!workflowId) return json({ error: 'missing id', requestId }, { status: 400 });

      try {
        const out = await runWorkflow(env, workflowId);
        return json({ ok: out.status === 'completed', requestId, state: out }, { status: out.status === 'completed' ? 200 : 500 });
      } catch (e) {
        const message = e instanceof Error ? e.message : String(e);
        return json({ ok: false, requestId, error: 'resume failed', detail: message }, { status: 500 });
      }
    }

    if (url.pathname === '/api/workflows/status' && request.method === 'GET') {
      const workflowId = url.searchParams.get('id');
      if (!workflowId) return json({ error: 'missing id', requestId }, { status: 400 });
      const state = loadWorkflow(env, workflowId);
      if (!state) return json({ error: 'not found', requestId }, { status: 404 });
      return json({ ok: true, requestId, state }, { status: 200 });
    }

    return json({ error: 'not found', requestId }, { status: 404 });
  },
};
