import { z } from 'zod';
import type { ApiRequest, ApiResponse } from '../../lib/http.js';
import { getSupabaseAdmin } from '../../lib/supabase/admin.js';

const TrackLeadSchema = z.object({
  email: z.string().trim().email('Please enter a valid corporate email address.'),
  referenceCode: z
    .string()
    .trim()
    .min(4, 'Please enter your enquiry reference code (e.g. ABR-XXXXXX).')
    .max(40),
});

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  const parsed = TrackLeadSchema.safeParse(req.body ?? {});
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return res.status(400).json({ ok: false, error: firstIssue?.message || 'Invalid tracking request.' });
  }

  const email = parsed.data.email.toLowerCase();
  const referenceCode = parsed.data.referenceCode.toUpperCase();

  try {
    const supabase = getSupabaseAdmin();
    const { data: lead, error } = await supabase
      .from('leads')
      .select(
        'id, reference_code, full_name, company_name, email, business_vertical, subject, message, status, priority, created_at, updated_at',
      )
      .eq('reference_code', referenceCode)
      .ilike('email', email)
      .maybeSingle();

    if (error) {
      throw new Error(`Lead tracking lookup failed: ${error.message}`);
    }

    if (!lead) {
      return res.status(404).json({
        ok: false,
        error: 'No enquiry found matching that email address and reference code.',
      });
    }

    const { data: emailLogs } = await supabase
      .from('email_logs')
      .select('id, email_type, status, created_at')
      .eq('lead_id', lead.id)
      .order('created_at', { ascending: false })
      .limit(10);

    return res.status(200).json({
      ok: true,
      lead: {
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
      },
      communications: (emailLogs || []).map((log) => ({
        id: log.id,
        type: log.email_type,
        status: log.status,
        createdAt: log.created_at,
      })),
    });
  } catch (err) {
    console.error('[api/leads/track] Error:', err);
    return res.status(500).json({ ok: false, error: 'Unable to look up enquiry status right now.' });
  }
}
