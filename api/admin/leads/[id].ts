import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { requireAdmin, writeAuditLog } from '../../../lib/auth/verifyAdmin.js';
import {
  BUSINESS_VERTICALS_ENUM,
  isValidUuid,
  LEAD_PRIORITIES,
  LEAD_STATUSES,
  parseSingleParam,
} from '../../../lib/leads/helpers.js';
import { getSupabaseAdmin } from '../../../lib/supabase/admin.js';
import type { LeadRecord } from '../../../lib/types.js';

const PatchLeadSchema = z
  .object({
    status: z.enum(LEAD_STATUSES as [string, ...string[]]).optional(),
    priority: z.enum(LEAD_PRIORITIES as [string, ...string[]]).optional(),
    business_vertical: z.enum(BUSINESS_VERTICALS_ENUM as [string, ...string[]]).optional(),
  })
  .refine(
    (v) => v.status !== undefined || v.priority !== undefined || v.business_vertical !== undefined,
    'At least one field (status, priority, or business_vertical) is required.',
  );

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const id = parseSingleParam(req.query.id);
  if (!isValidUuid(id)) {
    return res.status(400).json({ error: 'Invalid lead ID format.' });
  }

  if (req.method === 'GET') {
    const admin = await requireAdmin(req, res);
    if (!admin) return;

    try {
      const supabase = getSupabaseAdmin();
      const [leadRes, notesRes, emailsRes, auditRes] = await Promise.all([
        supabase.from('leads').select('*').eq('id', id).maybeSingle<LeadRecord>(),
        supabase
          .from('lead_notes')
          .select('*')
          .eq('lead_id', id)
          .order('created_at', { ascending: false }),
        supabase
          .from('email_logs')
          .select('*')
          .eq('lead_id', id)
          .order('created_at', { ascending: false }),
        supabase
          .from('audit_logs')
          .select('*')
          .eq('entity_type', 'lead')
          .eq('entity_id', id)
          .order('created_at', { ascending: false })
          .limit(50),
      ]);

      if (leadRes.error) throw new Error(leadRes.error.message);
      if (!leadRes.data) {
        return res.status(404).json({ error: 'Lead not found.' });
      }

      return res.status(200).json({
        lead: leadRes.data,
        notes: notesRes.data || [],
        emailLogs: emailsRes.data || [],
        auditLogs: auditRes.data || [],
      });
    } catch (err) {
      console.error('[GET /api/admin/leads/[id]] Error:', err);
      return res.status(500).json({ error: 'Failed to load lead details.' });
    }
  }

  if (req.method === 'PATCH') {
    const admin = await requireAdmin(req, res, { allowedRoles: ['super_admin', 'admin'] });
    if (!admin) return;

    let body: unknown = req.body;
    if (typeof body === 'string') {
      try {
        body = JSON.parse(body);
      } catch {
        return res.status(400).json({ error: 'Invalid JSON request body.' });
      }
    }

    const parsed = PatchLeadSchema.safeParse(body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid update payload.',
      });
    }

    try {
      const supabase = getSupabaseAdmin();
      const { data: existing, error: fetchErr } = await supabase
        .from('leads')
        .select('*')
        .eq('id', id)
        .maybeSingle<LeadRecord>();

      if (fetchErr) throw new Error(fetchErr.message);
      if (!existing) {
        return res.status(404).json({ error: 'Lead not found.' });
      }

      const updates: Record<string, string> = {};
      if (parsed.data.status && parsed.data.status !== existing.status) {
        updates.status = parsed.data.status;
      }
      if (parsed.data.priority && parsed.data.priority !== existing.priority) {
        updates.priority = parsed.data.priority;
      }
      if (
        parsed.data.business_vertical &&
        parsed.data.business_vertical !== existing.business_vertical
      ) {
        updates.business_vertical = parsed.data.business_vertical;
      }

      if (Object.keys(updates).length === 0) {
        return res.status(200).json({ lead: existing });
      }

      const { data: updated, error: updateErr } = await supabase
        .from('leads')
        .update(updates)
        .eq('id', id)
        .select('*')
        .single<LeadRecord>();

      if (updateErr || !updated) {
        throw new Error(updateErr?.message || 'Update failed');
      }

      const auditTasks: Promise<void>[] = [];
      if (updates.status) {
        auditTasks.push(
          writeAuditLog({
            req,
            actorUid: admin.firebaseUid,
            actorEmail: admin.email,
            action: 'lead_status_changed',
            entityType: 'lead',
            entityId: id,
            metadata: {
              referenceCode: existing.reference_code,
              from: existing.status,
              to: updates.status,
            },
          }),
        );
      }
      if (updates.priority) {
        auditTasks.push(
          writeAuditLog({
            req,
            actorUid: admin.firebaseUid,
            actorEmail: admin.email,
            action: 'lead_priority_changed',
            entityType: 'lead',
            entityId: id,
            metadata: {
              referenceCode: existing.reference_code,
              from: existing.priority,
              to: updates.priority,
            },
          }),
        );
      }
      if (updates.business_vertical) {
        auditTasks.push(
          writeAuditLog({
            req,
            actorUid: admin.firebaseUid,
            actorEmail: admin.email,
            action: 'lead_vertical_changed',
            entityType: 'lead',
            entityId: id,
            metadata: {
              referenceCode: existing.reference_code,
              from: existing.business_vertical,
              to: updates.business_vertical,
            },
          }),
        );
      }
      await Promise.allSettled(auditTasks);

      return res.status(200).json({ lead: updated });
    } catch (err) {
      console.error('[PATCH /api/admin/leads/[id]] Error:', err);
      return res.status(500).json({ error: 'Failed to update lead.' });
    }
  }

  if (req.method === 'DELETE') {
    const admin = await requireAdmin(req, res, { allowedRoles: ['super_admin', 'admin'] });
    if (!admin) return;

    const mode = parseSingleParam(req.query.mode) === 'archive' ? 'archive' : 'permanent';

    try {
      const supabase = getSupabaseAdmin();
      const { data: existing, error: fetchErr } = await supabase
        .from('leads')
        .select('id, reference_code, email, company_name, status')
        .eq('id', id)
        .maybeSingle();

      if (fetchErr) throw new Error(fetchErr.message);
      if (!existing) {
        return res.status(404).json({ error: 'Lead not found.' });
      }

      if (mode === 'archive') {
        const { data: archived, error: archiveErr } = await supabase
          .from('leads')
          .update({ status: 'archived' })
          .eq('id', id)
          .select('*')
          .single();

        if (archiveErr) throw new Error(archiveErr.message);

        await writeAuditLog({
          req,
          actorUid: admin.firebaseUid,
          actorEmail: admin.email,
          action: 'lead_archived',
          entityType: 'lead',
          entityId: id,
          metadata: { referenceCode: existing.reference_code },
        });

        return res.status(200).json({ ok: true, mode: 'archive', lead: archived });
      }

      const { error: deleteErr } = await supabase.from('leads').delete().eq('id', id);
      if (deleteErr) throw new Error(deleteErr.message);

      await writeAuditLog({
        req,
        actorUid: admin.firebaseUid,
        actorEmail: admin.email,
        action: 'lead_deleted',
        entityType: 'lead',
        entityId: id,
        metadata: {
          referenceCode: existing.reference_code,
          email: existing.email,
          companyName: existing.company_name,
        },
      });

      return res.status(200).json({ ok: true, mode: 'permanent' });
    } catch (err) {
      console.error('[DELETE /api/admin/leads/[id]] Error:', err);
      return res.status(500).json({ error: 'Failed to delete lead.' });
    }
  }

  res.setHeader('Allow', 'GET, PATCH, DELETE');
  return res.status(405).json({ error: 'Method not allowed.' });
}
