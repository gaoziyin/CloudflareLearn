#!/usr/bin/env node
'use strict';

/**
 * Workers intro demo (local Node server)
 *
 * Teaching goals:
 * - Treat incoming requests as an object (like Workers Request)
 * - Route by path
 * - Add response headers (like edge metadata)
 * - Demonstrate a tiny in-memory cache for a single route
 *
 * No third-party dependencies.
 */

const http = require('node:http');
const { URL } = require('node:url');

function parseArgs(argv) {
  const args = { port: 8787, selftest: false };
  for (let i = 2; i < argv.length; i++) {
    const t = argv[i];
    if ((t === '--port' || t === '-p') && i + 1 < argv.length) {
      args.port = Number(argv[++i]);
    } else if (t === '--selftest') {
      args.selftest = true;
    } else if (t === '--help' || t === '-h') {
      args.help = true;
    }
  }
  return args;
}

function json(body, { status = 200, headers = {} } = {}) {
  const buf = Buffer.from(JSON.stringify(body, null, 2), 'utf8');
  return {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'content-length': String(buf.length),
      ...headers,
    },
    body: buf,
  };
}

function text(str, { status = 200, headers = {} } = {}) {
  const buf = Buffer.from(String(str), 'utf8');
  return {
    status,
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'content-length': String(buf.length),
      ...headers,
    },
    body: buf,
  };
}

// Very small cache for demo purposes.
const cache = new Map();

async function handleRequest(request) {
  const u = new URL(request.url);
  const path = u.pathname;

  // Demonstrate basic routing
  if (request.method === 'GET' && path === '/') {
    return text('Hello from a "Worker-like" handler (local demo)\nTry /api/time\n', {
      headers: {
        'x-edge-demo': 'workers-intro',
      },
    });
  }

  if (request.method === 'GET' && path === '/api/time') {
    const cacheKey = 'time:v1';
    const cached = cache.get(cacheKey);
    const now = Date.now();

    // Cache TTL: 3 seconds
    if (cached && now - cached.storedAt < 3000) {
      return json(cached.value, {
        headers: {
          'x-edge-demo': 'workers-intro',
          'x-cache': 'HIT',
        },
      });
    }

    const value = {
      now: new Date().toISOString(),
      note: 'This response is cached for 3 seconds (demo).',
    };

    cache.set(cacheKey, { storedAt: now, value });

    return json(value, {
      headers: {
        'x-edge-demo': 'workers-intro',
        'x-cache': 'MISS',
      },
    });
  }

  // Optional exercise route: /api/echo?msg=...
  if (request.method === 'GET' && path === '/api/echo') {
    const msg = u.searchParams.get('msg') ?? '';
    if (msg.length > 50) {
      return json({ error: 'msg too long (max 50 chars)' }, { status: 400, headers: { 'x-edge-demo': 'workers-intro' } });
    }
    return json({ msg }, { headers: { 'x-edge-demo': 'workers-intro' } });
  }

  return json(
    {
      error: 'not found',
      method: request.method,
      path,
    },
    {
      status: 404,
      headers: {
        'x-edge-demo': 'workers-intro',
      },
    }
  );
}

function toRequest(req, baseUrl) {
  return {
    method: req.method || 'GET',
    url: new URL(req.url || '/', baseUrl).toString(),
    headers: req.headers || {},
  };
}

async function main() {
  const args = parseArgs(process.argv);
  if (args.help) {
    console.log('Usage: node worker-intro-demo.js [--port 8787] [--selftest]');
    process.exit(0);
  }

  if (args.selftest) {
    const base = 'http://edge.local';
    const cases = [
      { method: 'GET', url: base + '/', label: 'GET /' },
      { method: 'GET', url: base + '/api/time', label: 'GET /api/time (1)' },
      { method: 'GET', url: base + '/api/time', label: 'GET /api/time (2, expect HIT)' },
      { method: 'GET', url: base + '/api/echo?msg=hello', label: 'GET /api/echo?msg=hello' },
      { method: 'GET', url: base + '/api/echo?msg=' + 'x'.repeat(60), label: 'GET /api/echo?msg=... (too long)' },
      { method: 'GET', url: base + '/not-found', label: 'GET /not-found' },
    ];

    console.log('Selftest:');
    for (const c of cases) {
      const out = await handleRequest({ method: c.method, url: c.url, headers: {} });
      const cache = (out.headers && (out.headers['x-cache'] || out.headers['X-Cache'])) || '(n/a)';
      console.log(`- ${c.label} -> ${out.status}, x-cache=${cache}`);
    }
    return;
  }

  const server = http.createServer(async (req, res) => {
    const baseUrl = `http://${req.headers.host || 'localhost'}:${args.port}`;
    try {
      const request = toRequest(req, baseUrl);
      const out = await handleRequest(request);

      res.statusCode = out.status;
      for (const [k, v] of Object.entries(out.headers || {})) res.setHeader(k, v);
      res.end(out.body);
    } catch (e) {
      res.statusCode = 500;
      res.setHeader('content-type', 'text/plain; charset=utf-8');
      res.end(`Internal error: ${e && e.message ? e.message : String(e)}`);
    }
  });

  server.listen(args.port, '127.0.0.1', () => {
    console.log(`Workers intro demo running on http://127.0.0.1:${args.port}`);
    console.log('Try:');
    console.log(`- http://127.0.0.1:${args.port}/`);
    console.log(`- http://127.0.0.1:${args.port}/api/time`);
    console.log(`- http://127.0.0.1:${args.port}/api/echo?msg=hello`);
  });
}

main();
