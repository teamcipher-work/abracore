import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAdmin, writeAuditLog } from '../../../lib/auth/verifyAdmin.js';
import { applyLeadFilters, parseSingleParam } from '../../../lib/leads/helpers.js';
import { sanitizeCsvCell } from '../../../lib/security/spam.js';
import { getSupabaseAdmin } from '../../../lib/supabase/admin.js';
import type { LeadRecord } from '../../../lib/types.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const admin = await requireAdmin(req, res);
  if (!admin) return;

  try {
    const filters = {
      search: parseSingleParam(req.query.search),
      status: parseSingleParam(req.query.status),
      vertical: parseSingleParam(req.query.vertical),
      priority: parseSingleParam(req.query.priority),
      dateFrom: parseSingleParam(req.query.dateFrom),
      dateTo: parseSingleParam(req.query.dateTo),
    };

    const supabase = getSupabaseAdmin();
    let query = supabase.from('leads').select('*');
    query = applyLeadFilters(query, filters);
    query = query.order('created_at', { ascending: false }).limit(5000);

    const { data, error } = await query;
    if (error) {
      throw new Error(error.message);
    }

    const leads = (data || []) as LeadRecord[];

    const headers = [
      'Reference Code',
      'Full Name',
      'Corporate Email',
      'Phone',
      'Company / PSU',
      'Business Vertical',
      'Industry',
      'Subject',
      'Status',
      'Priority',
      'Source Page',
      'Message',
      'Created At (UTC)',
      'Updated At (UTC)',
    ];

    const rows = leads.map((lead) =>
      [
        lead.reference_code,
        lead.full_name,
        lead.email,
        lead.phone || '',
        lead.company_name || '',
        lead.business_vertical,
        lead.industry || '',
        lead.subject || '',
        lead.status,
        lead.priority,
        lead.source_page,
        lead.message,
        lead.created_at,
        lead.updated_at,
      ]
        .map(sanitizeCsvCell)
        .join(','),
    );

    const csv = [headers.map(sanitizeCsvCell).join(','), ...rows].join('\r\n');
    const dateStamp = new Date().toISOString().slice(0, 10);

    await writeAuditLog({
      req,
      actorUid: admin.firebaseUid,
      actorEmail: admin.email,
      action: 'leads_exported_csv',
      entityType: 'lead',
      metadata: {
        rowCount: leads.length,
        filters,
      },
    });

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="abracore-leads-${dateStamp}.csv"`);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send(`\uFEFF${csv}`);
  } catch (err) {
    console.error('[GET /api/admin/leads/export] Error:', err);
    return res.status(500).json({ error: 'Failed to export leads CSV.' });
  }
}
