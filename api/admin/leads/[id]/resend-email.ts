import { parseJsonBody, type ApiRequest, type ApiResponse } from '../../../../lib/http.js';
import { z } from 'zod';
import { requireAdmin, writeAuditLog } from '../../../../lib/auth/verifyAdmin.js';
import {
  sendAdminResponseSharedNotification,
  sendAndLogLeadEmails,
} from '../../../../lib/email/mailer.js';
import { isValidUuid, parseSingleParam } from '../../../../lib/leads/helpers.js';
import { getSupabaseAdmin } from '../../../../lib/supabase/admin.js';
import type { LeadRecord } from '../../../../lib/types.js';

const ResendSchema = z
  .object({
    emailType: z.enum(['client_auto_reply', 'admin_alert']),
  })
  .strict();

export default async function handler(req: ApiRequest, res: ApiResponse) {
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

  const bodyRes = parseJsonBody(req.body);
  if (!bodyRes.ok) {
    return res.status(400).json({ error: bodyRes.error });
  }

  const parsed = ResendSchema.safeParse(bodyRes.data);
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

    if (parsed.data.emailType === 'client_auto_reply' && result?.status === 'sent') {
      await sendAdminResponseSharedNotification({
        actorEmail: admin.email,
        subject: `Customer confirmation / response shared with ${lead.full_name}`,
        referenceCode: lead.reference_code,
        kind: 'client_auto_reply_resent',
        recipients: [
          {
            email: lead.email,
            name: lead.full_name,
            status: 'sent',
          },
        ],
      });
    }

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
