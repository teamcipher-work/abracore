import { z } from 'zod';
import { parseJsonBody, type ApiRequest, type ApiResponse } from '../../lib/http.js';
import { requireAdmin, writeAuditLog } from '../../lib/auth/verifyAdmin.js';
import { isValidUuid, parseSingleParam } from '../../lib/leads/helpers.js';
import { getSupabaseAdmin } from '../../lib/supabase/admin.js';

const DeleteLogsSchema = z
  .object({
    ids: z.array(z.string().uuid()).min(1).max(100),
  })
  .strict();

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method === 'DELETE') {
    const admin = await requireAdmin(req, res, { allowedRoles: ['super_admin', 'admin'] });
    if (!admin) return;

    const singleId = parseSingleParam(req.query.id);
    let idsToDelete: string[] = [];

    if (singleId) {
      if (!isValidUuid(singleId)) {
        return res.status(400).json({ error: 'Invalid email log ID format.' });
      }
      idsToDelete = [singleId];
    } else {
      const bodyRes = parseJsonBody(req.body);
      if (!bodyRes.ok) {
        return res.status(400).json({ error: bodyRes.error });
      }
      const parsed = DeleteLogsSchema.safeParse(bodyRes.data);
      if (!parsed.success) {
        return res.status(400).json({ error: 'Provide a valid list of email log IDs to delete.' });
      }
      idsToDelete = Array.from(new Set(parsed.data.ids));
    }

    try {
      const supabase = getSupabaseAdmin();
      const { error, count } = await supabase
        .from('email_logs')
        .delete({ count: 'exact' })
        .in('id', idsToDelete);

      if (error) throw new Error(error.message);

      await writeAuditLog({
        req,
        actorUid: admin.firebaseUid,
        actorEmail: admin.email,
        action: 'email_logs_deleted',
        entityType: 'email_log',
        entityId: idsToDelete.length === 1 ? idsToDelete[0] : undefined,
        metadata: {
          ids: idsToDelete,
          deletedCount: count ?? idsToDelete.length,
        },
      });

      return res.status(200).json({ ok: true, deletedCount: count ?? idsToDelete.length });
    } catch (err) {
      console.error('[DELETE /api/admin/email-logs] Error:', err);
      return res.status(500).json({ error: 'Failed to delete email log(s).' });
    }
  }

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET, DELETE');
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
