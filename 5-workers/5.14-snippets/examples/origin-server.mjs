import http from 'node:http';
import { URL } from 'node:url';

export function startOrigin({ host = '127.0.0.1', port = 0 } = {}) {
  const server = http.createServer((req, res) => {
    const url = new URL(req.url ?? '/', `http://${req.headers.host}`);

    if (url.pathname === '/new') {
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
      res.end(
        JSON.stringify(
          {
            ok: true,
            path: '/new',
            note: 'rewritten destination',
            receivedHeaders: {
              'x-internal-auth': String(req.headers['x-internal-auth'] ?? ''),
              'x-snippet': String(req.headers['x-snippet'] ?? ''),
            },
            at: new Date().toISOString(),
          },
          null,
          2
        )
      );
      return;
    }

    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
    res.end(
      JSON.stringify(
        {
          ok: true,
          path: url.pathname,
          receivedHeaders: {
            'x-internal-auth': String(req.headers['x-internal-auth'] ?? ''),
            'x-snippet': String(req.headers['x-snippet'] ?? ''),
          },
          at: new Date().toISOString(),
        },
        null,
        2
      )
    );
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
