import { useEffect, useRef, useState } from 'react';
import {
  Archive,
  Building2,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MessageSquarePlus,
  Phone,
  RefreshCw,
  Trash2,
  X,
  AlertTriangle,
} from 'lucide-react';
import { adminFetch } from '../../lib/adminApi';
import { formatAuditAction, formatAuditSummary } from './adminFormatters';
import {
  BUSINESS_VERTICAL_OPTIONS,
  LEAD_PRIORITY_META,
  LEAD_STATUS_META,
  SIMPLE_LEAD_STATUSES,
  type AuditLogRecord,
  type BusinessVertical,
  type EmailLogRecord,
  type EmailType,
  type LeadNoteRecord,
  type LeadPriority,
  type LeadRecord,
  type LeadStatus,
} from '../../types/leads';

interface LeadDetailDrawerProps {
  leadId: string | null;
  canEdit: boolean;
  onClose: () => void;
  onLeadUpdated: (updated: LeadRecord) => void;
  onLeadDeleted: (deletedId: string, mode: 'archive' | 'permanent') => void;
  onToast: (type: 'success' | 'error', message: string) => void;
}

interface LeadDetailResponse {
  lead: LeadRecord;
  notes: LeadNoteRecord[];
  emailLogs: EmailLogRecord[];
  auditLogs: AuditLogRecord[];
}

export function LeadDetailDrawer({
  leadId,
  canEdit,
  onClose,
  onLeadUpdated,
  onLeadDeleted,
  onToast,
}: LeadDetailDrawerProps) {
  const [loading, setLoading] = useState(false);
  const [detail, setDetail] = useState<LeadDetailResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [noteInput, setNoteInput] = useState('');
  const [addingNote, setAddingNote] = useState(false);
  const [resendingType, setResendingType] = useState<EmailType | null>(null);
  const [drawerTab, setDrawerTab] = useState<'notes' | 'activity'>('notes');
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const drawerPanelRef = useRef<HTMLDivElement>(null);
  const deleteModalRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!leadId) {
      setDetail(null);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    adminFetch<LeadDetailResponse>(`/api/admin/leads/${leadId}`)
      .then((res) => {
        if (active) setDetail(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load lead details.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [leadId]);

  useEffect(() => {
    if (!leadId) return;
    openerRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      const container = confirmDeleteOpen ? deleteModalRef.current : drawerPanelRef.current;
      const firstFocusable = container?.querySelector<HTMLElement>(
        'button:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href]',
      );
      firstFocusable?.focus();
    }, 20);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (confirmDeleteOpen) setConfirmDeleteOpen(false);
        else onClose();
        return;
      }
      if (e.key === 'Tab') {
        const container = confirmDeleteOpen ? deleteModalRef.current : drawerPanelRef.current;
        if (!container) return;
        const focusables = Array.from(
          container.querySelectorAll<HTMLElement>(
            'button:not(:disabled), select:not(:disabled), input:not(:disabled), textarea:not(:disabled), a[href]',
          ),
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      openerRef.current?.focus();
    };
  }, [leadId, confirmDeleteOpen, onClose]);

  if (!leadId) return null;

  const handlePatch = async (patch: {
    status?: LeadStatus;
    priority?: LeadPriority;
    business_vertical?: BusinessVertical;
  }) => {
    if (!detail || !canEdit) return;
    const previous = detail.lead;
    const optimistic = { ...previous, ...patch };
    setDetail({ ...detail, lead: optimistic });
    onLeadUpdated(optimistic);

    try {
      const res = await adminFetch<{ lead: LeadRecord }>(`/api/admin/leads/${previous.id}`, {
        method: 'PATCH',
        body: JSON.stringify(patch),
      });
      setDetail((prev) => (prev ? { ...prev, lead: res.lead } : prev));
      onLeadUpdated(res.lead);
      onToast('success', 'Lead updated successfully.');
    } catch (err) {
      setDetail((prev) => (prev ? { ...prev, lead: previous } : prev));
      onLeadUpdated(previous);
      onToast('error', err instanceof Error ? err.message : 'Failed to update lead.');
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detail || !canEdit || !noteInput.trim() || addingNote) return;

    setAddingNote(true);
    try {
      const res = await adminFetch<{ note: LeadNoteRecord }>(
        `/api/admin/leads/${detail.lead.id}/notes`,
        {
          method: 'POST',
          body: JSON.stringify({ note: noteInput.trim() }),
        },
      );
      setDetail((prev) =>
        prev ? { ...prev, notes: [res.note, ...prev.notes] } : prev,
      );
      setNoteInput('');
      onToast('success', 'Internal note added.');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to save note.');
    } finally {
      setAddingNote(false);
    }
  };

  const handleResendEmail = async (emailType: EmailType) => {
    if (!detail || !canEdit || resendingType) return;
    setResendingType(emailType);
    try {
      const res = await adminFetch<{
        result: { emailType: EmailType; status: 'sent' | 'failed'; errorMessage: string | null };
      }>(`/api/admin/leads/${detail.lead.id}/resend-email`, {
        method: 'POST',
        body: JSON.stringify({ emailType }),
      });

      // Refresh full detail to pull newly created email_log & audit_log rows
      const refreshed = await adminFetch<LeadDetailResponse>(`/api/admin/leads/${detail.lead.id}`);
      setDetail(refreshed);

      if (res.result?.status === 'sent') {
        onToast(
          'success',
          `${emailType === 'client_auto_reply' ? 'Client auto-reply' : 'Admin alert'} sent.`,
        );
      } else {
        onToast('error', res.result?.errorMessage || 'Email delivery failed; logged in Email Logs.');
      }
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to resend email.');
    } finally {
      setResendingType(null);
    }
  };

  const handleDeleteOrArchive = async (mode: 'archive' | 'permanent') => {
    if (!detail || !canEdit || deleting) return;
    setDeleting(true);
    try {
      await adminFetch(`/api/admin/leads/${detail.lead.id}?mode=${mode}`, {
        method: 'DELETE',
      });
      setConfirmDeleteOpen(false);
      onLeadDeleted(detail.lead.id, mode);
      onToast(
        'success',
        mode === 'archive' ? 'Lead moved to archived.' : 'Lead permanently deleted.',
      );
      onClose();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Operation failed.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex justify-end bg-[#0F233C]/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Lead detail drawer"
      onClick={onClose}
    >
      <div
        ref={drawerPanelRef}
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-2xl flex-col border-l border-[#E5E2DC] bg-[#FAF8F5] text-[#181A1F] shadow-2xl"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#E5E2DC] bg-[#0F233C] px-4 py-4 text-[#FAF8F5] sm:px-6">
          <div className="min-w-0 pr-3">
            <span className="font-mono text-xs font-semibold text-[#C89D3C]">
              {detail?.lead.reference_code || 'LOADING LEAD'}
            </span>
            <h2 className="mt-0.5 truncate font-display text-lg font-semibold">
              {detail?.lead.full_name || 'Enquiry Details'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-white/20 bg-[#173152] text-[#FAF8F5] transition-colors hover:border-[#C89D3C]"
            aria-label="Close lead details"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-6">
          {loading && (
            <div className="flex items-center justify-center py-20 text-sm text-[#3A3F4B]">
              <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#C89D3C]" />
              Loading lead profile...
            </div>
          )}

          {error && (
            <div className="rounded-sm border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
              {error}
            </div>
          )}

          {!loading && !error && detail && (
            <div className="space-y-6">
              {/* Quick Contact & Metadata Card */}
              <div className="rounded-sm border border-[#E5E2DC] bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E2DC] pb-4">
                  <div>
                    <div className="flex items-center gap-2 text-sm font-semibold text-[#0F233C]">
                      <Building2 className="h-4 w-4 text-[#C89D3C]" />
                      <span>{detail.lead.company_name || 'Individual / Unspecified PSU'}</span>
                    </div>
                    <div className="mt-1 text-xs text-[#3A3F4B]">
                      Source: <code className="font-mono">{detail.lead.source_page}</code> &middot;{' '}
                      Submitted {new Date(detail.lead.created_at).toLocaleString()}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={`mailto:${detail.lead.email}`}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-3.5 py-2 text-xs font-semibold text-[#0F233C] transition-colors hover:border-[#C89D3C]"
                    >
                      <Mail className="h-3.5 w-3.5 text-[#C89D3C]" />
                      <span>Email</span>
                    </a>
                    {detail.lead.phone && (
                      <a
                        href={`tel:${detail.lead.phone}`}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-3.5 py-2 text-xs font-semibold text-[#0F233C] transition-colors hover:border-[#C89D3C]"
                      >
                        <Phone className="h-3.5 w-3.5 text-[#C89D3C]" />
                        <span>Call</span>
                      </a>
                    )}
                  </div>
                </div>

                <dl className="mt-4 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                  <div>
                    <dt className="font-semibold text-[#3A3F4B]">Corporate Email</dt>
                    <dd className="mt-0.5 text-[#181A1F]">{detail.lead.email}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#3A3F4B]">Phone</dt>
                    <dd className="mt-0.5 text-[#181A1F]">{detail.lead.phone || 'Not provided'}</dd>
                  </div>
                </dl>

                {/* Status, Priority, Vertical Controls */}
                <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[#E5E2DC] pt-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="drawer-status"
                      className="block text-[11px] font-semibold uppercase tracking-wider text-[#3A3F4B]"
                    >
                      Status
                    </label>
                    <select
                      id="drawer-status"
                      disabled={!canEdit}
                      value={detail.lead.status}
                      onChange={(e) => handlePatch({ status: e.target.value as LeadStatus })}
                      className="mt-1 min-h-[44px] w-full rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-2.5 py-2 text-base font-semibold text-[#0F233C] focus:border-[#0F233C] focus:outline-none disabled:opacity-60 sm:text-xs"
                    >
                      {SIMPLE_LEAD_STATUSES.map((key) => (
                        <option key={key} value={key}>
                          {LEAD_STATUS_META[key].label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="drawer-priority"
                      className="block text-[11px] font-semibold uppercase tracking-wider text-[#3A3F4B]"
                    >
                      Priority
                    </label>
                    <select
                      id="drawer-priority"
                      disabled={!canEdit}
                      value={detail.lead.priority}
                      onChange={(e) => handlePatch({ priority: e.target.value as LeadPriority })}
                      className="mt-1 min-h-[44px] w-full rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-2.5 py-2 text-base font-semibold text-[#0F233C] focus:border-[#0F233C] focus:outline-none disabled:opacity-60 sm:text-xs"
                    >
                      {Object.entries(LEAD_PRIORITY_META).map(([key, meta]) => (
                        <option key={key} value={key}>
                          {meta.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="drawer-vertical"
                      className="block text-[11px] font-semibold uppercase tracking-wider text-[#3A3F4B]"
                    >
                      Vertical
                    </label>
                    <select
                      id="drawer-vertical"
                      disabled={!canEdit}
                      value={detail.lead.business_vertical}
                      onChange={(e) =>
                        handlePatch({ business_vertical: e.target.value as BusinessVertical })
                      }
                      className="mt-1 min-h-[44px] w-full rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-2.5 py-2 text-base font-semibold text-[#0F233C] focus:border-[#0F233C] focus:outline-none disabled:opacity-60 sm:text-xs"
                    >
                      {BUSINESS_VERTICAL_OPTIONS.map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Full Message */}
                <div className="mt-5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#3A3F4B]">
                    Project Scope / Message
                  </div>
                  <p className="mt-1.5 whitespace-pre-wrap rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] p-3.5 text-sm leading-relaxed text-[#181A1F]">
                    {detail.lead.message}
                  </p>
                </div>
              </div>

              {/* Sub-Tabs for Notes vs Emails & Activity */}
              <div className="rounded-sm border border-[#E5E2DC] bg-white">
                <div className="flex border-b border-[#E5E2DC] bg-[#FAF8F5] px-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setDrawerTab('notes')}
                    className={`min-h-[40px] cursor-pointer rounded-t-sm px-4 py-2 text-xs font-semibold transition-colors ${
                      drawerTab === 'notes'
                        ? 'border border-b-0 border-[#E5E2DC] bg-white text-[#0F233C]'
                        : 'text-[#3A3F4B] hover:text-[#0F233C]'
                    }`}
                  >
                    Team Notes ({detail.notes.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrawerTab('activity')}
                    className={`min-h-[40px] cursor-pointer rounded-t-sm px-4 py-2 text-xs font-semibold transition-colors ${
                      drawerTab === 'activity'
                        ? 'border border-b-0 border-[#E5E2DC] bg-white text-[#0F233C]'
                        : 'text-[#3A3F4B] hover:text-[#0F233C]'
                    }`}
                  >
                    Emails &amp; History ({detail.emailLogs.length + detail.auditLogs.length})
                  </button>
                </div>

                {drawerTab === 'notes' ? (
                  <div className="p-5">
                    {canEdit && (
                      <form onSubmit={handleAddNote} className="space-y-2.5">
                        <textarea
                          rows={3}
                          value={noteInput}
                          onChange={(e) => setNoteInput(e.target.value)}
                          placeholder="Log call summary, technical follow-up, or quotation status..."
                          className="w-full rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-3 py-2 text-base text-[#181A1F] focus:border-[#0F233C] focus:bg-white focus:outline-none sm:text-sm"
                        />
                        <div className="flex justify-end">
                          <button
                            type="submit"
                            disabled={addingNote || !noteInput.trim()}
                            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-sm bg-[#0F233C] px-4 py-2 text-xs font-semibold text-[#FAF8F5] transition-colors hover:bg-[#173152] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {addingNote ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <MessageSquarePlus className="h-3.5 w-3.5 text-[#C89D3C]" />
                            )}
                            <span>Add Note</span>
                          </button>
                        </div>
                      </form>
                    )}

                    <div className="mt-4 space-y-2.5">
                      {detail.notes.length === 0 ? (
                        <p className="text-xs text-[#3A3F4B]">No internal notes added yet.</p>
                      ) : (
                        detail.notes.map((n) => (
                          <div
                            key={n.id}
                            className="rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] p-3 text-xs"
                          >
                            <div className="flex items-center justify-between gap-2 text-[11px] text-[#3A3F4B]">
                              <span className="font-semibold text-[#0F233C]">{n.author_email}</span>
                              <span>{new Date(n.created_at).toLocaleString()}</span>
                            </div>
                            <p className="mt-1.5 whitespace-pre-wrap text-sm text-[#181A1F]">
                              {n.note}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-5 p-5">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E2DC] pb-3">
                        <h3 className="font-display text-sm font-semibold text-[#0F233C]">
                          Automated Emails
                        </h3>
                        {canEdit && (
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              disabled={resendingType !== null}
                              onClick={() => handleResendEmail('client_auto_reply')}
                              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-3 py-1.5 text-xs font-semibold text-[#0F233C] transition-colors hover:border-[#C89D3C] disabled:opacity-60"
                            >
                              {resendingType === 'client_auto_reply' ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <RefreshCw className="h-3.5 w-3.5 text-[#C89D3C]" />
                              )}
                              <span>Resend Confirmation</span>
                            </button>
                            <button
                              type="button"
                              disabled={resendingType !== null}
                              onClick={() => handleResendEmail('admin_alert')}
                              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-3 py-1.5 text-xs font-semibold text-[#0F233C] transition-colors hover:border-[#C89D3C] disabled:opacity-60"
                            >
                              {resendingType === 'admin_alert' ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <RefreshCw className="h-3.5 w-3.5 text-[#C89D3C]" />
                              )}
                              <span>Resend Team Alert</span>
                            </button>
                          </div>
                        )}
                      </div>

                      {detail.emailLogs.length === 0 ? (
                        <p className="mt-3 text-xs text-[#3A3F4B]">No email logs recorded yet.</p>
                      ) : (
                        <ul className="mt-3 space-y-2.5">
                          {detail.emailLogs.map((log) => (
                            <li
                              key={log.id}
                              className="rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] p-3 text-xs"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`rounded-sm border px-2 py-0.5 text-[11px] font-semibold uppercase ${
                                      log.status === 'sent'
                                        ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                                        : 'border-rose-200 bg-rose-50 text-rose-900'
                                    }`}
                                  >
                                    {log.status}
                                  </span>
                                  <span className="font-semibold text-[#0F233C]">
                                    {log.email_type === 'client_auto_reply'
                                      ? 'Customer Confirmation'
                                      : 'Team Lead Alert'}
                                  </span>
                                </div>
                                <span className="text-[11px] text-[#3A3F4B]">
                                  {new Date(log.created_at).toLocaleString()}
                                </span>
                              </div>
                              <div className="mt-1 text-[#3A3F4B]">To: {log.recipient_email}</div>
                              {log.error_message && (
                                <div className="mt-1 font-medium text-rose-800">
                                  Error: {log.error_message}
                                </div>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    {detail.auditLogs.length > 0 && (
                      <div className="border-t border-[#E5E2DC] pt-4">
                        <h3 className="flex items-center gap-2 font-display text-sm font-semibold text-[#0F233C]">
                          <Clock className="h-4 w-4 text-[#C89D3C]" />
                          <span>Activity History</span>
                        </h3>
                        <ul className="mt-3 space-y-2 text-xs text-[#3A3F4B]">
                          {detail.auditLogs.map((a) => (
                            <li
                              key={a.id}
                              className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E2DC] pb-2 last:border-b-0 last:pb-0"
                            >
                              <div>
                                <div className="font-semibold text-[#0F233C]">
                                  {formatAuditAction(a.action)}
                                </div>
                                <div className="text-[11px]">
                                  {a.actor_email || 'System'} &middot; {formatAuditSummary(a)}
                                </div>
                              </div>
                              <span className="text-[11px]">
                                {new Date(a.created_at).toLocaleString()}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Archive / Delete Footer Actions */}
              {canEdit && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[#E5E2DC] bg-white p-4">
                  <button
                    type="button"
                    disabled={deleting || detail.lead.status === 'archived'}
                    onClick={() => handleDeleteOrArchive('archive')}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-4 py-2 text-xs font-semibold text-[#0F233C] transition-colors hover:border-[#C89D3C] disabled:opacity-50"
                  >
                    <Archive className="h-3.5 w-3.5" />
                    <span>Archive Lead</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setConfirmDeleteOpen(true)}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-sm border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-900 transition-colors hover:bg-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete Permanently</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {confirmDeleteOpen && detail && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0F233C]/80 p-4"
          onClick={(e) => {
            e.stopPropagation();
            setConfirmDeleteOpen(false);
          }}
        >
          <div
            ref={deleteModalRef}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-sm border border-[#E5E2DC] bg-white p-6 text-[#181A1F] shadow-2xl"
          >
            <div className="flex items-center gap-2.5 text-rose-900">
              <AlertTriangle className="h-5 w-5 text-rose-700" />
              <h3 id="delete-modal-title" className="font-display text-base font-semibold">
                Confirm Permanent Deletion
              </h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#3A3F4B]">
              Are you sure you want to permanently delete lead{' '}
              <strong className="font-mono text-[#0F233C]">{detail.lead.reference_code}</strong> (
              {detail.lead.full_name}) and all its internal notes? This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(false)}
                className="min-h-[44px] cursor-pointer rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-4 py-2 text-xs font-semibold text-[#3A3F4B]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => handleDeleteOrArchive('permanent')}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-sm bg-rose-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-800 disabled:opacity-60"
              >
                {deleting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                )}
                <span>Yes, Delete Lead</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
