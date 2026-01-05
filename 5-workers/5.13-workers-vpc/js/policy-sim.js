// Minimal policy engine for private egress simulation (no deps)
// Node 18+ compatible.

import { URL } from 'node:url';

export function evaluatePrivateEgressPolicy({ method, targetUrl }) {
  const url = new URL(targetUrl);

  // Minimal least-privilege defaults
  if (method !== 'GET') {
    return { allow: false, reason: 'METHOD_NOT_ALLOWED' };
  }

  // Only allow local private origin in this demo
  if (url.hostname !== '127.0.0.1' && url.hostname !== 'localhost') {
    return { allow: false, reason: 'HOST_NOT_ALLOWED' };
  }

  // Allowlist paths (teaching-focused)
  const allowedPaths = new Set(['/internal/health', '/internal/profile']);
  if (!allowedPaths.has(url.pathname)) {
    return { allow: false, reason: 'PATH_NOT_ALLOWED' };
  }

  return { allow: true, reason: 'OK' };
}

export function redactUrl(targetUrl) {
  const url = new URL(targetUrl);
  url.username = '';
  url.password = '';
  // drop search params for logs by default
  url.search = '';
  url.hash = '';
  return url.toString();
}
