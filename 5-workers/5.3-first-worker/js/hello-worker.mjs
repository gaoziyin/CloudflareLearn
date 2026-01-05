export default {
  /**
   * Minimal Worker demo: route + validate + return JSON/text.
   *
   * @param {Request} request
   * @param {Record<string, any>} env
   * @param {ExecutionContext} ctx
   */
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (request.method === 'GET' && url.pathname === '/') {
      return new Response('Hello Worker!\nTry /api/hello?name=alice\n', {
        headers: {
          'content-type': 'text/plain; charset=utf-8',
          'x-worker-demo': 'hello-worker',
        },
      });
    }

    if (request.method === 'GET' && url.pathname === '/api/hello') {
      const name = (url.searchParams.get('name') || 'world').trim();
      if (name.length > 50) {
        return new Response(JSON.stringify({ error: 'name too long (max 50)' }, null, 2), {
          status: 400,
          headers: {
            'content-type': 'application/json; charset=utf-8',
            'x-worker-demo': 'hello-worker',
          },
        });
      }

      const body = {
        message: `hello, ${name}`,
        at: new Date().toISOString(),
      };

      return new Response(JSON.stringify(body, null, 2), {
        headers: {
          'content-type': 'application/json; charset=utf-8',
          'x-worker-demo': 'hello-worker',
        },
      });
    }

    return new Response(JSON.stringify({ error: 'not found', path: url.pathname }, null, 2), {
      status: 404,
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'x-worker-demo': 'hello-worker',
      },
    });
  },
};
