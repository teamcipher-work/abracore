import type { ApiRequest, ApiResponse } from '../http.js';
import {
  ADMIN_SESSION_COOKIE,
  parseCookies,
  USER_SESSION_COOKIE,
} from '../cookies/sessionCookie.js';
import { getAdminAuth } from '../firebase/admin.js';
import { getSupabaseAdmin } from '../supabase/admin.js';
import { assertSameOriginCsrf } from '../security/csrf.js';
import { extractClientIp, hashIpAddress } from '../security/spam.js';
import type { AdminRole, AdminUserRecord, UserProfileRecord } from '../types.js';

export { ADMIN_SESSION_COOKIE };

export interface VerifiedAdmin {
  id: string;
  firebaseUid: string;
  email: string;
  displayName: string | null;
  role: AdminRole;
}

export type VerifyAdminResult =
  | { ok: true; admin: VerifiedAdmin }
  | { ok: false; status: 401 | 403; error: string };

function getAllowedEmailsEnv(): Set<string> {
  const raw = process.env.ADMIN_ALLOWED_EMAILS || '';
  return new Set(
    raw
      .split(',')
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean),
  );
}

export async function verifyAdminRequest(
  req: ApiRequest,
  options?: { allowedRoles?: AdminRole[]; updateLastLogin?: boolean },
): Promise<VerifyAdminResult> {
  const authHeader = req.headers.authorization;
  const bearerToken =
    typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : null;

  const cookies = parseCookies(req.headers.cookie);
  const sessionCookie = cookies[ADMIN_SESSION_COOKIE] || cookies[USER_SESSION_COOKIE] || null;

  if (!bearerToken && !sessionCookie) {
    return { ok: false, status: 401, error: 'Authentication token or session is missing.' };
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
    const message = err instanceof Error ? err.message : 'Invalid or expired authentication token.';
    return {
      ok: false,
      status: 401,
      error: message.includes('revoked')
        ? 'Session has been revoked. Please sign in again.'
        : 'Invalid or expired authentication credentials.',
    };
  }

  if (!decoded || !decoded.email) {
    return { ok: false, status: 401, error: 'Verified token is missing an email address.' };
  }

  if (decoded.email_verified !== true) {
    return {
      ok: false,
      status: 403,
      error: 'Email verification is required for administrative access.',
    };
  }

  const normalizedEmail = decoded.email.trim().toLowerCase();
  const firebaseUid = decoded.uid;
  const supabase = getSupabaseAdmin();

  // Zero-trust RBAC: primary source of truth is Firebase Custom Claim { role: 'admin' }.
  if (decoded.role !== 'admin') {
    return {
      ok: false,
      status: 403,
      error: 'Access denied. Administrator role claim is required.',
    };
  }

  // Enforce onboarding completion when a user_profiles record exists
  const { data: userProfile } = await supabase
    .from('user_profiles')
    .select('onboarding_complete')
    .eq('firebase_uid', firebaseUid)
    .maybeSingle<Pick<UserProfileRecord, 'onboarding_complete'>>();

  if (userProfile && !userProfile.onboarding_complete) {
    return {
      ok: false,
      status: 403,
      error: 'Administrator onboarding is incomplete.',
    };
  }

  // Look up existing admin record by firebase_uid or email
  const { data: existingByUid, error: uidErr } = await supabase
    .from('admin_users')
    .select('*')
    .eq('firebase_uid', firebaseUid)
    .maybeSingle<AdminUserRecord>();

  if (uidErr) {
    throw new Error(`Supabase admin_users lookup failed: ${uidErr.message}`);
  }

  let adminRecord = existingByUid;

  if (!adminRecord) {
    const { data: existingByEmail, error: emailErr } = await supabase
      .from('admin_users')
      .select('*')
      .eq('email', normalizedEmail)
      .maybeSingle<AdminUserRecord>();

    if (emailErr) {
      throw new Error(`Supabase admin_users email lookup failed: ${emailErr.message}`);
    }
    adminRecord = existingByEmail;
  }

  if (adminRecord) {
    if (!adminRecord.is_active) {
      return {
        ok: false,
        status: 403,
        error: 'This administrator account has been deactivated.',
      };
    }

    // Sync firebase_uid / display_name / last_login_at if needed
    const updates: Record<string, unknown> = {};
    if (adminRecord.firebase_uid !== firebaseUid) {
      updates.firebase_uid = firebaseUid;
    }
    if (decoded.name && adminRecord.display_name !== decoded.name) {
      updates.display_name = decoded.name;
    }
    if (options?.updateLastLogin) {
      updates.last_login_at = new Date().toISOString();
    }
    if (Object.keys(updates).length > 0) {
      await supabase.from('admin_users').update(updates).eq('id', adminRecord.id);
    }
  } else {
    const allowlist = getAllowedEmailsEnv();
    if (!allowlist.has(normalizedEmail)) {
      return {
        ok: false,
        status: 403,
        error: 'Access denied. Your account is not authorized as an Abracore administrator.',
      };
    }

    // Auto-sync allowlisted admin into Supabase admin_users on first verified login
    const { data: inserted, error: insertErr } = await supabase
      .from('admin_users')
      .insert({
        firebase_uid: firebaseUid,
        email: normalizedEmail,
        display_name: decoded.name || null,
        role: 'admin',
        is_active: true,
        last_login_at: new Date().toISOString(),
      })
      .select('*')
      .single<AdminUserRecord>();

    if (insertErr || !inserted) {
      throw new Error(`Failed to auto-sync admin user: ${insertErr?.message || 'unknown error'}`);
    }
    adminRecord = inserted;
  }

  if (options?.allowedRoles && !options.allowedRoles.includes(adminRecord.role)) {
    return {
      ok: false,
      status: 403,
      error: 'Insufficient permissions for this action.',
    };
  }

  return {
    ok: true,
    admin: {
      id: adminRecord.id,
      firebaseUid,
      email: adminRecord.email,
      displayName: adminRecord.display_name,
      role: adminRecord.role,
    },
  };
}

export async function requireAdmin(
  req: ApiRequest,
  res: ApiResponse,
  options?: { allowedRoles?: AdminRole[]; updateLastLogin?: boolean; skipCsrf?: boolean },
): Promise<VerifiedAdmin | null> {
  if (!options?.skipCsrf && !assertSameOriginCsrf(req, res)) {
    return null;
  }
  try {
    const result = await verifyAdminRequest(req, options);
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return null;
    }
    return result.admin;
  } catch (err) {
    console.error('[verifyAdminRequest] Unexpected error:', err);
    res.status(500).json({ error: 'Internal authentication verification error.' });
    return null;
  }
}

export async function writeAuditLog(params: {
  req?: ApiRequest;
  actorUid?: string | null;
  actorEmail?: string | null;
  action: string;
  entityType?: string | null;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  try {
    const supabase = getSupabaseAdmin();
    const ipHash = params.req ? hashIpAddress(extractClientIp(params.req)) : null;

    const { error } = await supabase.from('audit_logs').insert({
      actor_uid: params.actorUid ?? null,
      actor_email: params.actorEmail ?? null,
      action: params.action,
      entity_type: params.entityType ?? null,
      entity_id: params.entityId ?? null,
      metadata: params.metadata ?? {},
      ip_hash: ipHash,
    });

    if (error) {
      console.error('[writeAuditLog] Failed to insert audit log:', error.message);
    }
  } catch (err) {
    console.error('[writeAuditLog] Unexpected error:', err);
  }
}
