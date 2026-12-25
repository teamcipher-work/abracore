import { parseJsonBody, type ApiRequest, type ApiResponse } from '../../lib/http.js';
import { z } from 'zod';
import { requireAdmin, writeAuditLog } from '../../lib/auth/verifyAdmin.js';
import {
  sendAdminResponseSharedNotification,
  sendBroadcastEmails,
} from '../../lib/email/mailer.js';
import { getSupabaseAdmin } from '../../lib/supabase/admin.js';

const HOSTINGER_DAILY_LIMIT = 100;

const BroadcastSchema = z
  .object({
    subject: z.string().trim().min(3, 'Subject must be at least 3 characters.').max(180),
    body: z.string().trim().min(10, 'Message body must be at least 10 characters.').max(10000),
    recipients: z
      .array(
        z
          .object({
            email: z.string().trim().email('Invalid recipient email address.').max(160),
            name: z.string().trim().max(120).optional(),
          })
          .strict(),
      )
      .min(1, 'Select at least one recipient.')
      .max(HOSTINGER_DAILY_LIMIT, `At most ${HOSTINGER_DAILY_LIMIT} recipients allowed per broadcast.`),
  })
  .strict();

async function getDailyQuotaUsage() {
  const supabase = getSupabaseAdmin();
  const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();

  const [emailRes, auditRes] = await Promise.all([
    supabase
      .from('email_logs')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'sent')
      .gte('created_at', since24h),
    supabase
      .from('audit_logs')
      .select('id, actor_email, metadata, created_at')
      .eq('action', 'broadcast_sent')
      .gte('created_at', since24h)
      .order('created_at', { ascending: false })
      .limit(50),
  ]);

  const transactionalSent = emailRes.count ?? 0;
  let broadcastSent = 0;
  for (const row of auditRes.data || []) {
    const meta = (row.metadata || {}) as Record<string, unknown>;
    broadcastSent += Number(meta.sentCount || 0);
  }

  const sentLast24h = transactionalSent + broadcastSent;
  const remainingToday = Math.max(0, HOSTINGER_DAILY_LIMIT - sentLast24h);

  return {
    dailyLimit: HOSTINGER_DAILY_LIMIT,
    transactionalSent24h: transactionalSent,
    broadcastSent24h: broadcastSent,
    sentLast24h,
    remainingToday,
    recentBroadcasts: auditRes.data || [],
  };
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const admin = await requireAdmin(req, res);
  if (!admin) return;

  if (req.method === 'GET') {
    try {
      const quota = await getDailyQuotaUsage();
      return res.status(200).json({ ok: true, ...quota });
    } catch (err) {
      console.error('[GET /api/admin/broadcast] Error:', err);
      return res.status(500).json({ error: 'Failed to load broadcast quota and history.' });
    }
  }

  if (req.method === 'POST') {
    const bodyRes = parseJsonBody(req.body);
    if (!bodyRes.ok) {
      return res.status(400).json({ error: bodyRes.error });
    }

    const parsed = BroadcastSchema.safeParse(bodyRes.data);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid broadcast payload.',
      });
    }

    // Deduplicate recipients case-insensitively
    const uniqueMap = new Map<string, { email: string; name?: string }>();
    for (const r of parsed.data.recipients) {
      const key = r.email.toLowerCase();
      if (!uniqueMap.has(key)) {
        uniqueMap.set(key, { email: key, name: r.name });
      }
    }
    const recipients = Array.from(uniqueMap.values());

    try {
      const quota = await getDailyQuotaUsage();
      if (recipients.length > quota.remainingToday) {
        return res.status(429).json({
          error: `Hostinger 24h limit guard: only ${quota.remainingToday} of ${quota.dailyLimit} emails remaining in the last 24 hours (tried to send ${recipients.length}).`,
          remainingToday: quota.remainingToday,
          dailyLimit: quota.dailyLimit,
        });
      }

      const dispatch = await sendBroadcastEmails({
        recipients,
        subject: parsed.data.subject,
        body: parsed.data.body,
        delayMs: 600,
      });

      // Automatically move any "Not Replied" (new) leads that received this update to "Replied" (contacted)
      const sentEmails = dispatch.results
        .filter((r) => r.status === 'sent')
        .map((r) => r.email.toLowerCase());
      if (sentEmails.length > 0) {
        const supabase = getSupabaseAdmin();
        await supabase
          .from('leads')
          .update({ status: 'contacted' })
          .in('email', sentEmails)
          .eq('status', 'new');

        await sendAdminResponseSharedNotification({
          actorEmail: admin.email,
          subject: parsed.data.subject,
          bodyPreview: parsed.data.body,
          kind: 'broadcast_update',
          recipients: dispatch.results.map((r) => ({
            email: r.email,
            name: r.name,
            status: r.status,
            errorMessage: r.errorMessage,
          })),
        });
      }

      await writeAuditLog({
        req,
        actorUid: admin.firebaseUid,
        actorEmail: admin.email,
        action: 'broadcast_sent',
        entityType: 'broadcast',
        metadata: {
          subject: parsed.data.subject,
          totalRecipients: recipients.length,
          sentCount: dispatch.sentCount,
          failedCount: dispatch.failedCount,
          results: dispatch.results.map((r) => ({
            email: r.email,
            status: r.status,
            errorMessage: r.errorMessage,
          })),
        },
      });

      return res.status(200).json({
        ok: true,
        sentCount: dispatch.sentCount,
        failedCount: dispatch.failedCount,
        remainingToday: Math.max(0, quota.remainingToday - dispatch.sentCount),
        dailyLimit: quota.dailyLimit,
        results: dispatch.results,
      });
    } catch (err) {
      console.error('[POST /api/admin/broadcast] Error:', err);
      return res.status(500).json({ error: 'Failed to dispatch broadcast emails.' });
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Method not allowed.' });
}
