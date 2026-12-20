import type { ApiRequest, ApiResponse } from '../http.js';
import {
  ADMIN_SESSION_COOKIE,
  ONBOARDING_COOKIE,
  parseCookies,
  USER_SESSION_COOKIE,
} from '../cookies/sessionCookie.js';

function normalizeOrigin(raw: string | undefined): string | null {
  if (!raw) return null;
  try {
    return new URL(raw).origin.toLowerCase();
  } catch {
    return null;
  }
}

export function getAllowedOrigins(req?: ApiRequest): Set<string> {
  const origins = new Set<string>();

  const configuredSite = normalizeOrigin(
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || process.env.VITE_SITE_URL?.trim(),
  );
  if (configuredSite) {
    origins.add(configuredSite);
  }

  const extra = process.env.CORS_ALLOWED_ORIGINS || '';
  for (const item of extra.split(',')) {
    const norm = normalizeOrigin(item.trim());
    if (norm) origins.add(norm);
  }

  if (req) {
    const host = (req.headers['x-forwarded-host'] || req.headers.host || '').toString().split(',')[0].trim();
    if (host) {
      const protoHeader = req.headers['x-forwarded-proto']?.toString().split(',')[0].trim().toLowerCase();
      const proto = protoHeader === 'https' || process.env.NODE_ENV === 'production' ? 'https' : 'http';
      origins.add(`${proto}://${host}`.toLowerCase());
      if (process.env.NODE_ENV !== 'production') {
        origins.add(`http://${host}`.toLowerCase());
        origins.add(`https://${host}`.toLowerCase());
      }
    }
  }

  if (process.env.NODE_ENV !== 'production') {
    origins.add('http://localhost:5173');
    origins.add('http://127.0.0.1:5173');
    origins.add('http://localhost:3000');
    origins.add('http://127.0.0.1:3000');
  }

  return origins;
}

/**
 * Verifies same-origin Origin / Referer headers on state-changing requests
 * that rely on cookies (or browser requests) to defend against CSRF.
 */
export function assertSameOriginCsrf(req: ApiRequest, res?: ApiResponse): boolean {
  const method = (req.method || 'GET').toUpperCase();
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return true;
  }

  const allowed = getAllowedOrigins(req);
  const originHeader = normalizeOrigin(req.headers.origin as string | undefined);
  const refererHeader = normalizeOrigin(req.headers.referer as string | undefined);
  const cookies = parseCookies(req.headers.cookie);
  const hasSessionCookie = Boolean(
    cookies[ADMIN_SESSION_COOKIE] || cookies[USER_SESSION_COOKIE] || cookies[ONBOARDING_COOKIE],
  );

  if (originHeader) {
    if (!allowed.has(originHeader)) {
      if (res) {
        res.status(403).json({ error: 'Cross-origin request blocked by CSRF policy.' });
      }
      return false;
    }
    return true;
  }

  if (refererHeader) {
    if (!allowed.has(refererHeader)) {
      if (res) {
        res.status(403).json({ error: 'Cross-origin referer blocked by CSRF policy.' });
      }
      return false;
    }
    return true;
  }

  // If authenticated via cookie without a Bearer token and missing Origin/Referer, fail closed.
  const hasBearer =
    typeof req.headers.authorization === 'string' && req.headers.authorization.startsWith('Bearer ');
  if (hasSessionCookie && !hasBearer) {
    if (res) {
      res.status(403).json({ error: 'Missing Origin or Referer header for cookie-authenticated request.' });
    }
    return false;
  }

  return true;
}
