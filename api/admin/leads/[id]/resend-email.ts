import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { requireAdmin, writeAuditLog } from '../../../../lib/auth/verifyAdmin.js';
import { sendAndLogLeadEmails } from '../../../../lib/email/mailer.js';
import { isValidUuid, parseSingleParam } from '../../../../lib/leads/helpers.js';
import { getSupabaseAdmin } from '../../../../lib/supabase/admin.js';
import type { LeadRecord } from '../../../../lib/types.js';

const ResendSchema = z.object({
  emailType: z.enum(['client_auto_reply', 'admin_alert']),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const admin = await requireAdmin(req, res, { allowedRoles: ['super_admin', 'admin'] });
  if (!admin) return;

  const id = parseSingleParam(req.query.id);
  if (!isValidUuid(id)) {
    return res.status(400).json({ error: 'Invalid lead ID format.' });
  }

  let body: unknown = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Invalid JSON request body.' });
    }
  }

  const parsed = ResendSchema.safeParse(body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Specify emailType: client_auto_reply or admin_alert.' });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data: lead, error: fetchErr } = await supabase
      .from('leads')
      .select('*')
      .eq('id', id)
      .maybeSingle<LeadRecord>();

    if (fetchErr) throw new Error(fetchErr.message);
    if (!lead) {
      return res.status(404).json({ error: 'Lead not found.' });
    }

    const [result] = await sendAndLogLeadEmails(lead, [parsed.data.emailType]);

    await writeAuditLog({
      req,
      actorUid: admin.firebaseUid,
      actorEmail: admin.email,
      action: 'email_resent',
      entityType: 'lead',
      entityId: id,
      metadata: {
        referenceCode: lead.reference_code,
        emailType: parsed.data.emailType,
        status: result?.status || 'failed',
        errorMessage: result?.errorMessage || null,
      },
    });

    return res.status(200).json({ result });
  } catch (err) {
    console.error('[POST /api/admin/leads/[id]/resend-email] Error:', err);
    return res.status(500).json({ error: 'Failed to resend email.' });
  }
}
