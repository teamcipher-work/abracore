import { z } from 'zod';
import { getAdminAuth } from '../../lib/firebase/admin.js';
import { sendAuthVerificationEmail } from '../../lib/email/mailer.js';
import { parseJsonBody, type ApiRequest, type ApiResponse } from '../../lib/http.js';
import { checkMemoryRateLimit, sendRateLimitResponse } from '../../lib/rate-limit/limiter.js';
import { assertSameOriginCsrf } from '../../lib/security/csrf.js';
import { validateSignupEmailServer } from '../../lib/security/emailGuard.js';
import { validateStrongPassword } from '../../lib/security/passwordPolicy.js';
import { extractClientIp, hashIpAddress } from '../../lib/security/spam.js';
import { getSupabaseAdmin } from '../../lib/supabase/admin.js';

const RegisterSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name is required.').max(100),
    email: z.string().trim().min(3).max(254),
    password: z.string().min(10).max(128),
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
    key: `auth:register:ip:${ipHash}`,
    limit: 6,
    windowMs: 15 * 60 * 1000,
  });
  if (!ipLimit.allowed) {
    return sendRateLimitResponse(
      res,
      ipLimit.retryAfterSec,
      'Too many registration attempts. Please try again later.',
    );
  }

  const bodyRes = parseJsonBody(req.body);
  if (!bodyRes.ok) {
    return res.status(400).json({ ok: false, error: bodyRes.error });
  }

  const parsed = RegisterSchema.safeParse(bodyRes.data);
  if (!parsed.success) {
    return res.status(400).json({
      ok: false,
      error: parsed.error.issues[0]?.message || 'Invalid registration details.',
    });
  }

  const pwCheck = validateStrongPassword(parsed.data.password);
  if (!pwCheck.valid) {
    return res.status(400).json({ ok: false, error: pwCheck.error || 'Weak password.' });
  }

  const emailCheck = await validateSignupEmailServer(parsed.data.email);
  if (!emailCheck.ok) {
    return res.status(400).json({ ok: false, error: emailCheck.error });
  }

  const emailLimit = checkMemoryRateLimit({
    key: `auth:register:email:${emailCheck.email}`,
    limit: 3,
    windowMs: 15 * 60 * 1000,
  });
  if (!emailLimit.allowed) {
    return sendRateLimitResponse(
      res,
      emailLimit.retryAfterSec,
      'Too many attempts for this email. Please wait before trying again.',
    );
  }

  try {
    const adminAuth = getAdminAuth();

    // Anti-enumeration check: return generic message if email already exists
    const existing = await adminAuth.getUserByEmail(emailCheck.email).catch(() => null);
    if (existing) {
      return res.status(400).json({
        ok: false,
        error:
          'Unable to register with this email address. If you already have an account, please sign in or reset your password.',
      });
    }

    const userRecord = await adminAuth.createUser({
      email: emailCheck.email,
      password: parsed.data.password,
      displayName: parsed.data.fullName,
      emailVerified: false,
    });

    await adminAuth.setCustomUserClaims(userRecord.uid, { role: 'user' });

    const supabase = getSupabaseAdmin();
    const { error: dbError } = await supabase.from('user_profiles').upsert(
      {
        firebase_uid: userRecord.uid,
        email: emailCheck.email,
        display_name: parsed.data.fullName,
        role: 'user',
        onboarding_complete: true,
        email_link_verified: false,
        password_set: true,
        auth_provider: 'password',
      },
      { onConflict: 'firebase_uid' },
    );

    if (dbError) {
      console.error('[POST /api/auth/register] user_profiles upsert error:', dbError.message);
    }

    const siteUrl = getSiteUrl(req);
    const verificationLink = await adminAuth.generateEmailVerificationLink(emailCheck.email, {
      url: `${siteUrl}/auth/verify-email?verified=1`,
      handleCodeInApp: false,
    });

    const mailRes = await sendAuthVerificationEmail({
      to: emailCheck.email,
      recipientName: parsed.data.fullName,
      actionUrl: verificationLink,
      kind: 'verify_email',
    });

    if (mailRes.status === 'failed') {
      console.error('[POST /api/auth/register] Verification email failed:', mailRes.errorMessage);
    }

    return res.status(201).json({
      ok: true,
      email: emailCheck.email,
      message: 'Account created. Please check your inbox and verify your email address before signing in.',
    });
  } catch (err) {
    console.error('[POST /api/auth/register] Error:', err);
    return res.status(500).json({ ok: false, error: 'Failed to create account. Please try again.' });
  }
}
