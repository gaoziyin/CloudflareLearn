import { mintToken, verifyToken } from './token.mjs';

function json(data, { status = 200, headers = {} } = {}) {
  const h = new Headers(headers);
  if (!h.has('content-type')) h.set('content-type', 'application/json; charset=utf-8');
  h.set('x-worker-demo', 'realtimekit');
  return new Response(JSON.stringify(data, null, 2), { status, headers: h });
}

function requestIdFrom(req) {
  const v = req.headers.get('x-request-id');
  if (v && v.trim()) return v.trim();
  return globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : String(Date.now());
}

export default {
  async fetch(request, env) {
    const requestId = requestIdFrom(request);
    const url = new URL(request.url);

    const secret = env.REALTIMEKIT_SHARED_SECRET || 'dev-secret';

    if (url.pathname === '/health') return new Response('ok', { status: 200, headers: { 'x-request-id': requestId } });

    if (url.pathname === '/api/token') {
      const userId = url.searchParams.get('userId') || 'u1';
      const roomId = url.searchParams.get('roomId') || 'lobby';
      const ttl = Number(url.searchParams.get('ttl') || '60');

      const token = mintToken({ userId, roomId, ttlSeconds: Math.max(1, Math.min(3600, ttl)), secret });
      return json({ ok: true, requestId, userId, roomId, token }, { status: 200, headers: { 'x-request-id': requestId } });
    }

    if (url.pathname === '/api/join') {
      const auth = request.headers.get('authorization') || '';
      const token = auth.startsWith('Bearer ') ? auth.slice('Bearer '.length) : '';
      const v = verifyToken(token, { secret });
      if (!v.ok) return json({ error: 'unauthorized', code: 'UNAUTHORIZED', requestId }, { status: 401, headers: { 'x-request-id': requestId } });

      const mediaBase = env.MEDIA_BASE;
      if (!mediaBase) return json({ error: 'missing MEDIA_BASE', requestId }, { status: 500, headers: { 'x-request-id': requestId } });

      const joinUrl = new URL('/join', mediaBase).toString();
      const resp = await fetch(joinUrl, {
        method: 'GET',
        headers: {
          authorization: `Bearer ${token}`,
          'x-request-id': requestId,
        },
      });

      const body = await resp.json();
      return json({ ok: resp.ok, requestId, media: body }, { status: resp.status, headers: { 'x-request-id': requestId } });
    }

    return json({ error: 'not found', code: 'NOT_FOUND', requestId }, { status: 404, headers: { 'x-request-id': requestId } });
  },
};
