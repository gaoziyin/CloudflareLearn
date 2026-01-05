// Local "private origin" server for Workers VPC chapter.
// It denies requests unless x-vpc-token matches.
// No dependencies.

import http from 'node:http';
import { URL } from 'node:url';

export function startPrivateOrigin({ host = '127.0.0.1', port = 0, vpcToken }) {
  if (!vpcToken) throw new Error('vpcToken is required');

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', `http://${req.headers.host}`);
    const token = String(req.headers['x-vpc-token'] ?? '');

    if (token !== vpcToken) {
      res.writeHead(403, { 'content-type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'forbidden', code: 'VPC_TOKEN_INVALID' }, null, 2));
      return;
    }

    if (req.method !== 'GET') {
      res.writeHead(405, { 'content-type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'method not allowed', code: 'METHOD_NOT_ALLOWED' }, null, 2));
      return;
    }

    if (url.pathname === '/internal/health') {
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: true, service: 'private-origin', at: new Date().toISOString() }, null, 2));
      return;
    }

    if (url.pathname === '/internal/profile') {
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
      res.end(
        JSON.stringify(
          {
            userId: 'u_123',
            plan: 'enterprise',
            note: 'private data (demo)',
            at: new Date().toISOString(),
          },
          null,
          2
        )
      );
      return;
    }

    // Anything else is treated as sensitive
    res.writeHead(404, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'not found', code: 'NOT_FOUND' }, null, 2));
  });

  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(port, host, () => {
      const address = server.address();
      const actualPort = typeof address === 'object' && address ? address.port : port;
      resolve({
        baseUrl: `http://${host}:${actualPort}`,
        close: () => new Promise((r) => server.close(() => r())),
      });
    });
  });
}
