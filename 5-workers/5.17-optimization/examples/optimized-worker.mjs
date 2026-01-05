// A teaching-focused worker to compare naive vs optimized patterns.

const routeRegexNaive = null; // intentionally unused

// Optimized: precompiled regex at module scope
const RE_PATH = /^\/(naive|optimized)$/;

// Optimized: small TTL cache for expensive compute
const cache = new Map();
const CACHE_TTL_MS = 1500;

function nowMs() {
  return Date.now();
}

function json(data, { status = 200, headers = {} } = {}) {
  const h = new Headers(headers);
  if (!h.has('content-type')) h.set('content-type', 'application/json; charset=utf-8');
  h.set('x-worker-demo', 'optimization');
  return new Response(JSON.stringify(data, null, 2), { status, headers: h });
}

function heavyCompute(seed) {
  // Simulate CPU cost: stringify + parse + regex work
  const obj = {
    seed,
    t: nowMs(),
    items: Array.from({ length: 120 }, (_, i) => ({ i, v: `${seed}-${i}` })),
  };
  const str = JSON.stringify(obj);
  const parsed = JSON.parse(str);

  // Slight regex workload
  let count = 0;
  const re = /\b\w{2,8}\b/g;
  for (const it of parsed.items) {
    const m = String(it.v).match(re);
    if (m) count += m.length;
  }

  return { hashLike: count, size: str.length };
}

function getCached(key) {
  const entry = cache.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= nowMs()) {
    cache.delete(key);
    return null;
  }
  return entry.value;
}

function setCached(key, value) {
  cache.set(key, { value, expiresAt: nowMs() + CACHE_TTL_MS });
}

export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (url.pathname === '/health') {
      return new Response('ok', { status: 200, headers: { 'x-worker-demo': 'optimization' } });
    }

    // Naive route check: compile regex per request and do extra work.
    if (url.pathname === '/naive') {
      const start = nowMs();

      // Compile regex each time (bad)
      const re = /^\/(naive|optimized)$/;
      const match = re.test(url.pathname);

      // Naive: clone headers multiple times
      const h1 = new Headers(request.headers);
      const h2 = new Headers(h1);
      const h3 = new Headers(h2);
      h3.set('x-path-match', String(match));

      // Naive: no caching
      const seed = url.searchParams.get('seed') || 'demo';
      const result = heavyCompute(seed);

      return json(
        {
          ok: true,
          mode: 'naive',
          seed,
          result,
          cacheHit: false,
          ms: nowMs() - start,
        },
        { status: 200, headers: { 'x-ms': String(nowMs() - start) } }
      );
    }

    // Optimized: precompiled regex and TTL memo
    if (url.pathname === '/optimized') {
      const start = nowMs();
      const match = RE_PATH.test(url.pathname);

      const seed = url.searchParams.get('seed') || 'demo';
      const key = `compute:${seed}`;
      const cached = getCached(key);

      let result;
      let cacheHit;
      if (cached) {
        result = cached;
        cacheHit = true;
      } else {
        result = heavyCompute(seed);
        setCached(key, result);
        cacheHit = false;
      }

      // Single header set
      const headers = {
        'x-path-match': String(match),
        'x-cache-hit': cacheHit ? '1' : '0',
        'x-ms': String(nowMs() - start),
      };

      return json(
        {
          ok: true,
          mode: 'optimized',
          seed,
          result,
          cacheHit,
          ms: nowMs() - start,
        },
        { status: 200, headers }
      );
    }

    return json({ error: 'not found', code: 'NOT_FOUND' }, { status: 404 });
  },
};

void routeRegexNaive;
