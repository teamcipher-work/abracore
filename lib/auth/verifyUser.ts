import type { ApiRequest, ApiResponse } from '../http.js';
import {
  ADMIN_SESSION_COOKIE,
  parseCookies,
  USER_SESSION_COOKIE,
} from '../cookies/sessionCookie.js';
import { getAdminAuth } from '../firebase/admin.js';
import { assertSameOriginCsrf } from '../security/csrf.js';
import { getSupabaseAdmin } from '../supabase/admin.js';
import type { UserClaimRole, UserProfileRecord } from '../types.js';

export interface VerifiedUser {
  uid: string;
  email: string;
  displayName: string | null;
  role: UserClaimRole;
  emailVerified: boolean;
  onboardingComplete: boolean;
}

export type VerifyUserResult =
  | { ok: true; user: VerifiedUser }
  | { ok: false; status: 401 | 403; code?: string; error: string };

export async function verifyUserRequest(req: ApiRequest): Promise<VerifyUserResult> {
  const authHeader = req.headers.authorization;
  const bearerToken =
    typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : null;

  const cookies = parseCookies(req.headers.cookie);
  const sessionCookie = cookies[USER_SESSION_COOKIE] || cookies[ADMIN_SESSION_COOKIE] || null;

  if (!bearerToken && !sessionCookie) {
    return { ok: false, status: 401, error: 'Authentication required. Please sign in.' };
  }

  let decoded;
  try {
    const adminAuth = getAdminAuth();
    if (bearerToken) {
      decoded = await adminAuth.verifyIdToken(bearerToken, true);
    } else if (sessionCookie) {
      decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : '';
    return {
      ok: false,
      status: 401,
      error: message.includes('revoked')
        ? 'Your session has been revoked. Please sign in again.'
        : 'Invalid or expired session. Please sign in again.',
    };
  }

  if (!decoded || !decoded.email) {
    return { ok: false, status: 401, error: 'Authenticated account is missing an email address.' };
  }

  if (decoded.email_verified !== true) {
    return {
      ok: false,
      status: 403,
      code: 'EMAIL_NOT_VERIFIED',
      error: 'Please verify your email address before accessing your account.',
    };
  }

  const email = decoded.email.trim().toLowerCase();
  const claimRole: UserClaimRole = decoded.role === 'admin' ? 'admin' : 'user';

  const supabase = getSupabaseAdmin();
  const { data: profile, error: profileErr } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('firebase_uid', decoded.uid)
    .maybeSingle<UserProfileRecord>();

  if (profileErr) {
    throw new Error(`Supabase user_profiles lookup failed: ${profileErr.message}`);
  }

  if (profile && !profile.onboarding_complete) {
    return {
      ok: false,
      status: 403,
      code: 'ONBOARDING_INCOMPLETE',
      error: 'Please complete your account setup (name & password) before continuing.',
    };
  }

  return {
    ok: true,
    user: {
      uid: decoded.uid,
      email,
      displayName: profile?.display_name || (typeof decoded.name === 'string' ? decoded.name : null),
      role: claimRole,
      emailVerified: true,
      onboardingComplete: profile ? profile.onboarding_complete : true,
    },
  };
}

export async function requireAuth(
  req: ApiRequest,
  res: ApiResponse,
  options?: { skipCsrf?: boolean },
): Promise<VerifiedUser | null> {
  if (!options?.skipCsrf && !assertSameOriginCsrf(req, res)) {
    return null;
  }
  try {
    const result = await verifyUserRequest(req);
    if (!result.ok) {
      res.status(result.status).json({ ok: false, code: result.code, error: result.error });
      return null;
    }
    return result.user;
  } catch (err) {
    console.error('[requireAuth] Unexpected error:', err);
    res.status(500).json({ ok: false, error: 'Authentication verification failed.' });
    return null;
  }
}
