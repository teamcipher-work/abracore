import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAdmin } from '../../lib/auth/verifyAdmin.js';
import { parseSingleParam } from '../../lib/leads/helpers.js';
import { getSupabaseAdmin } from '../../lib/supabase/admin.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const admin = await requireAdmin(req, res);
  if (!admin) return;

  try {
    const status = parseSingleParam(req.query.status);
    const emailType = parseSingleParam(req.query.emailType);
    const page = Math.max(1, Number.parseInt(parseSingleParam(req.query.page) || '1', 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(parseSingleParam(req.query.limit) || '25', 10) || 25),
    );
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const supabase = getSupabaseAdmin();
    let query = supabase
      .from('email_logs')
      .select('*, leads(reference_code, full_name, company_name)', { count: 'exact' });

    if (status === 'sent' || status === 'failed') {
      query = query.eq('status', status);
    }
    if (emailType === 'client_auto_reply' || emailType === 'admin_alert') {
      query = query.eq('email_type', emailType);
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
    console.error('[GET /api/admin/email-logs] Error:', err);
    return res.status(500).json({ error: 'Failed to load email logs.' });
  }
}
