import { z } from 'zod';
import { sendAuthVerificationEmail } from '../../lib/email/mailer.js';
import { getAdminAuth } from '../../lib/firebase/admin.js';
import { parseJsonBody, type ApiRequest, type ApiResponse } from '../../lib/http.js';
import { checkMemoryRateLimit, sendRateLimitResponse } from '../../lib/rate-limit/limiter.js';
import { assertSameOriginCsrf } from '../../lib/security/csrf.js';
import { isValidEmailSyntax, normalizeEmailAddress } from '../../lib/security/emailGuard.js';
import { extractClientIp, hashIpAddress } from '../../lib/security/spam.js';

const PasswordResetSchema = z
  .object({
    email: z.string().trim().min(3).max(254),
  })
  .strict();

function getSiteUrl(req: ApiRequest): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || process.env.VITE_SITE_URL?.trim();
  if (envUrl) return envUrl.replace(/\/+$/, '');
  const host = (req.headers['x-forwarded-host'] || req.headers.host || 'localhost:3000').toString().split(',')[0].trim();
  const proto = req.headers['x-forwarded-proto']?.toString().split(',')[0].trim() || (process.env.NODE_ENV === 'production' ? 'https' : 'http');
  return `${proto}://${host}`;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  if (!assertSameOriginCsrf(req, res)) return;

  const ipHash = hashIpAddress(extractClientIp(req));
  const ipLimit = checkMemoryRateLimit({
    key: `auth:reset:ip:${ipHash}`,
    limit: 6,
    windowMs: 15 * 60 * 1000,
  });
  if (!ipLimit.allowed) {
    return sendRateLimitResponse(
      res,
      ipLimit.retryAfterSec,
      'Too many password reset requests. Please try again later.',
    );
  }

  const bodyRes = parseJsonBody(req.body);
  if (!bodyRes.ok) {
    return res.status(400).json({ ok: false, error: bodyRes.error });
  }

  const parsed = PasswordResetSchema.safeParse(bodyRes.data);
  if (!parsed.success) {
    return res.status(400).json({ ok: false, error: 'Valid email address is required.' });
  }

  const email = normalizeEmailAddress(parsed.data.email);
  if (!isValidEmailSyntax(email)) {
    return res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
  }

  const emailLimit = checkMemoryRateLimit({
    key: `auth:reset:email:${email}`,
    limit: 2,
    windowMs: 15 * 60 * 1000,
  });
  if (!emailLimit.allowed) {
    return sendRateLimitResponse(
      res,
      emailLimit.retryAfterSec,
      'Please wait before requesting another password reset.',
    );
  }

  try {
    const adminAuth = getAdminAuth();
    const user = await adminAuth.getUserByEmail(email).catch(() => null);
    if (user) {
      const siteUrl = getSiteUrl(req);
      const resetLink = await adminAuth.generatePasswordResetLink(email, {
        url: `${siteUrl}/login`,
      });
      await sendAuthVerificationEmail({
        to: email,
        recipientName: user.displayName,
        actionUrl: resetLink,
        kind: 'password_reset',
      });
    }
  } catch (err) {
    console.error('[POST /api/auth/password-reset] Error:', err);
  }

  // Always return generic anti-enumeration message
  return res.status(200).json({
    ok: true,
    message: 'If an account exists for that email, a password reset link has been sent.',
  });
}
