import crypto from 'node:crypto';
import { z } from 'zod';
import {
  ADMIN_SESSION_COOKIE,
  buildSecureCookieHeader,
  clearCookieHeader,
  ONBOARDING_COOKIE,
  USER_SESSION_COOKIE,
} from '../../lib/cookies/sessionCookie.js';
import { sendAuthVerificationEmail } from '../../lib/email/mailer.js';
import { getAdminAuth } from '../../lib/firebase/admin.js';
import { parseJsonBody, type ApiRequest, type ApiResponse } from '../../lib/http.js';
import { checkMemoryRateLimit, sendRateLimitResponse } from '../../lib/rate-limit/limiter.js';
import { assertSameOriginCsrf } from '../../lib/security/csrf.js';
import { extractClientIp, hashIpAddress } from '../../lib/security/spam.js';
import { getSupabaseAdmin } from '../../lib/supabase/admin.js';
import type { UserClaimRole, UserProfileRecord } from '../../lib/types.js';

const FIVE_DAYS_MS = 5 * 24 * 60 * 60 * 1000;

const GoogleInitSchema = z
  .object({
    idToken: z.string().trim().min(10).max(8192),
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
    key: `auth:google-init:ip:${ipHash}`,
    limit: 12,
    windowMs: 15 * 60 * 1000,
  });
  if (!ipLimit.allowed) {
    return sendRateLimitResponse(
      res,
      ipLimit.retryAfterSec,
      'Too many Google sign-in attempts. Please wait a few minutes.',
    );
  }

  const bodyRes = parseJsonBody(req.body);
  if (!bodyRes.ok) {
    return res.status(400).json({ ok: false, error: bodyRes.error });
  }

  const parsed = GoogleInitSchema.safeParse(bodyRes.data);
  if (!parsed.success) {
    return res.status(400).json({ ok: false, error: 'Valid Firebase idToken is required.' });
  }

  try {
    const adminAuth = getAdminAuth();
    const decoded = await adminAuth.verifyIdToken(parsed.data.idToken, true);

    if (!decoded.email || decoded.email_verified !== true) {
      return res.status(403).json({
        ok: false,
        error: 'A verified Google email address is required.',
      });
    }

    const email = decoded.email.trim().toLowerCase();
    const role: UserClaimRole = decoded.role === 'admin' ? 'admin' : 'user';
    if (decoded.role !== 'admin' && decoded.role !== 'user') {
      await adminAuth.setCustomUserClaims(decoded.uid, { role: 'user' });
    }

    const supabase = getSupabaseAdmin();
    const [firebaseUser, profileRes] = await Promise.all([
      adminAuth.getUser(decoded.uid),
      supabase
        .from('user_profiles')
        .select('*')
        .eq('firebase_uid', decoded.uid)
        .maybeSingle<UserProfileRecord>(),
    ]);

    const existingProfile = profileRes.data;
    const hasPasswordLinked = firebaseUser.providerData.some((p) => p.providerId === 'password');
    const isCompletedUser =
      (existingProfile?.onboarding_complete && existingProfile?.password_set) ||
      hasPasswordLinked ||
      role === 'admin';

    // Returning completed user (or existing password/admin account) -> issue secure session immediately
    if (isCompletedUser) {
      await supabase.from('user_profiles').upsert(
        {
          firebase_uid: decoded.uid,
          email,
          display_name:
            existingProfile?.display_name ||
            firebaseUser.displayName ||
            (typeof decoded.name === 'string' ? decoded.name : null),
          role,
          onboarding_complete: true,
          email_link_verified: true,
          password_set: hasPasswordLinked || Boolean(existingProfile?.password_set),
          auth_provider: existingProfile?.auth_provider || 'google.com',
          last_login_at: new Date().toISOString(),
        },
        { onConflict: 'firebase_uid' },
      );

      const sessionCookie = await adminAuth.createSessionCookie(parsed.data.idToken, {
        expiresIn: FIVE_DAYS_MS,
      });
      const maxAgeSeconds = Math.floor(FIVE_DAYS_MS / 1000);

      const cookiesToSet = [
        buildSecureCookieHeader({
          name: USER_SESSION_COOKIE,
          value: sessionCookie,
          maxAgeSeconds,
          req,
        }),
        clearCookieHeader(ONBOARDING_COOKIE, req),
      ];
      if (role === 'admin') {
        cookiesToSet.push(
          buildSecureCookieHeader({
            name: ADMIN_SESSION_COOKIE,
            value: sessionCookie,
            maxAgeSeconds,
            req,
          }),
        );
      } else {
        cookiesToSet.push(clearCookieHeader(ADMIN_SESSION_COOKIE, req));
      }

      res.setHeader('Set-Cookie', cookiesToSet);

      return res.status(200).json({
        ok: true,
        status: 'authenticated',
        role,
        redirectTo: role === 'admin' ? '/admin' : '/dashboard',
      });
    }

    // New or incomplete Google user -> create pending record & send 15-min single-use verification link
    await supabase.from('user_profiles').upsert(
      {
        firebase_uid: decoded.uid,
        email,
        display_name: existingProfile?.display_name || (typeof decoded.name === 'string' ? decoded.name : null),
        role,
        onboarding_complete: false,
        email_link_verified: false,
        password_set: false,
        auth_provider: 'google.com',
      },
      { onConflict: 'firebase_uid' },
    );

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    await supabase.from('auth_action_tokens').insert({
      firebase_uid: decoded.uid,
      email,
      token_hash: tokenHash,
      purpose: 'google_onboarding_link',
      expires_at: expiresAt,
    });

    const siteUrl = getSiteUrl(req);
    const verifyUrl = `${siteUrl}/auth/verify-google-link?token=${encodeURIComponent(rawToken)}`;

    const mailRes = await sendAuthVerificationEmail({
      to: email,
      recipientName: typeof decoded.name === 'string' ? decoded.name : null,
      actionUrl: verifyUrl,
      kind: 'google_onboarding',
    });

    if (mailRes.status === 'failed') {
      console.error('[POST /api/auth/google-init] Verification email failed:', mailRes.errorMessage);
      return res.status(502).json({
        ok: false,
        error: `Failed to send verification email (${mailRes.errorMessage || 'SMTP error'}).`,
      });
    }

    return res.status(200).json({
      ok: true,
      status: 'verification_required',
      email,
      message: 'We sent a 15-minute verification link to your Gmail. Open it to finish setting your name and password.',
    });
  } catch (err) {
    console.error('[POST /api/auth/google-init] Error:', err);
    return res.status(401).json({ ok: false, error: 'Failed to verify Google sign-in.' });
  }
}
