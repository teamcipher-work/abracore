import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAdmin } from '../../lib/auth/verifyAdmin.js';
import { BUSINESS_VERTICALS_ENUM, LEAD_STATUSES } from '../../lib/leads/helpers.js';
import { getSupabaseAdmin } from '../../lib/supabase/admin.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const admin = await requireAdmin(req, res);
  if (!admin) return;

  try {
    const supabase = getSupabaseAdmin();

    const [leadsRes, failedEmailRes] = await Promise.all([
      supabase.from('leads').select('id, status, business_vertical, created_at'),
      supabase
        .from('email_logs')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'failed'),
    ]);

    if (leadsRes.error) {
      throw new Error(leadsRes.error.message);
    }

    const leads = leadsRes.data || [];

    const statusCounts: Record<string, number> = {};
    for (const status of LEAD_STATUSES) {
      statusCounts[status] = 0;
    }

    const verticalCounts: Record<string, number> = {};
    for (const v of BUSINESS_VERTICALS_ENUM) {
      verticalCounts[v] = 0;
    }

    // Build last 7 days buckets (UTC YYYY-MM-DD)
    const today = new Date();
    const dayBuckets = new Map<string, number>();
    const recentTrend: Array<{ date: string; label: string; count: number }> = [];

    for (let offset = 6; offset >= 0; offset -= 1) {
      const d = new Date(
        Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - offset),
      );
      const isoDate = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
      });
      dayBuckets.set(isoDate, 0);
      recentTrend.push({ date: isoDate, label, count: 0 });
    }

    for (const lead of leads) {
      statusCounts[lead.status] = (statusCounts[lead.status] || 0) + 1;
      verticalCounts[lead.business_vertical] = (verticalCounts[lead.business_vertical] || 0) + 1;

      const dayKey = String(lead.created_at).slice(0, 10);
      if (dayBuckets.has(dayKey)) {
        dayBuckets.set(dayKey, (dayBuckets.get(dayKey) || 0) + 1);
      }
    }

    for (const item of recentTrend) {
      item.count = dayBuckets.get(item.date) || 0;
    }

    const activePool = leads.length - (statusCounts.archived || 0);
    const wonCount = statusCounts.won || 0;
    const conversionRate =
      activePool > 0 ? Number(((wonCount / activePool) * 100).toFixed(1)) : 0;

    return res.status(200).json({
      totalLeads: leads.length,
      statusCounts,
      verticalCounts,
      conversionRate,
      recentTrend,
      failedEmailsCount: failedEmailRes.count || 0,
    });
  } catch (err) {
    console.error('[GET /api/admin/stats] Error:', err);
    return res.status(500).json({ error: 'Failed to load dashboard statistics.' });
  }
}
