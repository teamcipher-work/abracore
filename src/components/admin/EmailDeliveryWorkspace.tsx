import { useEffect, useState } from 'react';
import { Loader2, RefreshCw, Trash2 } from 'lucide-react';
import type { EmailLogRecord, EmailType } from '../../types/leads';

interface EmailDeliveryWorkspaceProps {
  logs: EmailLogRecord[];
  statusFilter: string;
  page: number;
  totalPages: number;
  loading: boolean;
  canEdit: boolean;
  retryingLogId: string | null;
  onStatusFilterChange: (status: string) => void;
  onPageChange: (page: number) => void;
  onOpenLead: (leadId: string) => void;
  onRetryEmail: (logId: string, leadId: string, emailType: EmailType) => void;
  onDeleteEmailLogs: (ids: string[]) => Promise<void>;
}

export function EmailDeliveryWorkspace({
  logs,
  statusFilter,
  page,
  totalPages,
  loading,
  canEdit,
  retryingLogId,
  onStatusFilterChange,
  onPageChange,
  onOpenLead,
  onRetryEmail,
  onDeleteEmailLogs,
}: EmailDeliveryWorkspaceProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const visibleSet = new Set(logs.map((l) => l.id));
    setSelectedIds((prev) => prev.filter((id) => visibleSet.has(id)));
  }, [logs]);

  const allSelected = logs.length > 0 && selectedIds.length === logs.length;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(logs.map((l) => l.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleDelete = async (ids: string[]) => {
    if (!canEdit || ids.length === 0) return;
    const confirmed = window.confirm(
      `Delete ${ids.length} ${ids.length === 1 ? 'email delivery log' : 'email delivery logs'} permanently?`,
    );
    if (!confirmed) return;

    setDeletingIds(new Set(ids));
    try {
      await onDeleteEmailLogs(ids);
      const idSet = new Set(ids);
      setSelectedIds((prev) => prev.filter((id) => !idSet.has(id)));
    } finally {
      setDeletingIds(new Set());
    }
  };

  const formatEmailType = (type: EmailType) =>
    type === 'client_auto_reply' ? 'Customer Confirmation' : 'Team Lead Alert';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[#E5E2DC] bg-white p-4">
        <div>
          <h2 className="font-display text-base font-semibold text-[#0F233C]">
            Email Delivery Status
          </h2>
          <p className="mt-0.5 text-xs text-[#3A3F4B]">
            Track automated customer confirmations and team alerts sent via noreply.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canEdit && selectedIds.length > 0 && (
            <button
              type="button"
              disabled={deletingIds.size > 0}
              onClick={() => handleDelete(selectedIds)}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-sm border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-900 transition-colors hover:bg-rose-100 disabled:opacity-50"
            >
              {deletingIds.size > 0 ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Trash2 className="h-3.5 w-3.5" />
              )}
              <span>Delete Selected ({selectedIds.length})</span>
            </button>
          )}

          <select
            aria-label="Filter email status"
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
            className="min-h-[44px] rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-3 py-2 text-base font-semibold text-[#0F233C] sm:text-xs"
          >
            <option value="">All Statuses</option>
            <option value="sent">Sent</option>
            <option value="failed">Failed</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-sm border border-[#E5E2DC] bg-white">
        {/* Mobile Cards */}
        <div className="divide-y divide-[#E5E2DC] md:hidden">
          {loading ? (
            <div className="px-4 py-10 text-center text-xs text-[#3A3F4B]">
              <Loader2 className="mr-2 inline-block h-4 w-4 animate-spin text-[#C89D3C]" />
              Loading email logs...
            </div>
          ) : logs.length === 0 ? (
            <div className="px-4 py-10 text-center text-xs text-[#3A3F4B]">
              No email logs found.
            </div>
          ) : (
            logs.map((log) => (
              <div key={log.id} className="space-y-2 p-4 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {canEdit && (
                      <input
                        type="checkbox"
                        aria-label={`Select email log for ${log.recipient_email}`}
                        checked={selectedIds.includes(log.id)}
                        onChange={() => toggleSelectOne(log.id)}
                        className="h-4 w-4 cursor-pointer rounded-sm border-[#E5E2DC] accent-[#0F233C]"
                      />
                    )}
                    {log.lead_id ? (
                      <button
                        type="button"
                        onClick={() => onOpenLead(log.lead_id!)}
                        className="min-h-[36px] cursor-pointer font-mono font-semibold text-[#0F233C] underline decoration-[#C89D3C]"
                      >
                        {log.leads?.reference_code || 'Open Lead'}
                      </button>
                    ) : (
                      <span className="text-[#3A3F4B]">Deleted Lead</span>
                    )}
                  </div>
                  <span
                    className={`inline-block rounded-sm border px-2 py-0.5 text-[11px] font-semibold uppercase ${
                      log.status === 'sent'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                        : 'border-rose-200 bg-rose-50 text-rose-900'
                    }`}
                  >
                    {log.status}
                  </span>
                </div>
                {log.leads?.company_name && (
                  <div className="font-semibold text-[#0F233C]">{log.leads.company_name}</div>
                )}
                <div className="font-semibold text-[#181A1F]">{formatEmailType(log.email_type)}</div>
                <div className="truncate text-[#3A3F4B]">{log.recipient_email}</div>
                <div className="text-[11px] text-[#3A3F4B]">
                  {new Date(log.created_at).toLocaleString()}
                </div>
                {log.error_message && (
                  <div className="text-[11px] font-medium text-rose-800">{log.error_message}</div>
                )}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {log.status === 'failed' && log.lead_id && canEdit && (
                    <button
                      type="button"
                      disabled={retryingLogId === log.id}
                      onClick={() => onRetryEmail(log.id, log.lead_id!, log.email_type)}
                      className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-sm border border-[#C89D3C] bg-[#FAF8F5] px-3 py-1.5 text-xs font-semibold text-[#0F233C] hover:bg-[#C89D3C]/20 disabled:opacity-50"
                    >
                      {retryingLogId === log.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <RefreshCw className="h-3.5 w-3.5 text-[#C89D3C]" />
                      )}
                      <span>Retry Now</span>
                    </button>
                  )}
                  {canEdit && (
                    <button
                      type="button"
                      disabled={deletingIds.has(log.id)}
                      onClick={() => handleDelete([log.id])}
                      className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-sm border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-900 hover:bg-rose-100 disabled:opacity-50"
                    >
                      {deletingIds.has(log.id) ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E2DC] bg-[#FAF8F5] text-[11px] uppercase tracking-wider text-[#3A3F4B]">
                {canEdit && (
                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      aria-label="Select all email logs"
                      checked={allSelected}
                      onChange={toggleSelectAll}
                      className="h-4 w-4 cursor-pointer rounded-sm border-[#E5E2DC] accent-[#0F233C]"
                    />
                  </th>
                )}
                <th className="px-4 py-3 font-semibold">Time</th>
                <th className="px-4 py-3 font-semibold">Enquiry</th>
                <th className="px-4 py-3 font-semibold">Company Name</th>
                <th className="px-4 py-3 font-semibold">Email Type</th>
                <th className="px-4 py-3 font-semibold">Recipient</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E2DC]">
              {loading ? (
                <tr>
                  <td colSpan={canEdit ? 8 : 7} className="px-4 py-10 text-center text-[#3A3F4B]">
                    <Loader2 className="mr-2 inline-block h-4 w-4 animate-spin text-[#C89D3C]" />
                    Loading email logs...
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={canEdit ? 8 : 7} className="px-4 py-10 text-center text-[#3A3F4B]">
                    No email logs found.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#FAF8F5]">
                    {canEdit && (
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          aria-label={`Select email log for ${log.recipient_email}`}
                          checked={selectedIds.includes(log.id)}
                          onChange={() => toggleSelectOne(log.id)}
                          className="h-4 w-4 cursor-pointer rounded-sm border-[#E5E2DC] accent-[#0F233C]"
                        />
                      </td>
                    )}
                    <td className="whitespace-nowrap px-4 py-3 text-[#3A3F4B]">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {log.lead_id ? (
                        <button
                          type="button"
                          onClick={() => onOpenLead(log.lead_id!)}
                          className="cursor-pointer font-mono font-semibold text-[#0F233C] underline decoration-[#C89D3C]"
                        >
                          {log.leads?.reference_code || 'Open Lead'}
                        </button>
                      ) : (
                        'Deleted Lead'
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium text-[#181A1F]">
                      {log.leads?.company_name || '—'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-medium text-[#0F233C]">
                      {formatEmailType(log.email_type)}
                    </td>
                    <td className="px-4 py-3 text-[#181A1F]">{log.recipient_email}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-sm border px-2 py-0.5 text-[11px] font-semibold uppercase ${
                          log.status === 'sent'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                            : 'border-rose-200 bg-rose-50 text-rose-900'
                        }`}
                      >
                        {log.status}
                      </span>
                      {log.error_message && (
                        <div className="mt-1 text-[11px] text-rose-800">{log.error_message}</div>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        {log.status === 'failed' && log.lead_id && canEdit && (
                          <button
                            type="button"
                            disabled={retryingLogId === log.id}
                            onClick={() => onRetryEmail(log.id, log.lead_id!, log.email_type)}
                            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-sm border border-[#C89D3C] bg-[#FAF8F5] px-2.5 py-1 text-[11px] font-semibold text-[#0F233C] transition-colors hover:bg-[#C89D3C]/20 disabled:opacity-50"
                          >
                            {retryingLogId === log.id ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <RefreshCw className="h-3 w-3 text-[#C89D3C]" />
                            )}
                            <span>Retry</span>
                          </button>
                        )}
                        {canEdit ? (
                          <button
                            type="button"
                            disabled={deletingIds.has(log.id)}
                            onClick={() => handleDelete([log.id])}
                            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-sm border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-900 transition-colors hover:bg-rose-100 disabled:opacity-50"
                          >
                            {deletingIds.has(log.id) ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Trash2 className="h-3 w-3" />
                            )}
                            <span>Delete</span>
                          </button>
                        ) : (
                          <span className="text-[11px] text-[#3A3F4B]/60">—</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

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
