import type { ApiRequest } from '../http.js';

export const ADMIN_SESSION_COOKIE = 'abracore_admin_session';

export function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  if (!cookieHeader) return {};
  const result: Record<string, string> = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      result[key] = decodeURIComponent(val);
    } catch {
      result[key] = val;
    }
  }
  return result;
}

export function isHttpsRequest(req?: ApiRequest): boolean {
  if (process.env.NODE_ENV === 'production') return true;
  if (!req) return false;
  const proto = req.headers['x-forwarded-proto'];
  if (typeof proto === 'string' && proto.split(',')[0].trim().toLowerCase() === 'https') {
    return true;
  }
  const sock = req.socket as { encrypted?: boolean } | undefined;
  return Boolean(sock?.encrypted);
}

export function buildSecureCookieHeader(options: {
  name: string;
  value: string;
  maxAgeSeconds: number;
  req?: ApiRequest;
  httpOnly?: boolean;
  sameSite?: 'Lax' | 'Strict';
  path?: string;
}): string {
  const {
    name,
    value,
    maxAgeSeconds,
    req,
    httpOnly = true,
    sameSite = 'Lax',
    path = '/',
  } = options;

  const safeMaxAge = Math.max(0, Math.floor(maxAgeSeconds));
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    `Path=${path}`,
    `SameSite=${sameSite}`,
    `Max-Age=${safeMaxAge}`,
  ];

  if (httpOnly) {
    parts.push('HttpOnly');
  }
  if (isHttpsRequest(req)) {
    parts.push('Secure');
  }

  return parts.join('; ');
}
