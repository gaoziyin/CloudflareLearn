import { createLogger, ensureRequestId, safeHeaders, safeUrl } from './logger.mjs';

function json(data, { status = 200, headers = {} } = {}) {
  const h = new Headers(headers);
  if (!h.has('content-type')) h.set('content-type', 'application/json; charset=utf-8');
  h.set('x-worker-demo', 'debugging');
  return new Response(JSON.stringify(data, null, 2), { status, headers: h });
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

export default {
  async fetch(request, env, ctx) {
    const requestId = ensureRequestId(request);
    const url = new URL(request.url);
    const log = createLogger({ requestId, base: { component: 'worker' } });

    const start = Date.now();
    log.info({ msg: 'request_in', method: request.method, url: safeUrl(request.url) });

    try {
      if (url.pathname === '/ok') {
        log.info({ msg: 'ok' });
        return json(
          { ok: true, requestId },
          { status: 200, headers: { 'x-request-id': requestId } }
        );
      }

      if (url.pathname === '/echo') {
        const info = {
          url: safeUrl(request.url),
          method: request.method,
          headers: safeHeaders(request.headers),
        };
        log.info({ msg: 'echo', ...info });
        return json(
          { ok: true, requestId, info },
          { status: 200, headers: { 'x-request-id': requestId } }
        );
      }

      if (url.pathname === '/slow') {
        const ms = Math.max(0, Math.min(2000, Number(url.searchParams.get('ms') || '200')));
        log.warn({ msg: 'slow_start', ms });
        await sleep(ms);
        log.warn({ msg: 'slow_done', ms });
        return json(
          { ok: true, requestId, sleptMs: ms },
          { status: 200, headers: { 'x-request-id': requestId } }
        );
      }

      if (url.pathname === '/error') {
        throw new Error('demo failure');
      }

      return json(
        { error: 'not found', code: 'NOT_FOUND', requestId },
        { status: 404, headers: { 'x-request-id': requestId } }
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      log.error({ msg: 'handler_error', error: message });
      return json(
        { error: 'internal error', code: 'INTERNAL_ERROR', requestId },
        { status: 500, headers: { 'x-request-id': requestId } }
      );
    } finally {
      log.info({ msg: 'request_out', ms: Date.now() - start, path: url.pathname });
      // ctx.waitUntil(...) would go here in real Workers
      void env;
      void ctx;
    }
  },
};
