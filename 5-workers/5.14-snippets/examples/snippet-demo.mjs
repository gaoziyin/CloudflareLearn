function json(data, status = 200, extraHeaders = {}) {
  const headers = new Headers({ 'content-type': 'application/json; charset=utf-8', ...extraHeaders });
  return new Response(JSON.stringify(data, null, 2), { status, headers });
}

export default {
  /**
   * @param {Request} request
   * @param {{log: (obj: any) => void}} ctx
   */
  async onRequest(request, ctx) {
    const url = new URL(request.url);

    // 1) Block sensitive path
    if (url.pathname.startsWith('/admin')) {
      ctx.log({ event: 'block', path: url.pathname });
      return json({ error: 'forbidden', code: 'ADMIN_BLOCKED' }, 403, { 'x-snippet': 'block-admin' });
    }

    // 2) Redirect /docs -> /docs/index.html
    if (url.pathname === '/docs') {
      return new Response(null, {
        status: 302,
        headers: {
          location: '/docs/index.html',
          'x-snippet': 'redirect-docs',
        },
      });
    }

    // 3) Rewrite /old -> /new
    if (url.pathname === '/old') {
      url.pathname = '/new';
    }

    // 4) Inject headers (demo: auth header)
    const headers = new Headers(request.headers);
    headers.set('x-internal-auth', 'demo-token');
    headers.set('x-snippet', 'onRequest');

    const newReq = new Request(url.toString(), {
      method: request.method,
      headers,
      body: request.body,
      redirect: request.redirect,
    });

    return { request: newReq };
  },

  /**
   * @param {Response} response
   */
  async onResponse(response) {
    const headers = new Headers(response.headers);
    headers.set('x-snippet', 'onResponse');
    headers.set('x-content-type-options', 'nosniff');

    return new Response(response.body, { status: response.status, headers });
  },
};
