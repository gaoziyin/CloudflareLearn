function json(data, { status = 200, headers = {} } = {}) {
  const h = new Headers(headers);
  if (!h.has('content-type')) h.set('content-type', 'application/json; charset=utf-8');
  h.set('x-worker-demo', 'api-gateway');
  return new Response(JSON.stringify(data, null, 2), { status, headers: h });
}

function ensureRequestId(request) {
  const hdr = request.headers.get('x-request-id');
  if (hdr && hdr.trim()) return hdr.trim();
  return globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : String(Date.now());
}

function redactHeaders(headers) {
  const out = {};
  for (const [k, v] of headers.entries()) {
    const lower = k.toLowerCase();
    if (lower === 'authorization' || lower === 'cookie' || lower === 'set-cookie') out[lower] = '[redacted]';
    else out[lower] = v;
  }
  return out;
}

function log(obj) {
  console.log(JSON.stringify({ ts: new Date().toISOString(), ...obj }));
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function fetchWithTimeout(url, { timeoutMs, headers }) {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { method: 'GET', headers, signal: controller.signal });
  } finally {
    clearTimeout(t);
  }
}

// In-memory rate limiter (teaching-only)
const buckets = new Map();
function rateLimit({ key, capacity = 5, refillMs = 2000 }) {
  const now = Date.now();
  const cur = buckets.get(key) || { tokens: capacity, last: now };

  const elapsed = now - cur.last;
  if (elapsed > 0) {
    const refill = (elapsed / refillMs) * capacity;
    cur.tokens = Math.min(capacity, cur.tokens + refill);
    cur.last = now;
  }

  if (cur.tokens < 1) {
    buckets.set(key, cur);
    return { allowed: false, remaining: 0 };
  }

  cur.tokens -= 1;
  buckets.set(key, cur);
  return { allowed: true, remaining: Math.floor(cur.tokens) };
}

// Tiny TTL cache for /api/users
const cache = new Map();
function cacheGet(key) {
  const e = cache.get(key);
  if (!e) return null;
  if (e.expiresAt <= Date.now()) {
    cache.delete(key);
    return null;
  }
  return e.value;
}
function cacheSet(key, value, ttlMs) {
  cache.set(key, { value, expiresAt: Date.now() + ttlMs });
}

export default {
  async fetch(request, env) {
    const requestId = ensureRequestId(request);
    const url = new URL(request.url);

    const commonHeaders = { 'x-request-id': requestId };

    // health
    if (url.pathname === '/health') {
      return new Response('ok', { status: 200, headers: { ...commonHeaders, 'x-worker-demo': 'api-gateway' } });
    }

    // auth
    if (url.pathname.startsWith('/api/')) {
      const auth = request.headers.get('authorization') || '';
      if (auth !== 'Bearer demo') {
        return json({ error: 'unauthorized', code: 'UNAUTHORIZED', requestId }, { status: 401, headers: commonHeaders });
      }
    }

    // rate limit
    const clientId = request.headers.get('x-client-id') || 'anon';
    const bucketKey = `${clientId}:${url.pathname}`;
    const rl = rateLimit({ key: bucketKey });
    if (!rl.allowed) {
      return json(
        { error: 'rate limited', code: 'RATE_LIMITED', requestId },
        { status: 429, headers: { ...commonHeaders, 'retry-after': '2' } }
      );
    }

    const timeoutMs = 200;

    log({
      level: 'info',
      msg: 'request_in',
      requestId,
      path: url.pathname,
      clientId,
      headers: redactHeaders(request.headers),
    });

    try {
      if (url.pathname === '/api/users') {
        const cached = cacheGet('users');
        if (cached) {
          return json({ ok: true, via: 'cache', requestId, data: cached }, { status: 200, headers: { ...commonHeaders, 'x-cache': 'hit' } });
        }

        const base = env.USERS_BASE;
        if (!base) return json({ error: 'missing USERS_BASE', requestId }, { status: 500, headers: commonHeaders });

        const upstreamUrl = new URL('/users', base).toString();
        const resp = await fetchWithTimeout(upstreamUrl, { timeoutMs, headers: commonHeaders });
        const text = await resp.text();
        if (!resp.ok) {
          return json({ error: 'upstream error', code: 'UPSTREAM_ERROR', requestId }, { status: 502, headers: commonHeaders });
        }

        const data = JSON.parse(text);
        cacheSet('users', data, 1000);
        return json({ ok: true, via: 'upstream', requestId, data }, { status: 200, headers: { ...commonHeaders, 'x-cache': 'miss' } });
      }

      if (url.pathname === '/api/orders') {
        const base = env.ORDERS_BASE;
        if (!base) return json({ error: 'missing ORDERS_BASE', requestId }, { status: 500, headers: commonHeaders });

        const upstreamUrl = new URL('/orders', base).toString();
        const resp = await fetchWithTimeout(upstreamUrl, { timeoutMs, headers: commonHeaders });
        const text = await resp.text();
        if (!resp.ok) {
          return json({ error: 'upstream error', code: 'UPSTREAM_ERROR', requestId }, { status: 502, headers: commonHeaders });
        }

        const data = JSON.parse(text);
        return json({ ok: true, via: 'upstream', requestId, data }, { status: 200, headers: commonHeaders });
      }

      if (url.pathname === '/api/aggregate') {
        const usersBase = env.USERS_BASE;
        const ordersBase = env.ORDERS_BASE;
        if (!usersBase || !ordersBase) {
          return json({ error: 'missing upstream base env', requestId }, { status: 500, headers: commonHeaders });
        }

        const usersUrl = new URL('/users', usersBase).toString();
        const ordersUrl = new URL('/orders', ordersBase).toString();

        // simulate a small bit of gateway overhead
        await sleep(5);

        const start = Date.now();
        const [u, o] = await Promise.all([
          fetchWithTimeout(usersUrl, { timeoutMs, headers: commonHeaders }),
          fetchWithTimeout(ordersUrl, { timeoutMs, headers: commonHeaders }),
        ]);

        if (!u.ok || !o.ok) {
          return json({ error: 'upstream error', code: 'UPSTREAM_ERROR', requestId }, { status: 502, headers: commonHeaders });
        }

        const users = await u.json();
        const orders = await o.json();

        return json(
          { ok: true, via: 'aggregate', requestId, totalMs: Date.now() - start, users, orders },
          { status: 200, headers: commonHeaders }
        );
      }

      if (url.pathname === '/api/timeout') {
        const usersBase = env.USERS_BASE;
        if (!usersBase) return json({ error: 'missing USERS_BASE', requestId }, { status: 500, headers: commonHeaders });

        const delay = Number(url.searchParams.get('delay') || '400');
        const upstreamUrl = new URL(`/users?delay=${delay}`, usersBase).toString();

        let resp;
        try {
          resp = await fetchWithTimeout(upstreamUrl, { timeoutMs, headers: commonHeaders });
        } catch {
          return json({ error: 'upstream timeout', code: 'UPSTREAM_TIMEOUT', requestId }, { status: 504, headers: commonHeaders });
        }

        const data = await resp.json();
        return json({ ok: true, requestId, data }, { status: 200, headers: commonHeaders });
      }

      return json({ error: 'not found', code: 'NOT_FOUND', requestId }, { status: 404, headers: commonHeaders });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      log({ level: 'error', msg: 'gateway_error', requestId, error: msg });
      return json({ error: 'internal error', code: 'INTERNAL_ERROR', requestId }, { status: 500, headers: commonHeaders });
    }
  },
};
