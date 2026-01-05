#!/usr/bin/env node
'use strict';

/**
 * Local upstream server (teaching-only)
 *
 * Endpoints:
 * - GET /hello -> JSON
 * - GET /a -> JSON (small delay)
 * - GET /b -> JSON (small delay)
 * - GET /delay?ms=300 -> JSON after delay
 */

const http = require('node:http');
const { URL } = require('node:url');

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function sendJson(res, status, body) {
  const buf = Buffer.from(JSON.stringify(body, null, 2), 'utf8');
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('content-length', String(buf.length));
  res.end(buf);
}

function startUpstream({ port = 0 } = {}) {
  const server = http.createServer(async (req, res) => {
    const u = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

    if (req.method !== 'GET') {
      sendJson(res, 405, { error: 'method not allowed' });
      return;
    }

    if (u.pathname === '/hello') {
      sendJson(res, 200, {
        upstream: 'local-upstream',
        path: u.pathname,
        receivedHeaders: {
          'x-demo': req.headers['x-demo'] || '',
          accept: req.headers['accept'] || '',
        },
        at: new Date().toISOString(),
      });
      return;
    }

    if (u.pathname === '/a') {
      await sleep(80);
      sendJson(res, 200, { name: 'a', at: Date.now() });
      return;
    }

    if (u.pathname === '/b') {
      await sleep(120);
      sendJson(res, 200, { name: 'b', at: Date.now() });
      return;
    }

    if (u.pathname === '/delay') {
      const ms = Number(u.searchParams.get('ms') || '300');
      await sleep(Number.isFinite(ms) ? ms : 300);
      sendJson(res, 200, { delayedMs: ms, at: new Date().toISOString() });
      return;
    }

    sendJson(res, 404, { error: 'not found', path: u.pathname });
  });

  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(port, '127.0.0.1', () => {
      const addr = server.address();
      const actualPort = typeof addr === 'object' && addr ? addr.port : port;
      resolve({
        server,
        baseUrl: `http://127.0.0.1:${actualPort}`,
        port: actualPort,
        close: () => new Promise((r) => server.close(() => r())),
      });
    });
  });
}

module.exports = { startUpstream };

if (require.main === module) {
  startUpstream({ port: 8788 }).then(({ baseUrl }) => {
    console.log('Upstream server running at:', baseUrl);
  });
}
