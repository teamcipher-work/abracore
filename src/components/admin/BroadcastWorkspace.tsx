import { Loader2, Plus, Send, Sparkles, X } from 'lucide-react';
import type { LeadRecord } from '../../types/leads';
import type { BroadcastQuotaResponse, BroadcastRecipient } from './adminFormatters';

interface BroadcastWorkspaceProps {
  canEdit: boolean;
  leads: LeadRecord[];
  selectedLeadIds: string[];
  recipients: BroadcastRecipient[];
  manualEmailsInput: string;
  subject: string;
  body: string;
  sending: boolean;
  quota: BroadcastQuotaResponse | null;
  loadingQuota: boolean;
  results: Array<{
    email: string;
    name?: string;
    status: 'sent' | 'failed';
    errorMessage: string | null;
  }> | null;
  onManualEmailsInputChange: (val: string) => void;
  onAddManualEmails: () => void;
  onAddRecipients: (items: BroadcastRecipient[]) => void;
  onRemoveRecipient: (email: string) => void;
  onClearRecipients: () => void;
  onLoadSelectedLeads: () => void;
  onSubjectChange: (val: string) => void;
  onBodyChange: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function BroadcastWorkspace({
  canEdit,
  leads,
  selectedLeadIds,
  recipients,
  manualEmailsInput,
  subject,
  body,
  sending,
  quota,
  loadingQuota,
  results,
  onManualEmailsInputChange,
  onAddManualEmails,
  onAddRecipients,
  onRemoveRecipient,
  onClearRecipients,
  onLoadSelectedLeads,
  onSubjectChange,
  onBodyChange,
  onSubmit,
}: BroadcastWorkspaceProps) {
  const insertNamePlaceholder = () => {
    const token = '{{name}}';
    onBodyChange(body ? `${body}${body.endsWith(' ') ? '' : ' '}${token}` : `Dear ${token},\n\n`);
  };

  return (
    <div className="space-y-5">
      {/* Header + 24h Quota Pill */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[#E5E2DC] bg-white p-4">
        <div>
          <h2 className="font-display text-base font-bold text-[#0F233C]">
            Send Email Update
          </h2>
          <p className="mt-0.5 text-xs text-[#3A3F4B]">
            Sends individually with safe pacing so recipients never see each other&apos;s emails.
          </p>
        </div>
        <div className="rounded-sm border border-[#C89D3C]/40 bg-[#FAF8F5] px-3.5 py-2 text-xs font-semibold text-[#0F233C]">
          {loadingQuota ? (
            <span>Checking daily quota…</span>
          ) : quota ? (
            <span>
              Daily Quota: <strong>{quota.sentLast24h}</strong> / {quota.dailyLimit} &middot;{' '}
              <span className="text-emerald-700">{quota.remainingToday} left</span>
            </span>
          ) : (
            <span>Limit: 100 / 24h</span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Step 1: Choose Recipients */}
        <div className="space-y-4 rounded-sm border border-[#E5E2DC] bg-white p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F233C]">
              1. Choose Recipients ({recipients.length} / 100)
            </h3>
            {recipients.length > 0 && (
              <button
                type="button"
                onClick={onClearRecipients}
                className="cursor-pointer text-xs font-semibold text-rose-600 hover:underline"
              >
                Clear all
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={selectedLeadIds.length === 0}
              onClick={onLoadSelectedLeads}
              className="min-h-[38px] cursor-pointer rounded-sm border border-[#0F233C] bg-[#0F233C] px-3 py-1.5 text-xs font-semibold text-[#FAF8F5] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Add Selected ({selectedLeadIds.length})
            </button>
            <button
              type="button"
              disabled={leads.length === 0}
              onClick={() =>
                onAddRecipients(leads.map((l) => ({ email: l.email, name: l.full_name })))
              }
              className="min-h-[38px] cursor-pointer rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-3 py-1.5 text-xs font-semibold text-[#0F233C] hover:border-[#0F233C] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Add Visible Leads ({leads.length})
            </button>
          </div>

          <div>
            <label htmlFor="manual-emails" className="block text-xs font-semibold text-[#181A1F]">
              Or paste email addresses
            </label>
            <div className="mt-1.5 flex gap-2">
              <textarea
                id="manual-emails"
                rows={2}
                value={manualEmailsInput}
                onChange={(e) => onManualEmailsInputChange(e.target.value)}
                placeholder="client1@company.com, client2@psu.in"
                className="w-full rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] p-2 text-xs text-[#181A1F] focus:border-[#0F233C] focus:outline-none"
              />
              <button
                type="button"
                onClick={onAddManualEmails}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-sm border border-[#C89D3C] bg-[#C89D3C] px-3 text-xs font-semibold text-[#0F233C] hover:bg-[#B0862B]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>
          </div>

          <div className="max-h-56 overflow-y-auto rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] p-2.5">
            {recipients.length === 0 ? (
              <p className="py-5 text-center text-xs text-[#3A3F4B]">
                No recipients selected yet. Pick leads from the Enquiries tab or paste emails above.
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {recipients.map((r) => (
                  <span
                    key={r.email}
                    className="inline-flex items-center gap-1.5 rounded-sm border border-[#E5E2DC] bg-white px-2.5 py-1 text-[11px] font-medium text-[#0F233C]"
                  >
                    <span>{r.name ? `${r.name} (${r.email})` : r.email}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${r.email}`}
                      onClick={() => onRemoveRecipient(r.email)}
                      className="cursor-pointer text-[#3A3F4B] hover:text-rose-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Step 2: Write & Send */}
        <form
          onSubmit={onSubmit}
          className="space-y-4 rounded-sm border border-[#E5E2DC] bg-white p-5 lg:col-span-7"
        >
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F233C]">
            2. Write &amp; Send
          </h3>

          <div>
            <label htmlFor="broadcast-subject" className="block text-xs font-semibold text-[#181A1F]">
              Subject Line
            </label>
            <input
              id="broadcast-subject"
              type="text"
              required
              value={subject}
              onChange={(e) => onSubjectChange(e.target.value)}
              placeholder="e.g., ABRACORE GLOBAL — HSE & Safety Audit Capabilities Update"
              className="mt-1.5 h-10 w-full rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-3 text-xs text-[#181A1F] focus:border-[#0F233C] focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="broadcast-body" className="block text-xs font-semibold text-[#181A1F]">
                Message
              </label>
              <button
                type="button"
                onClick={insertNamePlaceholder}
                className="inline-flex cursor-pointer items-center gap-1 rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-2 py-1 text-[11px] font-semibold text-[#0F233C] hover:border-[#C89D3C]"
              >
                <Sparkles className="h-3 w-3 text-[#C89D3C]" aria-hidden="true" />
                <span>Insert Recipient Name</span>
              </button>
            </div>
            <textarea
              id="broadcast-body"
              rows={8}
              required
              value={body}
              onChange={(e) => onBodyChange(e.target.value)}
              placeholder={'Dear {{name}},\n\nWe are pleased to share...'}
              className="mt-1.5 w-full rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] p-3 text-xs leading-relaxed text-[#181A1F] focus:border-[#0F233C] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E2DC] pt-4">
            <span className="text-[11px] text-[#3A3F4B]">
              Replies automatically go to your team inbox; footer is added automatically.
            </span>
            <button
              type="submit"
              disabled={!canEdit || sending || recipients.length === 0}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-sm bg-[#0F233C] px-5 py-2 text-xs font-semibold text-[#FAF8F5] transition-colors hover:bg-[#173152] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {sending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#C89D3C]" />
                  <span>Sending ({recipients.length})…</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 text-[#C89D3C]" />
                  <span>Send Update ({recipients.length})</span>
                </>
              )}
            </button>
          </div>

          {results && (
            <div className="rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] p-3 text-xs">
              <div className="mb-2 font-semibold text-[#0F233C]">Delivery Results</div>
              <div className="max-h-36 space-y-1 overflow-y-auto">
                {results.map((r) => (
                  <div key={r.email} className="flex items-center justify-between gap-2">
                    <span className="truncate font-mono text-[11px] text-[#181A1F]">{r.email}</span>
                    <span
                      className={`rounded-sm px-2 py-0.5 text-[10px] font-bold uppercase ${
                        r.status === 'sent'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {r.status}
                      {r.errorMessage ? ` — ${r.errorMessage}` : ''}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Recent Broadcasts History */}
      <div className="overflow-hidden rounded-sm border border-[#E5E2DC] bg-white">
        <div className="border-b border-[#E5E2DC] bg-[#FAF8F5] px-4 py-3 text-xs font-bold uppercase tracking-wider text-[#0F233C]">
          Recent Updates (Last 24h)
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E2DC] bg-[#FAF8F5] text-[11px] uppercase tracking-wider text-[#3A3F4B]">
                <th className="px-4 py-2.5 font-semibold">Time</th>
                <th className="px-4 py-2.5 font-semibold">Sent By</th>
                <th className="px-4 py-2.5 font-semibold">Subject</th>
                <th className="px-4 py-2.5 font-semibold">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E2DC]">
              {!quota || quota.recentBroadcasts.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-[#3A3F4B]">
                    No updates sent in the last 24 hours.
                  </td>
                </tr>
              ) : (
                quota.recentBroadcasts.map((b) => (
                  <tr key={b.id} className="hover:bg-[#FAF8F5]">
                    <td className="whitespace-nowrap px-4 py-2.5 text-[#3A3F4B]">
                      {new Date(b.created_at).toLocaleString()}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 font-medium text-[#181A1F]">
                      {b.actor_email || 'admin'}
                    </td>
                    <td className="px-4 py-2.5 font-medium text-[#0F233C]">
                      {b.metadata?.subject || '—'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 font-mono">
                      <span className="text-emerald-700">{b.metadata?.sentCount ?? 0} sent</span>
                      {Number(b.metadata?.failedCount || 0) > 0 && (
                        <span className="ml-2 text-rose-600">
                          {b.metadata?.failedCount} failed
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
