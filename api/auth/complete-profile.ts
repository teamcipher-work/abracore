import { z } from 'zod';
import {
  clearCookieHeader,
  ONBOARDING_COOKIE,
  parseCookies,
  verifyOnboardingToken,
} from '../../lib/cookies/sessionCookie.js';
import { getAdminAuth } from '../../lib/firebase/admin.js';
import { parseJsonBody, type ApiRequest, type ApiResponse } from '../../lib/http.js';
import { assertSameOriginCsrf } from '../../lib/security/csrf.js';
import { validateStrongPassword } from '../../lib/security/passwordPolicy.js';
import { getSupabaseAdmin } from '../../lib/supabase/admin.js';
import type { UserClaimRole, UserProfileRecord } from '../../lib/types.js';

const CompleteProfileSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name is required.').max(100),
    password: z.string().min(10).max(128),
    confirmPassword: z.string().min(10).max(128),
  })
  .strict();

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const cookies = parseCookies(req.headers.cookie);
  const onboarding = verifyOnboardingToken(cookies[ONBOARDING_COOKIE]);

  if (!onboarding) {
    return res.status(401).json({
      ok: false,
      error: 'Onboarding session expired or missing. Please verify your email link again.',
    });
  }

  const supabase = getSupabaseAdmin();
  const { data: profile, error: profileErr } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('firebase_uid', onboarding.uid)
    .maybeSingle<UserProfileRecord>();

  if (profileErr || !profile || !profile.email_link_verified) {
    return res.status(403).json({
      ok: false,
      error: 'Email link verification is required before completing your profile.',
    });
  }

  if (req.method === 'GET') {
    return res.status(200).json({
      ok: true,
      email: profile.email,
      displayName: profile.display_name || '',
      onboardingComplete: profile.onboarding_complete,
    });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  if (!assertSameOriginCsrf(req, res)) return;

  const bodyRes = parseJsonBody(req.body);
  if (!bodyRes.ok) {
    return res.status(400).json({ ok: false, error: bodyRes.error });
  }

  const parsed = CompleteProfileSchema.safeParse(bodyRes.data);
  if (!parsed.success) {
    return res.status(400).json({
      ok: false,
      error: parsed.error.issues[0]?.message || 'Invalid profile details.',
    });
  }

  if (parsed.data.password !== parsed.data.confirmPassword) {
    return res.status(400).json({ ok: false, error: 'Passwords do not match.' });
  }

  const pwCheck = validateStrongPassword(parsed.data.password);
  if (!pwCheck.valid) {
    return res.status(400).json({ ok: false, error: pwCheck.error || 'Weak password.' });
  }

  try {
    const adminAuth = getAdminAuth();
    const firebaseUser = await adminAuth.getUser(onboarding.uid);
    const existingRole: UserClaimRole =
      firebaseUser.customClaims?.role === 'admin' ? 'admin' : 'user';

    // Link password + set displayName on the existing Google Firebase UID
    await adminAuth.updateUser(onboarding.uid, {
      displayName: parsed.data.fullName,
      password: parsed.data.password,
      emailVerified: true,
    });

    // Revoke any prior refresh tokens before minting the post-onboarding custom token
    await adminAuth.revokeRefreshTokens(onboarding.uid);

    if (firebaseUser.customClaims?.role !== existingRole) {
      await adminAuth.setCustomUserClaims(onboarding.uid, {
        ...(firebaseUser.customClaims || {}),
        role: existingRole,
      });
    }

    await supabase
      .from('user_profiles')
      .update({
        display_name: parsed.data.fullName,
        role: existingRole,
        onboarding_complete: true,
        password_set: true,
        last_login_at: new Date().toISOString(),
      })
      .eq('firebase_uid', onboarding.uid);

    // Issue a short-lived custom token so the client can sign in and immediately
    // exchange it for a full HttpOnly session cookie via POST /api/auth/session
    const customToken = await adminAuth.createCustomToken(onboarding.uid);

    res.setHeader('Set-Cookie', clearCookieHeader(ONBOARDING_COOKIE, req));

    return res.status(200).json({
      ok: true,
      customToken,
      redirectTo: existingRole === 'admin' ? '/admin' : '/dashboard',
    });
  } catch (err) {
    console.error('[POST /api/auth/complete-profile] Error:', err);
    return res.status(500).json({ ok: false, error: 'Failed to save your profile. Please try again.' });
  }
}
