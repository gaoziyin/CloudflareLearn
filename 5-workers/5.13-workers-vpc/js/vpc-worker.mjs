import { evaluatePrivateEgressPolicy, redactUrl } from './policy-sim.js';

function json(data, init = {}) {
  const headers = new Headers(init.headers || {});
  if (!headers.has('content-type')) headers.set('content-type', 'application/json; charset=utf-8');
  headers.set('x-worker-demo', 'workers-vpc');
  return new Response(JSON.stringify(data, null, 2), { ...init, headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/health') {
      return new Response('ok', { status: 200, headers: { 'x-worker-demo': 'workers-vpc' } });
    }

    if (url.pathname === '/api/public') {
      // In real Workers, this would be a normal outbound fetch.
      return json({ ok: true, via: 'public', note: 'simulated public egress' }, { status: 200 });
    }

    if (url.pathname === '/api/private') {
      const path = url.searchParams.get('path') || '/internal/health';
      const upstreamBase = env.PRIVATE_ORIGIN_BASE;
      if (!upstreamBase) return json({ error: 'missing env PRIVATE_ORIGIN_BASE' }, { status: 500 });

      const targetUrl = new URL(path, upstreamBase).toString();

      const policy = evaluatePrivateEgressPolicy({ method: request.method, targetUrl });
      if (!policy.allow) {
        // Structured deny without leaking secrets
        console.log(
          JSON.stringify(
            { event: 'vpc_deny', targetUrl: redactUrl(targetUrl), reason: policy.reason },
            null,
            2
          )
        );
        return json({ error: 'policy deny', code: 'POLICY_DENY', reason: policy.reason }, { status: 403 });
      }

      const vpcToken = env.VPC_TOKEN || '';
      if (!vpcToken) {
        return json({ error: 'missing vpc token', code: 'VPC_TOKEN_MISSING' }, { status: 500 });
      }

      const start = Date.now();
      const resp = await fetch(targetUrl, {
        method: 'GET',
        headers: {
          // This simulates that requests going through "VPC" carry an identity/channel.
          'x-vpc-token': vpcToken,
        },
      });

      const text = await resp.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        data = { raw: text };
      }

      return json(
        {
          ok: resp.ok,
          via: 'private',
          targetUrl: redactUrl(targetUrl),
          status: resp.status,
          ms: Date.now() - start,
          data,
        },
        { status: resp.ok ? 200 : 502 }
      );
    }

    return json({ error: 'not found', code: 'NOT_FOUND' }, { status: 404 });
  },
};
