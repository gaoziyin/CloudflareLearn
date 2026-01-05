function json(body, { status = 200, headers = {} } = {}) {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      ...headers,
    },
  });
}

async function fetchWithTimeout(url, { timeoutMs = 300, headers = {} } = {}) {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(new Error('timeout')), timeoutMs);

  const started = Date.now();
  try {
    const res = await fetch(url, {
      method: 'GET',
      headers,
      signal: controller.signal,
    });
    const ms = Date.now() - started;
    return { ok: true, res, ms };
  } catch (e) {
    const ms = Date.now() - started;
    return { ok: false, error: e && e.message ? e.message : String(e), ms };
  } finally {
    clearTimeout(t);
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const upstreamBase = env && env.UPSTREAM_BASE ? env.UPSTREAM_BASE : 'http://127.0.0.1:8788';

    if (request.method === 'GET' && url.pathname === '/api/proxy') {
      const path = url.searchParams.get('path') || '/hello';
      const target = new URL(path, upstreamBase).toString();

      const out = await fetchWithTimeout(target, {
        timeoutMs: 500,
        headers: {
          accept: 'application/json',
          'x-edge-gw': 'fetch-worker',
        },
      });

      if (!out.ok) {
        return json(
          { error: 'upstream failed', code: 'UPSTREAM_ERROR', detail: out.error, ms: out.ms },
          { status: 502, headers: { 'x-worker-demo': 'fetch-api' } }
        );
      }

      const data = await out.res.json();
      return json(
        { ok: true, via: 'proxy', upstreamUrl: target, ms: out.ms, data },
        { headers: { 'x-worker-demo': 'fetch-api' } }
      );
    }

    if (request.method === 'GET' && url.pathname === '/api/parallel') {
      const aUrl = new URL('/a', upstreamBase).toString();
      const bUrl = new URL('/b', upstreamBase).toString();

      const t0 = Date.now();
      const [a, b] = await Promise.all([
        fetchWithTimeout(aUrl, { timeoutMs: 500 }),
        fetchWithTimeout(bUrl, { timeoutMs: 500 }),
      ]);
      const totalMs = Date.now() - t0;

      if (!a.ok || !b.ok) {
        return json(
          {
            error: 'one of upstream calls failed',
            code: 'UPSTREAM_PARTIAL_FAILURE',
            totalMs,
            a,
            b,
          },
          { status: 502, headers: { 'x-worker-demo': 'fetch-api' } }
        );
      }

      const [aData, bData] = await Promise.all([a.res.json(), b.res.json()]);
      return json(
        { ok: true, via: 'parallel', totalMs, a: { ms: a.ms, data: aData }, b: { ms: b.ms, data: bData } },
        { headers: { 'x-worker-demo': 'fetch-api' } }
      );
    }

    if (request.method === 'GET' && url.pathname === '/api/timeout') {
      const ms = Number(url.searchParams.get('ms') || '300');
      const target = new URL(`/delay?ms=${encodeURIComponent(String(ms))}`, upstreamBase).toString();

      const out = await fetchWithTimeout(target, { timeoutMs: 100 });
      if (!out.ok) {
        return json(
          { error: 'upstream timeout', code: 'UPSTREAM_TIMEOUT', ms: out.ms },
          { status: 504, headers: { 'x-worker-demo': 'fetch-api' } }
        );
      }

      const data = await out.res.json();
      return json(
        { ok: true, via: 'timeout-demo', ms: out.ms, data },
        { headers: { 'x-worker-demo': 'fetch-api' } }
      );
    }

    return json(
      {
        error: 'not found',
        code: 'NOT_FOUND',
        path: url.pathname,
        hint: 'try /api/proxy, /api/parallel, /api/timeout',
      },
      { status: 404, headers: { 'x-worker-demo': 'fetch-api' } }
    );
  },
};
