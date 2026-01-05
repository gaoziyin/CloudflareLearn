import { MetricRegistry, createLogger, createSpan, ensureTraceId } from './telemetry.mjs';

const metrics = new MetricRegistry();
const inFlight = metrics.gauge('worker_in_flight');
const requests = metrics.counter('http_requests_total');
const errors = metrics.counter('worker_errors_total');
const duration = metrics.histogram('http_request_duration_ms');

function classifyStatus(status) {
  if (status >= 500) return '5xx';
  if (status >= 400) return '4xx';
  if (status >= 300) return '3xx';
  if (status >= 200) return '2xx';
  return '1xx';
}

function routeOf(pathname) {
  if (pathname === '/ok') return '/ok';
  if (pathname === '/slow') return '/slow';
  if (pathname === '/error') return '/error';
  if (pathname === '/metrics') return '/metrics';
  return 'other';
}

function json(data, { status = 200, headers = {} } = {}) {
  const h = new Headers(headers);
  if (!h.has('content-type')) h.set('content-type', 'application/json; charset=utf-8');
  h.set('x-worker-demo', 'observability');
  return new Response(JSON.stringify(data, null, 2), { status, headers: h });
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

export default {
  async fetch(request) {
    const traceId = ensureTraceId(request);
    const url = new URL(request.url);
    const route = routeOf(url.pathname);

    const log = createLogger({ traceId, base: { component: 'worker', route } });
    const rootSpan = createSpan({ traceId, name: 'request' });

    inFlight.inc({ route }, 1);

    const start = Date.now();
    log.info({ msg: 'request_in', method: request.method, path: url.pathname });

    let status = 500;

    try {
      if (url.pathname === '/metrics') {
        status = 200;
        const body = metrics.toProm() + '\n';
        return new Response(body, {
          status,
          headers: {
            'content-type': 'text/plain; version=0.0.4; charset=utf-8',
            'x-trace-id': traceId,
            'x-worker-demo': 'observability',
          },
        });
      }

      // parse span
      const spanParse = createSpan({ traceId, name: 'parse' });
      const parseDone = spanParse.end();
      log.info({ msg: 'span', ...parseDone });

      if (url.pathname === '/ok') {
        status = 200;
        return json({ ok: true, traceId }, { status, headers: { 'x-trace-id': traceId } });
      }

      if (url.pathname === '/slow') {
        const ms = Math.max(0, Math.min(2000, Number(url.searchParams.get('ms') || '150')));
        const spanWork = createSpan({ traceId, name: 'work' });
        await sleep(ms);
        log.warn({ msg: 'span', ...spanWork.end() });
        status = 200;
        return json({ ok: true, traceId, sleptMs: ms }, { status, headers: { 'x-trace-id': traceId } });
      }

      if (url.pathname === '/error') {
        const type = url.searchParams.get('type') || 'internal';
        errors.inc({ type }, 1);
        throw new Error(`demo error type=${type}`);
      }

      status = 404;
      return json({ error: 'not found', code: 'NOT_FOUND', traceId }, { status, headers: { 'x-trace-id': traceId } });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      log.error({ msg: 'handler_error', error: msg });
      status = 500;
      return json(
        { error: 'internal error', code: 'INTERNAL_ERROR', traceId },
        { status, headers: { 'x-trace-id': traceId } }
      );
    } finally {
      const ms = Date.now() - start;
      const statusClass = classifyStatus(status);
      requests.inc({ route, status_class: statusClass }, 1);
      duration.observe({ route }, ms);
      inFlight.dec({ route }, 1);

      log.info({ msg: 'request_out', status, statusClass, ms, ...rootSpan.end() });
    }
  },
};
