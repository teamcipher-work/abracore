import type { ApiRequest, ApiResponse } from '../../lib/http.js';
import { requireAdmin } from '../../lib/auth/verifyAdmin.js';
import { escapeLikePattern, parseSingleParam } from '../../lib/leads/helpers.js';
import { getSupabaseAdmin } from '../../lib/supabase/admin.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const admin = await requireAdmin(req, res);
  if (!admin) return;

  try {
    const action = parseSingleParam(req.query.action);
    const actorEmail = parseSingleParam(req.query.actorEmail);
    const page = Math.max(1, Number.parseInt(parseSingleParam(req.query.page) || '1', 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(parseSingleParam(req.query.limit) || '25', 10) || 25),
    );
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const supabase = getSupabaseAdmin();
    let query = supabase.from('audit_logs').select('*', { count: 'exact' });

    if (action) {
      query = query.eq('action', action);
    }
    if (actorEmail) {
      query = query.ilike('actor_email', `%${escapeLikePattern(actorEmail)}%`);
    }

    const { data, count, error } = await query
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) throw new Error(error.message);

    const total = count || 0;
    return res.status(200).json({
      logs: data || [],
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    console.error('[GET /api/admin/audit-logs] Error:', err);
    return res.status(500).json({ error: 'Failed to load audit logs.' });
  }
}
