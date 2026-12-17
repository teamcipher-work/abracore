import type { ApiRequest, ApiResponse } from '../../lib/http.js';
import { getAdminAuth } from '../../lib/firebase/admin.js';
import { getSupabaseAdmin } from '../../lib/supabase/admin.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  const authHeader = req.headers.authorization;
  const bearerToken =
    typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : null;

  if (!bearerToken) {
    return res.status(401).json({ ok: false, error: 'Sign in required to view your enquiries.' });
  }

  let adminAuth;
  try {
    adminAuth = getAdminAuth();
  } catch (err) {
    console.error('[api/leads/mine] Firebase Admin init error:', err);
    return res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Server authentication is not configured.',
    });
  }

  let decoded;
  try {
    decoded = await adminAuth.verifyIdToken(bearerToken, true);
  } catch {
    return res.status(401).json({ ok: false, error: 'Invalid or expired session. Please sign in again.' });
  }

  const email = decoded?.email?.trim().toLowerCase();
  if (!email) {
    return res.status(401).json({ ok: false, error: 'Verified account has no email address.' });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data: leads, error } = await supabase
      .from('leads')
      .select(
        'id, reference_code, full_name, company_name, email, business_vertical, subject, message, status, priority, created_at, updated_at',
      )
      .ilike('email', email)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      throw new Error(`Supabase query failed: ${error.message}`);
    }

    const leadIds = (leads || []).map((l) => l.id);
    let logsByLead: Record<string, Array<{ id: string; type: string; status: string; createdAt: string }>> = {};

    if (leadIds.length > 0) {
      const { data: emailLogs } = await supabase
        .from('email_logs')
        .select('id, lead_id, email_type, status, created_at')
        .in('lead_id', leadIds)
        .order('created_at', { ascending: false });

      for (const log of emailLogs || []) {
        if (!log.lead_id) continue;
        if (!logsByLead[log.lead_id]) logsByLead[log.lead_id] = [];
        logsByLead[log.lead_id].push({
          id: log.id,
          type: log.email_type,
          status: log.status,
          createdAt: log.created_at,
        });
      }
    }

    return res.status(200).json({
      ok: true,
      email,
      leads: (leads || []).map((lead) => ({
        id: lead.id,
        referenceCode: lead.reference_code,
        fullName: lead.full_name,
        companyName: lead.company_name,
        businessVertical: lead.business_vertical,
        subject: lead.subject,
        message: lead.message,
        status: lead.status,
        priority: lead.priority,
        createdAt: lead.created_at,
        updatedAt: lead.updated_at,
        communications: logsByLead[lead.id] || [],
      })),
    });
  } catch (err) {
    console.error('[api/leads/mine] Error:', err);
    return res.status(500).json({ ok: false, error: 'Unable to load your enquiries right now.' });
  }
}
