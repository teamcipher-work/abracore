import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAdmin } from '../../../lib/auth/verifyAdmin.js';
import { applyLeadFilters, parseSingleParam } from '../../../lib/leads/helpers.js';
import { getSupabaseAdmin } from '../../../lib/supabase/admin.js';

const ALLOWED_SORT_COLUMNS = new Set([
  'created_at',
  'updated_at',
  'full_name',
  'status',
  'priority',
  'business_vertical',
]);

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const admin = await requireAdmin(req, res);
  if (!admin) return;

  try {
    const search = parseSingleParam(req.query.search);
    const status = parseSingleParam(req.query.status);
    const vertical = parseSingleParam(req.query.vertical);
    const priority = parseSingleParam(req.query.priority);
    const dateFrom = parseSingleParam(req.query.dateFrom);
    const dateTo = parseSingleParam(req.query.dateTo);

    const rawSortBy = parseSingleParam(req.query.sortBy) || 'created_at';
    const sortBy = ALLOWED_SORT_COLUMNS.has(rawSortBy) ? rawSortBy : 'created_at';
    const sortOrder = parseSingleParam(req.query.sortOrder) === 'asc' ? 'asc' : 'desc';

    const page = Math.max(1, Number.parseInt(parseSingleParam(req.query.page) || '1', 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(parseSingleParam(req.query.limit) || '20', 10) || 20),
    );
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const supabase = getSupabaseAdmin();
    let query = supabase.from('leads').select('*', { count: 'exact' });
    query = applyLeadFilters(query, {
      search,
      status,
      vertical,
      priority,
      dateFrom,
      dateTo,
    });
    query = query.order(sortBy, { ascending: sortOrder === 'asc' }).range(from, to);

    const { data, count, error } = await query;
    if (error) {
      throw new Error(error.message);
    }

    const total = count || 0;
    return res.status(200).json({
      leads: data || [],
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    console.error('[GET /api/admin/leads] Error:', err);
    return res.status(500).json({ error: 'Failed to load leads.' });
  }
}
