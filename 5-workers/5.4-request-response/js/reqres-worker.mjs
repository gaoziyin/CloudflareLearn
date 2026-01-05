export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (request.method === 'GET' && url.pathname === '/inspect') {
      const name = url.searchParams.get('name') || '';
      const ua = request.headers.get('user-agent') || '';
      const accept = request.headers.get('accept') || '';

      return json(
        {
          method: request.method,
          path: url.pathname,
          query: Object.fromEntries(url.searchParams.entries()),
          name,
          headers: {
            'user-agent': ua,
            accept,
          },
        },
        { headers: { 'x-worker-demo': 'request-response' } }
      );
    }

    if (request.method === 'POST' && url.pathname === '/api/echo') {
      const contentType = request.headers.get('content-type') || '';
      if (!contentType.toLowerCase().includes('application/json')) {
        return json(
          { error: 'expected application/json', code: 'BAD_CONTENT_TYPE' },
          { status: 400, headers: { 'x-worker-demo': 'request-response' } }
        );
      }

      const { ok, value, error } = await readJsonWithLimit(request, 8 * 1024);
      if (!ok) {
        return json(
          { error, code: 'BAD_JSON' },
          { status: 400, headers: { 'x-worker-demo': 'request-response' } }
        );
      }

      // Small schema-ish validation
      if (value && typeof value === 'object' && typeof value.msg === 'string' && value.msg.length > 100) {
        return json(
          { error: 'msg too long (max 100)', code: 'BAD_INPUT' },
          { status: 400, headers: { 'x-worker-demo': 'request-response' } }
        );
      }

      return json(
        {
          ok: true,
          echo: value,
        },
        { headers: { 'x-worker-demo': 'request-response' } }
      );
    }

    // Method not allowed for known paths
    if (url.pathname === '/inspect' || url.pathname === '/api/echo') {
      return json(
        { error: 'method not allowed', code: 'METHOD_NOT_ALLOWED' },
        { status: 405, headers: { 'x-worker-demo': 'request-response' } }
      );
    }

    return json(
      { error: 'not found', code: 'NOT_FOUND', path: url.pathname },
      { status: 404, headers: { 'x-worker-demo': 'request-response' } }
    );
  },
};

function json(body, { status = 200, headers = {} } = {}) {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      ...headers,
    },
  });
}

async function readJsonWithLimit(request, maxBytes) {
  // Use text() for portability; enforce limit by buffering and checking length.
  // In production you might stream with a reader to avoid buffering.
  try {
    const text = await request.text();
    const bytes = Buffer.byteLength(text, 'utf8');
    if (bytes > maxBytes) {
      return { ok: false, error: `body too large (${bytes} bytes, max ${maxBytes})` };
    }
    const value = JSON.parse(text);
    return { ok: true, value };
  } catch (e) {
    return { ok: false, error: e && e.message ? e.message : 'invalid json' };
  }
}
