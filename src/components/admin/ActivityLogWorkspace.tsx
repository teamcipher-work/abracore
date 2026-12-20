import { Loader2 } from 'lucide-react';
import type { AuditLogRecord } from '../../types/leads';
import { formatAuditAction, formatAuditSummary } from './adminFormatters';

interface ActivityLogWorkspaceProps {
  logs: AuditLogRecord[];
  actionFilter: string;
  page: number;
  totalPages: number;
  loading: boolean;
  onActionFilterChange: (action: string) => void;
  onPageChange: (page: number) => void;
}

export function ActivityLogWorkspace({
  logs,
  actionFilter,
  page,
  totalPages,
  loading,
  onActionFilterChange,
  onPageChange,
}: ActivityLogWorkspaceProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[#E5E2DC] bg-white p-4">
        <div>
          <h2 className="font-display text-base font-semibold text-[#0F233C]">
            Team Activity Log
          </h2>
          <p className="mt-0.5 text-xs text-[#3A3F4B]">
            Clear history of team logins, enquiry updates, notes, and exports.
          </p>
        </div>

        <select
          aria-label="Filter activity type"
          value={actionFilter}
          onChange={(e) => onActionFilterChange(e.target.value)}
          className="min-h-[44px] rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-3 py-2 text-base font-semibold text-[#0F233C] sm:text-xs"
        >
          <option value="">All Activity</option>
          <option value="admin_login">Admin Sign Ins</option>
          <option value="lead_status_changed">Status Updates</option>
          <option value="lead_priority_changed">Priority Updates</option>
          <option value="lead_note_added">Notes Added</option>
          <option value="email_resent">Emails Resent</option>
          <option value="broadcast_sent">Updates Sent</option>
          <option value="leads_exported_csv">CSV Exports</option>
          <option value="lead_archived">Archived Leads</option>
          <option value="lead_deleted">Deleted Leads</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-sm border border-[#E5E2DC] bg-white">
        {loading ? (
          <div className="px-4 py-12 text-center text-xs text-[#3A3F4B]">
            <Loader2 className="mr-2 inline-block h-4 w-4 animate-spin text-[#C89D3C]" />
            Loading activity log...
          </div>
        ) : logs.length === 0 ? (
          <div className="px-4 py-12 text-center text-xs text-[#3A3F4B]">
            No activity recorded yet.
          </div>
        ) : (
          <ul className="divide-y divide-[#E5E2DC]">
            {logs.map((log) => (
              <li
                key={log.id}
                className="flex flex-col justify-between gap-2 px-4 py-3.5 text-xs transition-colors hover:bg-[#FAF8F5] sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="font-semibold text-[#0F233C]">
                    {formatAuditAction(log.action)}
                  </div>
                  <div className="text-[#3A3F4B]">
                    <span className="font-medium text-[#181A1F]">
                      {log.actor_email || 'System'}
                    </span>{' '}
                    &middot; {formatAuditSummary(log)}
                  </div>
                </div>
                <div className="shrink-0 text-[11px] text-[#3A3F4B]">
                  {new Date(log.created_at).toLocaleString()}
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E2DC] bg-[#FAF8F5] px-4 py-3 text-xs text-[#3A3F4B]">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange(Math.max(1, page - 1))}
              className="min-h-[40px] cursor-pointer rounded-sm border border-[#E5E2DC] bg-white px-4 py-2 font-semibold text-[#0F233C] disabled:opacity-50"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => onPageChange(Math.min(totalPages, page + 1))}
              className="min-h-[40px] cursor-pointer rounded-sm border border-[#E5E2DC] bg-white px-4 py-2 font-semibold text-[#0F233C] disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
