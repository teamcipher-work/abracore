import crypto from 'node:crypto';
import type { ApiRequest } from '../http.js';

export const ADMIN_SESSION_COOKIE = 'abracore_admin_session';
export const USER_SESSION_COOKIE = 'abracore_session';
export const ONBOARDING_COOKIE = 'abracore_onboarding';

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

export function clearCookieHeader(name: string, req?: ApiRequest): string {
  return buildSecureCookieHeader({
    name,
    value: '',
    maxAgeSeconds: 0,
    req,
  });
}

function getSigningSecret(): string {
  const secret =
    process.env.AUTH_TOKEN_SECRET?.trim() ||
    process.env.IP_HASH_SALT?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!secret) {
    throw new Error('Missing server signing secret for onboarding session.');
  }
  return secret;
}

export interface OnboardingTokenPayload {
  uid: string;
  email: string;
  exp: number;
}

export function signOnboardingToken(payload: OnboardingTokenPayload): string {
  const data = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(data)
    .digest('base64url');
  return `${data}.${sig}`;
}

export function verifyOnboardingToken(token: string | undefined): OnboardingTokenPayload | null {
  if (!token || !token.includes('.')) return null;
  const [data, sig] = token.split('.');
  if (!data || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(data)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as OnboardingTokenPayload;
    if (!parsed.uid || !parsed.email || typeof parsed.exp !== 'number') return null;
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}
