const SENSITIVE_HEADERS = new Set([
  'authorization',
  'cookie',
  'set-cookie',
  'x-api-key',
]);

const SENSITIVE_QUERY_KEYS = new Set(['token', 'key', 'apikey', 'api_key']);

export function safeUrl(inputUrl) {
  const url = new URL(inputUrl);
  for (const [k] of url.searchParams) {
    if (SENSITIVE_QUERY_KEYS.has(k.toLowerCase())) {
      url.searchParams.set(k, '***');
    }
  }
  return url.toString();
}

export function safeHeaders(headers) {
  const out = {};
  for (const [k, v] of headers.entries()) {
    const lower = k.toLowerCase();
    if (SENSITIVE_HEADERS.has(lower)) {
      out[lower] = '[redacted]';
    } else {
      out[lower] = v;
    }
  }
  return out;
}

export function createLogger({ requestId, base = {} } = {}) {
  function write(level, obj) {
    const payload = {
      ts: new Date().toISOString(),
      level,
      requestId,
      ...base,
      ...obj,
    };
    console.log(JSON.stringify(payload));
  }

  return {
    info: (obj) => write('info', obj),
    warn: (obj) => write('warn', obj),
    error: (obj) => write('error', obj),
  };
}

export function ensureRequestId(request) {
  const fromHeader = request.headers.get('x-request-id');
  if (fromHeader && fromHeader.trim()) return fromHeader.trim();

  // Works in both Workers and Node (v19+)
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();

  // Fallback
  const bytes = new Uint8Array(16);
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
