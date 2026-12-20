import { z } from 'zod';
import { parseJsonBody, type ApiRequest, type ApiResponse } from '../../../lib/http.js';
import {
  ADMIN_SESSION_COOKIE,
  buildSecureCookieHeader,
  clearCookieHeader,
  ONBOARDING_COOKIE,
  USER_SESSION_COOKIE,
} from '../../../lib/cookies/sessionCookie.js';
import {
  requireAdmin,
  verifyAdminRequest,
  writeAuditLog,
} from '../../../lib/auth/verifyAdmin.js';
import { getAdminAuth } from '../../../lib/firebase/admin.js';
import { assertSameOriginCsrf } from '../../../lib/security/csrf.js';

const FIVE_DAYS_MS = 5 * 24 * 60 * 60 * 1000;

const CreateSessionSchema = z
  .object({
    idToken: z.string().trim().min(10).max(8192).optional(),
  })
  .strict();

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method === 'GET') {
    const admin = await requireAdmin(req, res, { skipCsrf: true });
    if (!admin) return;
    return res.status(200).json({ admin });
  }

  if (req.method === 'POST') {
    if (!assertSameOriginCsrf(req, res)) return;

    const bodyRes = parseJsonBody(req.body);
    if (!bodyRes.ok) {
      return res.status(400).json({ error: bodyRes.error });
    }

    const parsed = CreateSessionSchema.safeParse(bodyRes.data);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid session request payload.' });
    }

    const authHeader = req.headers.authorization;
    const bearer =
      typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
        ? authHeader.slice(7).trim()
        : '';
    const idToken = parsed.data.idToken || bearer;

    if (!idToken) {
      return res.status(400).json({ error: 'Firebase idToken is required.' });
    }

    // Temporarily inject Authorization header for unified verifyAdminRequest check
    req.headers.authorization = `Bearer ${idToken}`;
    let verified;
    try {
      verified = await verifyAdminRequest(req, { updateLastLogin: true });
    } catch (err) {
      console.error('[POST /api/admin/auth/session] verifyAdminRequest error:', err);
      return res.status(500).json({
        error: 'Failed to verify administrator account.',
      });
    }
    if (!verified.ok) {
      return res.status(verified.status).json({ error: verified.error });
    }

    try {
      const sessionCookie = await getAdminAuth().createSessionCookie(idToken, {
        expiresIn: FIVE_DAYS_MS,
      });

      res.setHeader(
        'Set-Cookie',
        buildSecureCookieHeader({
          name: ADMIN_SESSION_COOKIE,
          value: sessionCookie,
          maxAgeSeconds: Math.floor(FIVE_DAYS_MS / 1000),
          req,
        }),
      );

      await writeAuditLog({
        req,
        actorUid: verified.admin.firebaseUid,
        actorEmail: verified.admin.email,
        action: 'admin_login',
        entityType: 'admin_user',
        entityId: verified.admin.id,
        metadata: { role: verified.admin.role },
      });

      return res.status(200).json({ admin: verified.admin });
    } catch (err) {
      console.error('[POST /api/admin/auth/session] Session cookie creation error:', err);
      return res.status(401).json({ error: 'Failed to establish authenticated session.' });
    }
  }

  if (req.method === 'DELETE') {
    if (!assertSameOriginCsrf(req, res)) return;

    try {
      const verified = await verifyAdminRequest(req);
      if (verified.ok) {
        await getAdminAuth().revokeRefreshTokens(verified.admin.firebaseUid);
        await writeAuditLog({
          req,
          actorUid: verified.admin.firebaseUid,
          actorEmail: verified.admin.email,
          action: 'admin_logout',
          entityType: 'admin_user',
          entityId: verified.admin.id,
        });
      }
    } catch (err) {
      console.error('[DELETE /api/admin/auth/session] Token revocation failed:', err);
    }

    res.setHeader('Set-Cookie', [
      clearCookieHeader(ADMIN_SESSION_COOKIE, req),
      clearCookieHeader(USER_SESSION_COOKIE, req),
      clearCookieHeader(ONBOARDING_COOKIE, req),
    ]);
    return res.status(200).json({ ok: true });
  }

  res.setHeader('Allow', 'GET, POST, DELETE');
  return res.status(405).json({ error: 'Method not allowed.' });
}
