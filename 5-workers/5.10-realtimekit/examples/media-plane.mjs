import http from 'node:http';
import { URL } from 'node:url';
import { verifyToken } from './token.mjs';

function json(res, status, body, headers = {}) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', ...headers });
  res.end(JSON.stringify(body, null, 2));
}

export function startMediaPlane({ host = '127.0.0.1', port = 0, secret = 'dev-secret' } = {}) {
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', `http://${req.headers.host}`);

    if (req.method !== 'GET') return json(res, 405, { error: 'method not allowed' });

    if (url.pathname === '/join') {
      const auth = String(req.headers.authorization || '');
      const token = auth.startsWith('Bearer ') ? auth.slice('Bearer '.length) : '';
      const v = verifyToken(token, { secret });
      if (!v.ok) return json(res, 401, { error: 'unauthorized', detail: v.error });

      const requestId = req.headers['x-request-id'] || null;
      return json(res, 200, {
        ok: true,
        service: 'media-plane',
        requestId,
        sessionId: `sess_${Math.random().toString(16).slice(2)}`,
        userId: v.payload.sub,
        roomId: v.payload.room,
      });
    }

    return json(res, 404, { error: 'not found' });
  });

  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(port, host, () => {
      const addr = server.address();
      const actualPort = typeof addr === 'object' && addr ? addr.port : port;
      resolve({
        baseUrl: `http://${host}:${actualPort}`,
        close: () => new Promise((r) => server.close(() => r())),
      });
    });
  });
}
