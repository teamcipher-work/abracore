import crypto from 'node:crypto';
import { z } from 'zod';
import { sendAuthVerificationEmail } from '../../lib/email/mailer.js';
import { getAdminAuth } from '../../lib/firebase/admin.js';
import { parseJsonBody, type ApiRequest, type ApiResponse } from '../../lib/http.js';
import { checkMemoryRateLimit, sendRateLimitResponse } from '../../lib/rate-limit/limiter.js';
import { assertSameOriginCsrf } from '../../lib/security/csrf.js';
import { isValidEmailSyntax, normalizeEmailAddress } from '../../lib/security/emailGuard.js';
import { extractClientIp, hashIpAddress } from '../../lib/security/spam.js';
import { getSupabaseAdmin } from '../../lib/supabase/admin.js';

const ResendSchema = z
  .object({
    email: z.string().trim().min(3).max(254),
    kind: z.enum(['verify_email', 'google_onboarding']).default('verify_email'),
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
    key: `auth:resend:ip:${ipHash}`,
    limit: 6,
    windowMs: 15 * 60 * 1000,
  });
  if (!ipLimit.allowed) {
    return sendRateLimitResponse(
      res,
      ipLimit.retryAfterSec,
      'Too many verification requests. Please wait before trying again.',
    );
  }

  const bodyRes = parseJsonBody(req.body);
  if (!bodyRes.ok) {
    return res.status(400).json({ ok: false, error: bodyRes.error });
  }

  const parsed = ResendSchema.safeParse(bodyRes.data);
  if (!parsed.success) {
    return res.status(400).json({ ok: false, error: 'Valid email address is required.' });
  }

  const email = normalizeEmailAddress(parsed.data.email);
  if (!isValidEmailSyntax(email)) {
    return res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
  }

  // Enforce 60-second cooldown per email
  const cooldown = checkMemoryRateLimit({
    key: `auth:resend:cooldown:${email}`,
    limit: 1,
    windowMs: 60 * 1000,
  });
  if (!cooldown.allowed) {
    return sendRateLimitResponse(
      res,
      cooldown.retryAfterSec,
      `Please wait ${cooldown.retryAfterSec}s before requesting another link.`,
    );
  }

  try {
    const adminAuth = getAdminAuth();
    const user = await adminAuth.getUserByEmail(email).catch(() => null);

    if (user) {
      const siteUrl = getSiteUrl(req);
      if (parsed.data.kind === 'google_onboarding') {
        const rawToken = crypto.randomBytes(32).toString('hex');
        const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

        const supabase = getSupabaseAdmin();
        await supabase.from('auth_action_tokens').insert({
          firebase_uid: user.uid,
          email,
          token_hash: tokenHash,
          purpose: 'google_onboarding_link',
          expires_at: expiresAt,
        });

        const mailRes = await sendAuthVerificationEmail({
          to: email,
          recipientName: user.displayName,
          actionUrl: `${siteUrl}/auth/verify-google-link?token=${encodeURIComponent(rawToken)}`,
          kind: 'google_onboarding',
        });
        if (mailRes.status === 'failed') {
          console.error('[POST /api/auth/resend-verification] Google onboarding mail failed:', mailRes.errorMessage);
          return res.status(502).json({
            ok: false,
            error: `Email delivery failed (${mailRes.errorMessage || 'SMTP error'}).`,
          });
        }
      } else if (!user.emailVerified) {
        const link = await adminAuth.generateEmailVerificationLink(email, {
          url: `${siteUrl}/auth/verify-email?verified=1`,
          handleCodeInApp: false,
        });
        const mailRes = await sendAuthVerificationEmail({
          to: email,
          recipientName: user.displayName,
          actionUrl: link,
          kind: 'verify_email',
        });
        if (mailRes.status === 'failed') {
          console.error('[POST /api/auth/resend-verification] Verification mail failed:', mailRes.errorMessage);
          return res.status(502).json({
            ok: false,
            error: `Email delivery failed (${mailRes.errorMessage || 'SMTP error'}).`,
          });
        }
      }
    }

    return res.status(200).json({
      ok: true,
      message: 'If an eligible account exists for this email, a verification link has been sent.',
    });
  } catch (err) {
    console.error('[POST /api/auth/resend-verification] Error:', err);
    return res.status(500).json({ ok: false, error: 'Unable to send verification email right now.' });
  }
}
