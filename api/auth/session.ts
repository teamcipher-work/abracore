import { z } from 'zod';
import {
  ADMIN_SESSION_COOKIE,
  buildSecureCookieHeader,
  clearCookieHeader,
  ONBOARDING_COOKIE,
  parseCookies,
  USER_SESSION_COOKIE,
  verifyOnboardingToken,
} from '../../lib/cookies/sessionCookie.js';
import { getAdminAuth } from '../../lib/firebase/admin.js';
import { parseJsonBody, type ApiRequest, type ApiResponse } from '../../lib/http.js';
import { checkMemoryRateLimit, sendRateLimitResponse } from '../../lib/rate-limit/limiter.js';
import { assertSameOriginCsrf } from '../../lib/security/csrf.js';
import { extractClientIp, hashIpAddress } from '../../lib/security/spam.js';
import { getSupabaseAdmin } from '../../lib/supabase/admin.js';
import type { UserClaimRole, UserProfileRecord } from '../../lib/types.js';

const FIVE_DAYS_MS = 5 * 24 * 60 * 60 * 1000;

const SessionSchema = z
  .object({
    idToken: z.string().trim().min(10).max(8192).optional(),
  })
  .strict();

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method === 'GET') {
    const cookies = parseCookies(req.headers.cookie);
    const sessionCookie = cookies[USER_SESSION_COOKIE] || cookies[ADMIN_SESSION_COOKIE] || null;
    const onboardingCookie = cookies[ONBOARDING_COOKIE] || null;

    if (!sessionCookie) {
      const onboarding = verifyOnboardingToken(onboardingCookie || undefined);
      if (onboarding) {
        return res.status(200).json({
          authenticated: false,
          onboardingPending: true,
          email: onboarding.email,
        });
      }
      return res.status(401).json({ authenticated: false, error: 'Not authenticated.' });
    }

    try {
      const adminAuth = getAdminAuth();
      const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
      if (!decoded.email || decoded.email_verified !== true) {
        return res.status(403).json({
          authenticated: false,
          code: 'EMAIL_NOT_VERIFIED',
          error: 'Email verification is required.',
        });
      }

      const role: UserClaimRole = decoded.role === 'admin' ? 'admin' : 'user';
      const supabase = getSupabaseAdmin();
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('onboarding_complete, display_name')
        .eq('firebase_uid', decoded.uid)
        .maybeSingle<Pick<UserProfileRecord, 'onboarding_complete' | 'display_name'>>();

      if (profile && !profile.onboarding_complete) {
        return res.status(403).json({
          authenticated: false,
          code: 'ONBOARDING_INCOMPLETE',
          error: 'Account setup is incomplete.',
        });
      }

      return res.status(200).json({
        authenticated: true,
        emailVerified: true,
        onboardingComplete: true,
        role,
        user: {
          uid: decoded.uid,
          email: decoded.email.toLowerCase(),
          displayName: profile?.display_name || (typeof decoded.name === 'string' ? decoded.name : null),
          role,
        },
      });
    } catch {
      return res.status(401).json({ authenticated: false, error: 'Invalid or expired session.' });
    }
  }

  if (req.method === 'POST') {
    if (!assertSameOriginCsrf(req, res)) return;

    const ipHash = hashIpAddress(extractClientIp(req));
    const ipLimit = checkMemoryRateLimit({
      key: `auth:login:ip:${ipHash}`,
      limit: 20,
      windowMs: 15 * 60 * 1000,
    });
    if (!ipLimit.allowed) {
      return sendRateLimitResponse(
        res,
        ipLimit.retryAfterSec,
        'Too many login attempts. Please wait a few minutes and try again.',
      );
    }

    const bodyRes = parseJsonBody(req.body);
    if (!bodyRes.ok) {
      return res.status(400).json({ ok: false, error: bodyRes.error });
    }

    const parsed = SessionSchema.safeParse(bodyRes.data);
    if (!parsed.success) {
      return res.status(400).json({ ok: false, error: 'Invalid session request.' });
    }

    const authHeader = req.headers.authorization;
    const bearer =
      typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
        ? authHeader.slice(7).trim()
        : '';
    const idToken = parsed.data.idToken || bearer;
    if (!idToken) {
      return res.status(400).json({ ok: false, error: 'Firebase idToken is required.' });
    }

    try {
      const adminAuth = getAdminAuth();
      const decoded = await adminAuth.verifyIdToken(idToken, true);
      if (!decoded.email) {
        return res.status(400).json({ ok: false, error: 'Account is missing an email address.' });
      }

      if (decoded.email_verified !== true) {
        return res.status(403).json({
          ok: false,
          code: 'EMAIL_NOT_VERIFIED',
          email: decoded.email.toLowerCase(),
          error: 'Please verify your email address before signing in.',
        });
      }

      const email = decoded.email.trim().toLowerCase();
      const supabase = getSupabaseAdmin();
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('firebase_uid', decoded.uid)
        .maybeSingle<UserProfileRecord>();

      if (profile && !profile.onboarding_complete) {
        return res.status(403).json({
          ok: false,
          code: 'ONBOARDING_INCOMPLETE',
          email,
          error: 'Please complete your email verification and password setup first.',
        });
      }

      const role: UserClaimRole = decoded.role === 'admin' ? 'admin' : 'user';
      if (decoded.role !== 'admin' && decoded.role !== 'user') {
        await adminAuth.setCustomUserClaims(decoded.uid, { role: 'user' });
      }

      await supabase.from('user_profiles').upsert(
        {
          firebase_uid: decoded.uid,
          email,
          display_name: profile?.display_name || (typeof decoded.name === 'string' ? decoded.name : null),
          role,
          onboarding_complete: true,
          email_link_verified: true,
          password_set: profile?.password_set ?? true,
          auth_provider: profile?.auth_provider || 'password',
          last_login_at: new Date().toISOString(),
        },
        { onConflict: 'firebase_uid' },
      );

      const sessionCookie = await adminAuth.createSessionCookie(idToken, {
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
        role,
        redirectTo: role === 'admin' ? '/admin' : '/dashboard',
        user: {
          uid: decoded.uid,
          email,
          displayName: profile?.display_name || (typeof decoded.name === 'string' ? decoded.name : null),
          role,
        },
      });
    } catch (err) {
      console.error('[POST /api/auth/session] Error:', err);
      return res.status(401).json({ ok: false, error: 'Invalid or expired authentication token.' });
    }
  }

  if (req.method === 'DELETE') {
    if (!assertSameOriginCsrf(req, res)) return;

    const cookies = parseCookies(req.headers.cookie);
    const sessionCookie = cookies[USER_SESSION_COOKIE] || cookies[ADMIN_SESSION_COOKIE] || null;

    if (sessionCookie) {
      try {
        const adminAuth = getAdminAuth();
        const decoded = await adminAuth.verifySessionCookie(sessionCookie, false);
        await adminAuth.revokeRefreshTokens(decoded.uid);
      } catch {
        // ignore if already expired
      }
    }

    res.setHeader('Set-Cookie', [
      clearCookieHeader(USER_SESSION_COOKIE, req),
      clearCookieHeader(ADMIN_SESSION_COOKIE, req),
      clearCookieHeader(ONBOARDING_COOKIE, req),
    ]);

    return res.status(200).json({ ok: true });
  }

  res.setHeader('Allow', 'GET, POST, DELETE');
  return res.status(405).json({ ok: false, error: 'Method not allowed.' });
}
