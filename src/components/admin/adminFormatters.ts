import type { AuditLogRecord } from '../../types/leads';

export type AdminTab = 'leads' | 'users' | 'broadcast' | 'email-logs' | 'audit-logs';

export interface BroadcastRecipient {
  email: string;
  name?: string;
}

export interface BroadcastQuotaResponse {
  dailyLimit: number;
  transactionalSent24h: number;
  broadcastSent24h: number;
  sentLast24h: number;
  remainingToday: number;
  recentBroadcasts: Array<{
    id: string;
    actor_email: string | null;
    created_at: string;
    metadata: {
      subject?: string;
      totalRecipients?: number;
      sentCount?: number;
      failedCount?: number;
    };
  }>;
}

export function formatLeadAge(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  if (!Number.isFinite(diffMs) || diffMs < 60_000) return 'Just now';
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

const ACTION_LABELS: Record<string, string> = {
  admin_login: 'Signed in to Admin Console',
  lead_status_changed: 'Updated enquiry status',
  lead_priority_changed: 'Updated enquiry priority',
  lead_note_added: 'Added an internal note',
  lead_archived: 'Archived enquiry',
  lead_deleted: 'Permanently deleted enquiry',
  leads_exported_csv: 'Exported enquiries to CSV',
  email_resent: 'Resent automated email',
  broadcast_sent: 'Sent email update broadcast',
};

export function formatAuditAction(action: string): string {
  return ACTION_LABELS[action] || action.replace(/_/g, ' ');
}

export function formatAuditSummary(log: AuditLogRecord): string {
  const meta = log.metadata || {};
  switch (log.action) {
    case 'lead_status_changed':
      if (meta.from && meta.to) {
        return `Changed status from "${String(meta.from).replace(/_/g, ' ')}" to "${String(meta.to).replace(/_/g, ' ')}"`;
      }
      return 'Updated lead status';
    case 'lead_priority_changed':
      if (meta.from && meta.to) {
        return `Changed priority from "${String(meta.from)}" to "${String(meta.to)}"`;
      }
      return 'Updated lead priority';
    case 'email_resent':
      return meta.emailType === 'client_auto_reply'
        ? 'Resent customer confirmation email'
        : 'Resent team alert email';
    case 'broadcast_sent': {
      const sent = Number(meta.sentCount ?? 0);
      const subject = meta.subject ? `"${String(meta.subject)}"` : 'update';
      return `Sent ${subject} to ${sent} recipient(s)`;
    }
    case 'leads_exported_csv':
      return meta.count ? `Downloaded ${String(meta.count)} enquiry row(s)` : 'Downloaded CSV export';
    case 'lead_note_added':
      return 'Logged team follow-up note';
    case 'admin_login':
      return 'Verified Firebase session';
    default:
      return log.entity_type ? `${log.entity_type} activity` : 'System activity';
  }
}
