import http from 'node:http';
import { URL } from 'node:url';

export function startOrdersService({ host = '127.0.0.1', port = 0 } = {}) {
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', `http://${req.headers.host}`);

    if (req.method !== 'GET') {
      res.writeHead(405, { 'content-type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'method not allowed' }));
      return;
    }

    const delay = Math.max(0, Math.min(2000, Number(url.searchParams.get('delay') || '0')));
    if (delay) await new Promise((r) => setTimeout(r, delay));

    if (url.pathname === '/orders') {
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
      res.end(
        JSON.stringify(
          {
            service: 'orders',
            orders: [
              { id: 'o1', userId: 'u1', total: 12.5 },
              { id: 'o2', userId: 'u2', total: 99.0 },
            ],
            at: new Date().toISOString(),
          },
          null,
          2
        )
      );
      return;
    }

    res.writeHead(404, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ error: 'not found' }));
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
