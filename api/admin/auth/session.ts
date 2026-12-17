import type { ApiRequest, ApiResponse } from '../../../lib/http.js';
import {
  ADMIN_SESSION_COOKIE,
  requireAdmin,
  verifyAdminRequest,
  writeAuditLog,
} from '../../../lib/auth/verifyAdmin.js';
import { getAdminAuth } from '../../../lib/firebase/admin.js';

const FIVE_DAYS_MS = 5 * 24 * 60 * 60 * 1000;

function buildSessionCookieHeader(value: string, maxAgeSeconds: number): string {
  const isProd = process.env.NODE_ENV === 'production';
  const parts = [
    `${ADMIN_SESSION_COOKIE}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (isProd) {
    parts.push('Secure');
  }
  return parts.join('; ');
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method === 'GET') {
    const admin = await requireAdmin(req, res);
    if (!admin) return;
    return res.status(200).json({ admin });
  }

  if (req.method === 'POST') {
    let body = req.body as { idToken?: string } | string | undefined;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body) as { idToken?: string };
      } catch {
        return res.status(400).json({ error: 'Invalid JSON body.' });
      }
    }

    const authHeader = req.headers.authorization;
    const bearer =
      typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
        ? authHeader.slice(7).trim()
        : '';
    const idToken = (typeof body === 'object' && body?.idToken) || bearer;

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
        error: err instanceof Error ? err.message : 'Failed to verify administrator account.',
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
        buildSessionCookieHeader(sessionCookie, Math.floor(FIVE_DAYS_MS / 1000)),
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
    res.setHeader('Set-Cookie', buildSessionCookieHeader('', 0));
    return res.status(200).json({ ok: true });
  }

  res.setHeader('Allow', 'GET, POST, DELETE');
  return res.status(405).json({ error: 'Method not allowed.' });
}
