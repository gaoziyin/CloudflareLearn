import crypto from 'node:crypto';

function base64url(buf) {
  return Buffer.from(buf)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function base64urlJson(obj) {
  return base64url(JSON.stringify(obj));
}

function hmacSha256(data, secret) {
  return crypto.createHmac('sha256', secret).update(data).digest();
}

export function mintToken({ userId, roomId, ttlSeconds, secret, nowMs = Date.now() }) {
  const header = { alg: 'HS256', typ: 'RTK' };
  const payload = {
    sub: userId,
    room: roomId,
    iat: Math.floor(nowMs / 1000),
    exp: Math.floor(nowMs / 1000) + ttlSeconds,
  };

  const encodedHeader = base64urlJson(header);
  const encodedPayload = base64urlJson(payload);
  const signingInput = `${encodedHeader}.${encodedPayload}`;
  const sig = base64url(hmacSha256(signingInput, secret));
  return `${signingInput}.${sig}`;
}

export function verifyToken(token, { secret, nowMs = Date.now() }) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) return { ok: false, error: 'bad token format' };

  const [h, p, s] = parts;
  const signingInput = `${h}.${p}`;
  const expected = base64url(hmacSha256(signingInput, secret));
  if (!crypto.timingSafeEqual(Buffer.from(s), Buffer.from(expected))) {
    return { ok: false, error: 'bad signature' };
  }

  let payload;
  try {
    payload = JSON.parse(Buffer.from(p.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
  } catch {
    return { ok: false, error: 'bad payload' };
  }

  const now = Math.floor(nowMs / 1000);
  if (typeof payload.exp !== 'number' || payload.exp < now) return { ok: false, error: 'expired' };

  return { ok: true, payload };
}
