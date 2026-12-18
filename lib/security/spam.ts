import crypto from 'node:crypto';
import type { ApiRequest } from '../http.js';

const EPHEMERAL_DEV_SALT = crypto.randomBytes(32).toString('hex');
let warnedMissingSalt = false;

export function extractClientIp(req: ApiRequest): string {
  const trustProxy = process.env.TRUST_PROXY === 'true' || process.env.VERCEL === '1';
  if (trustProxy) {
    const forwarded = req.headers['x-forwarded-for'];
    if (typeof forwarded === 'string' && forwarded.trim().length > 0) {
      const parts = forwarded.split(',').map((s) => s.trim()).filter(Boolean);
      // On Vercel/trusted reverse proxies, prefer the rightmost untrusted hop or first when single
      const ip = process.env.VERCEL === '1' && parts.length > 1 ? parts[parts.length - 1] : parts[0];
      if (ip) return ip;
    }
    if (Array.isArray(forwarded) && forwarded.length > 0) {
      const first = forwarded[0].split(',')[0].trim();
      if (first) return first;
    }
    const realIp = req.headers['x-real-ip'];
    if (typeof realIp === 'string' && realIp.trim().length > 0) {
      return realIp.trim();
    }
  }
  return req.socket?.remoteAddress || 'unknown';
}

export function hashIpAddress(ip: string): string {
  const envSalt = process.env.IP_HASH_SALT?.trim();
  if (!envSalt && !warnedMissingSalt) {
    warnedMissingSalt = true;
    const level = process.env.NODE_ENV === 'production' ? 'ERROR' : 'WARN';
    console.warn(
      `[security:${level}] IP_HASH_SALT is not configured; using ephemeral per-process CSPRNG salt.`,
    );
  }
  const salt = envSalt || EPHEMERAL_DEV_SALT;
  return crypto.createHash('sha256').update(`${salt}:${ip}`).digest('hex');
}

export function hashIdentifier(value: string): string {
  const envSalt = process.env.IP_HASH_SALT?.trim() || EPHEMERAL_DEV_SALT;
  return crypto.createHash('sha256').update(`${envSalt}:id:${value.trim().toLowerCase()}`).digest('hex');
}

export async function verifyTurnstileIfConfigured(
  token: string | undefined,
  remoteIp: string,
): Promise<{ ok: boolean; error?: string }> {
  const secretKey = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secretKey) {
    return { ok: true };
  }

  if (!token || !token.trim()) {
    return { ok: false, error: 'Verification challenge token is missing.' };
  }

  try {
    const body = new URLSearchParams({
      secret: secretKey,
      response: token.trim(),
      remoteip: remoteIp,
    });

    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
    });

    if (!response.ok) {
      return { ok: false, error: 'Unable to validate verification challenge.' };
    }

    const result = (await response.json()) as { success?: boolean };
    if (!result.success) {
      return { ok: false, error: 'Human verification check failed. Please retry.' };
    }

    return { ok: true };
  } catch {
    return { ok: false, error: 'Verification service error. Please try again.' };
  }
}

/**
 * Escapes and protects CSV cells against spreadsheet formula injection (=, +, -, @, \t, \r).
 */
export function sanitizeCsvCell(value: unknown): string {
  if (value === null || value === undefined) {
    return '""';
  }
  let text = String(value).replace(/\r\n/g, '\n');
  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }
  return `"${text.replace(/"/g, '""')}"`;
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
