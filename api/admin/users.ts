import type { ApiRequest, ApiResponse } from '../../lib/http.js';
import { requireAdmin } from '../../lib/auth/verifyAdmin.js';
import { getAdminAuth } from '../../lib/firebase/admin.js';
import { parseSingleParam } from '../../lib/leads/helpers.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const admin = await requireAdmin(req, res, { skipCsrf: true });
  if (!admin) return;

  try {
    const search = (parseSingleParam(req.query.search) || '').trim().toLowerCase();
    const auth = getAdminAuth();

    const allUsers: Array<{
      uid: string;
      email: string | null;
      displayName: string | null;
      providers: string[];
      createdAt: string | null;
      lastSignInAt: string | null;
      emailVerified: boolean;
      disabled: boolean;
    }> = [];

    let pageToken: string | undefined;
    // Cap at 5 pages (5,000 users) to keep response fast and bounded
    for (let i = 0; i < 5; i += 1) {
      const batch = await auth.listUsers(1000, pageToken);
      for (const user of batch.users) {
        allUsers.push({
          uid: user.uid,
          email: user.email || null,
          displayName: user.displayName || null,
          providers: user.providerData.map((p) => p.providerId),
          createdAt: user.metadata.creationTime || null,
          lastSignInAt: user.metadata.lastSignInTime || null,
          emailVerified: user.emailVerified,
          disabled: user.disabled,
        });
      }
      if (!batch.pageToken) break;
      pageToken = batch.pageToken;
    }

    const nowMs = Date.now();
    const oneDayMs = 24 * 60 * 60 * 1000;
    const sevenDaysMs = 7 * oneDayMs;

    let activeTodayCount = 0;
    let activeLast7DaysCount = 0;

    for (const u of allUsers) {
      if (!u.lastSignInAt) continue;
      const diff = nowMs - new Date(u.lastSignInAt).getTime();
      if (Number.isFinite(diff)) {
        if (diff <= oneDayMs) activeTodayCount += 1;
        if (diff <= sevenDaysMs) activeLast7DaysCount += 1;
      }
    }

    // Sort by most recent login first, falling back to creation time
    allUsers.sort((a, b) => {
      const tA = new Date(a.lastSignInAt || a.createdAt || 0).getTime();
      const tB = new Date(b.lastSignInAt || b.createdAt || 0).getTime();
      return tB - tA;
    });

    const filtered = search
      ? allUsers.filter(
          (u) =>
            (u.email || '').toLowerCase().includes(search) ||
            (u.displayName || '').toLowerCase().includes(search),
        )
      : allUsers;

    return res.status(200).json({
      totalUsers: allUsers.length,
      activeTodayCount,
      activeLast7DaysCount,
      users: filtered,
    });
  } catch (err) {
    console.error('[GET /api/admin/users] Error:', err);
    return res.status(500).json({ error: 'Failed to load website users.' });
  }
}
