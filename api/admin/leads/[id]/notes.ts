import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { requireAdmin, writeAuditLog } from '../../../../lib/auth/verifyAdmin.js';
import { isValidUuid, parseSingleParam } from '../../../../lib/leads/helpers.js';
import { getSupabaseAdmin } from '../../../../lib/supabase/admin.js';

const CreateNoteSchema = z.object({
  note: z
    .string()
    .trim()
    .min(1, 'Note cannot be empty.')
    .max(2000, 'Note must be under 2000 characters.'),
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

  const parsed = CreateNoteSchema.safeParse(body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid note payload.',
    });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data: leadExists } = await supabase
      .from('leads')
      .select('id, reference_code')
      .eq('id', id)
      .maybeSingle();

    if (!leadExists) {
      return res.status(404).json({ error: 'Lead not found.' });
    }

    const { data: noteRecord, error: insertErr } = await supabase
      .from('lead_notes')
      .insert({
        lead_id: id,
        author_uid: admin.firebaseUid,
        author_email: admin.email,
        note: parsed.data.note,
      })
      .select('*')
      .single();

    if (insertErr || !noteRecord) {
      throw new Error(insertErr?.message || 'Failed to save note.');
    }

    await writeAuditLog({
      req,
      actorUid: admin.firebaseUid,
      actorEmail: admin.email,
      action: 'lead_note_added',
      entityType: 'lead',
      entityId: id,
      metadata: {
        referenceCode: leadExists.reference_code,
        noteId: noteRecord.id,
      },
    });

    return res.status(201).json({ note: noteRecord });
  } catch (err) {
    console.error('[POST /api/admin/leads/[id]/notes] Error:', err);
    return res.status(500).json({ error: 'Failed to add internal note.' });
  }
}
