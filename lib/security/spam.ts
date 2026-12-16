import crypto from 'node:crypto';
import type { VercelRequest } from '@vercel/node';

export function extractClientIp(req: VercelRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim().length > 0) {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return forwarded[0].split(',')[0].trim();
  }
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim().length > 0) {
    return realIp.trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export function hashIpAddress(ip: string): string {
  const salt = process.env.IP_HASH_SALT?.trim() || 'abracore-global-ip-salt';
  return crypto.createHash('sha256').update(`${salt}:${ip}`).digest('hex');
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
