import { useState } from 'react';
import {
  AlertTriangle,
  Download,
  FileSpreadsheet,
  Loader2,
  Megaphone,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import {
  BUSINESS_VERTICAL_OPTIONS,
  LEAD_PRIORITY_META,
  LEAD_STATUS_META,
  SIMPLE_LEAD_STATUSES,
  type AdminStatsResponse,
  type LeadRecord,
} from '../../types/leads';
import { formatLeadAge } from './adminFormatters';

interface LeadsWorkspaceProps {
  stats: AdminStatsResponse | null;
  leads: LeadRecord[];
  leadsTotal: number;
  leadsPage: number;
  leadsTotalPages: number;
  loadingLeads: boolean;
  searchInput: string;
  statusFilter: string;
  verticalFilter: string;
  priorityFilter: string;
  dateFrom: string;
  dateTo: string;
  exporting: boolean;
  selectedLeadIds: string[];
  onSearchChange: (value: string) => void;
  onStatusFilterChange: (status: string) => void;
  onVerticalFilterChange: (vertical: string) => void;
  onPriorityFilterChange: (priority: string) => void;
  onDateFromChange: (date: string) => void;
  onDateToChange: (date: string) => void;
  onPageChange: (page: number) => void;
  onClearFilters: () => void;
  onExportCsv: () => void;
  onOpenLead: (id: string) => void;
  onSelectedLeadIdsChange: (ids: string[]) => void;
  onSendBroadcastToSelected: () => void;
  canEdit: boolean;
  onDeleteLeads: (ids: string[]) => Promise<void>;
}

export function LeadsWorkspace({
  stats,
  leads,
  leadsTotal,
  leadsPage,
  leadsTotalPages,
  loadingLeads,
  searchInput,
  statusFilter,
  verticalFilter,
  priorityFilter,
  dateFrom,
  dateTo,
  exporting,
  selectedLeadIds,
  onSearchChange,
  onStatusFilterChange,
  onVerticalFilterChange,
  onPriorityFilterChange,
  onDateFromChange,
  onDateToChange,
  onPageChange,
  onClearFilters,
  onExportCsv,
  onOpenLead,
  onSelectedLeadIdsChange,
  onSendBroadcastToSelected,
  canEdit,
  onDeleteLeads,
}: LeadsWorkspaceProps) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [pendingDeleteIds, setPendingDeleteIds] = useState<string[] | null>(null);
  const [deleting, setDeleting] = useState(false);

  const confirmDelete = async () => {
    if (!pendingDeleteIds?.length || deleting) return;
    setDeleting(true);
    try {
      await onDeleteLeads(pendingDeleteIds);
      setPendingDeleteIds(null);
    } finally {
      setDeleting(false);
    }
  };

  const activeAdvancedFilterCount = [verticalFilter, priorityFilter, dateFrom, dateTo].filter(
    Boolean,
  ).length;

  return (
    <div className="space-y-4">
      {/* Clean Toolbar */}
      <div className="rounded-sm border border-[#E5E2DC] bg-white p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#3A3F4B]/60"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by name, company, email, or ABR code..."
              className="min-h-[44px] w-full rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] py-2 pl-9 pr-3 text-base text-[#181A1F] transition-colors focus:border-[#0F233C] focus:bg-white focus:outline-none sm:text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFiltersOpen((prev) => !prev)}
              className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-sm border px-3.5 py-2 text-xs font-semibold transition-colors duration-150 ${
                filtersOpen || activeAdvancedFilterCount > 0
                  ? 'border-[#0F233C] bg-[#0F233C] text-[#FAF8F5]'
                  : 'border-[#E5E2DC] bg-[#FAF8F5] text-[#0F233C] hover:border-[#0F233C]'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Filters</span>
              {activeAdvancedFilterCount > 0 && (
                <span className="rounded-full bg-[#C89D3C] px-1.5 py-0.5 text-[10px] font-bold text-[#0F233C]">
                  {activeAdvancedFilterCount}
                </span>
              )}
            </button>

            <button
              type="button"
              disabled={exporting}
              onClick={onExportCsv}
              className="btn-gold-sheen inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-sm px-3.5 py-2 text-xs font-semibold text-[#0F233C] disabled:opacity-60"
            >
              {exporting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Collapsible Progressive Filter Panel */}
        {filtersOpen && (
          <div className="mt-3 grid grid-cols-1 gap-2.5 border-t border-[#E5E2DC] pt-3 sm:grid-cols-2 lg:grid-cols-5">
            <select
              aria-label="Filter by vertical"
              value={verticalFilter}
              onChange={(e) => onVerticalFilterChange(e.target.value)}
              className="min-h-[44px] rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-3 py-2 text-base font-medium text-[#0F233C] sm:text-xs"
            >
              <option value="">All Verticals</option>
              {BUSINESS_VERTICAL_OPTIONS.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by priority"
              value={priorityFilter}
              onChange={(e) => onPriorityFilterChange(e.target.value)}
              className="min-h-[44px] rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-3 py-2 text-base font-medium text-[#0F233C] sm:text-xs"
            >
              <option value="">All Priorities</option>
              {Object.entries(LEAD_PRIORITY_META).map(([k, meta]) => (
                <option key={k} value={k}>
                  {meta.label}
                </option>
              ))}
            </select>

            <input
              type="date"
              aria-label="Date from"
              value={dateFrom}
              onChange={(e) => onDateFromChange(e.target.value)}
              className="min-h-[44px] rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-2.5 py-2 text-base text-[#0F233C] sm:text-xs"
            />

            <input
              type="date"
              aria-label="Date to"
              value={dateTo}
              onChange={(e) => onDateToChange(e.target.value)}
              className="min-h-[44px] rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-2.5 py-2 text-base text-[#0F233C] sm:text-xs"
            />

            <button
              type="button"
              onClick={onClearFilters}
              className="min-h-[44px] cursor-pointer rounded-sm border border-[#E5E2DC] bg-white px-3 py-2 text-xs font-semibold text-[#3A3F4B] transition-colors hover:border-[#0F233C] hover:text-[#0F233C]"
            >
              Reset All Filters
            </button>
          </div>
        )}

        {/* Status Quick Tabs */}
        <div className="mt-3 flex gap-1.5 overflow-x-auto border-t border-[#E5E2DC] pt-3">
          <button
            type="button"
            onClick={() => onStatusFilterChange('')}
            className={`min-h-[38px] shrink-0 cursor-pointer rounded-sm border px-3 py-1.5 text-xs font-semibold transition-colors duration-150 ${
              statusFilter === ''
                ? 'border-[#0F233C] bg-[#0F233C] text-[#FAF8F5]'
                : 'border-[#E5E2DC] bg-[#FAF8F5] text-[#3A3F4B] hover:border-[#0F233C]'
            }`}
          >
            All ({stats?.totalLeads ?? leadsTotal})
          </button>
          {SIMPLE_LEAD_STATUSES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => onStatusFilterChange(statusFilter === st ? '' : st)}
              className={`min-h-[38px] shrink-0 cursor-pointer rounded-sm border px-3 py-1.5 text-xs font-semibold transition-colors duration-150 ${
                statusFilter === st
                  ? 'border-[#C89D3C] bg-[#0F233C] text-[#FAF8F5]'
                  : 'border-[#E5E2DC] bg-[#FAF8F5] text-[#3A3F4B] hover:border-[#0F233C]'
              }`}
            >
              {LEAD_STATUS_META[st].label} ({stats?.statusCounts[st] ?? 0})
            </button>
          ))}
        </div>
      </div>

      {/* Contextual Bulk Action Bar (Only visible when leads are selected) */}
      {selectedLeadIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[#C89D3C] bg-[#0F233C] px-4 py-2.5 text-xs text-[#FAF8F5]">
          <span className="font-semibold">
            {selectedLeadIds.length} enquiry{selectedLeadIds.length === 1 ? '' : 'ies'} selected
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onSendBroadcastToSelected}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-sm bg-[#C89D3C] px-3 py-1.5 font-semibold text-[#0F233C] transition-colors hover:bg-[#B0862B]"
            >
              <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Send Email Update</span>
            </button>
            {canEdit && (
              <button
                type="button"
                onClick={() => setPendingDeleteIds(selectedLeadIds)}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-sm border border-rose-400/50 bg-rose-900/50 px-3 py-1.5 font-semibold text-rose-100 transition-colors hover:bg-rose-800"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete Selected</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onSelectedLeadIdsChange([])}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-sm border border-white/20 px-2.5 py-1.5 text-[#D1D9E6] transition-colors hover:text-white"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
        </div>
      )}

      {/* Leads List (Mobile Cards + Desktop Table) */}
      <div className="overflow-hidden rounded-sm border border-[#E5E2DC] bg-white">
        <div className="divide-y divide-[#E5E2DC] md:hidden">
          {loadingLeads ? (
            <div className="px-4 py-10 text-center text-xs text-[#3A3F4B]">
              <Loader2 className="mr-2 inline-block h-4 w-4 animate-spin text-[#C89D3C]" />
              Loading enquiries...
            </div>
          ) : leads.length === 0 ? (
            <div className="px-4 py-10 text-center text-xs text-[#3A3F4B]">
              <FileSpreadsheet className="mx-auto mb-2 h-6 w-6 text-[#C89D3C]" />
              No enquiries match your current filters.
            </div>
          ) : (
            leads.map((lead) => {
              const statusMeta = LEAD_STATUS_META[lead.status] || LEAD_STATUS_META.new;
              const priorityMeta = LEAD_PRIORITY_META[lead.priority] || LEAD_PRIORITY_META.medium;
              return (
                <button
                  key={lead.id}
                  type="button"
                  onClick={() => onOpenLead(lead.id)}
                  className="block w-full cursor-pointer p-4 text-left transition-colors duration-150 hover:bg-[#FAF8F5]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#0F233C]">
                      {lead.status === 'new' && (
                        <span className="h-2 w-2 rounded-full bg-amber-500" title="New enquiry" />
                      )}
                      {lead.reference_code}
                    </span>
                    <span className="text-[11px] text-[#3A3F4B]">
                      {formatLeadAge(lead.created_at)}
                    </span>
                  </div>
                  <div className="mt-1.5 text-sm font-semibold text-[#181A1F]">{lead.full_name}</div>
                  <div className="mt-0.5 truncate text-xs text-[#3A3F4B]">
                    {lead.company_name || 'No company'} &middot; {lead.email}
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-2 py-0.5 text-[11px] font-medium text-[#0F233C]">
                        {lead.business_vertical}
                      </span>
                      <span
                        className={`inline-block rounded-sm border px-2 py-0.5 text-[11px] font-semibold ${statusMeta.badgeClass}`}
                      >
                        {statusMeta.label}
                      </span>
                      <span
                        className={`inline-block rounded-sm border px-2 py-0.5 text-[11px] font-semibold ${priorityMeta.badgeClass}`}
                      >
                        {priorityMeta.label}
                      </span>
                    </div>
                    {canEdit && (
                      <span
                        role="button"
                        tabIndex={0}
                        aria-label={`Delete ${lead.full_name}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setPendingDeleteIds([lead.id]);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            e.stopPropagation();
                            setPendingDeleteIds([lead.id]);
                          }
                        }}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E2DC] bg-[#FAF8F5] text-[11px] uppercase tracking-wider text-[#3A3F4B]">
                <th className="w-10 px-3 py-3 text-center">
                  <input
                    type="checkbox"
                    aria-label="Select all leads on this page"
                    checked={leads.length > 0 && leads.every((l) => selectedLeadIds.includes(l.id))}
                    onChange={(e) => {
                      if (e.target.checked) {
                        onSelectedLeadIdsChange(
                          Array.from(new Set([...selectedLeadIds, ...leads.map((l) => l.id)])),
                        );
                      } else {
                        const pageIds = new Set(leads.map((l) => l.id));
                        onSelectedLeadIdsChange(selectedLeadIds.filter((id) => !pageIds.has(id)));
                      }
                    }}
                    className="h-4 w-4 cursor-pointer accent-[#0F233C]"
                  />
                </th>
                <th className="px-4 py-3 font-semibold">Reference</th>
                <th className="px-4 py-3 font-semibold">Contact &amp; Company</th>
                <th className="px-4 py-3 font-semibold">Vertical</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Priority</th>
                <th className="px-4 py-3 font-semibold">Submitted</th>
                {canEdit && <th className="px-4 py-3 text-right font-semibold">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E2DC]">
              {loadingLeads ? (
                <tr>
                  <td colSpan={canEdit ? 8 : 7} className="px-4 py-12 text-center text-[#3A3F4B]">
                    <Loader2 className="mr-2 inline-block h-4 w-4 animate-spin text-[#C89D3C]" />
                    Loading enquiries...
                  </td>
                </tr>
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={canEdit ? 8 : 7} className="px-4 py-12 text-center text-[#3A3F4B]">
                    <FileSpreadsheet className="mx-auto mb-2 h-6 w-6 text-[#C89D3C]" />
                    No enquiries match your current filters.
                  </td>
                </tr>
              ) : (
                leads.map((lead) => {
                  const statusMeta = LEAD_STATUS_META[lead.status] || LEAD_STATUS_META.new;
                  const priorityMeta =
                    LEAD_PRIORITY_META[lead.priority] || LEAD_PRIORITY_META.medium;
                  const isChecked = selectedLeadIds.includes(lead.id);
                  return (
                    <tr
                      key={lead.id}
                      onClick={() => onOpenLead(lead.id)}
                      className="group cursor-pointer transition-colors duration-150 hover:bg-[#FAF8F5]"
                    >
                      <td className="px-3 py-3.5 text-center" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          aria-label={`Select ${lead.full_name}`}
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) {
                              onSelectedLeadIdsChange(
                                Array.from(new Set([...selectedLeadIds, lead.id])),
                              );
                            } else {
                              onSelectedLeadIdsChange(
                                selectedLeadIds.filter((id) => id !== lead.id),
                              );
                            }
                          }}
                          className="h-4 w-4 cursor-pointer accent-[#0F233C]"
                        />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono font-semibold text-[#0F233C]">
                        <span className="inline-flex items-center gap-1.5">
                          {lead.status === 'new' && (
                            <span className="h-2 w-2 rounded-full bg-amber-500" title="New enquiry" />
                          )}
                          {lead.reference_code}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-[#181A1F]">{lead.full_name}</div>
                        <div className="text-[11px] text-[#3A3F4B]">
                          {lead.company_name || 'No company'} &middot; {lead.email}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-medium text-[#0F233C]">
                        {lead.business_vertical}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span
                          className={`inline-block rounded-sm border px-2 py-0.5 text-[11px] font-semibold ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.label}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span
                          className={`inline-block rounded-sm border px-2 py-0.5 text-[11px] font-semibold ${priorityMeta.badgeClass}`}
                        >
                          {priorityMeta.label}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-[#3A3F4B]">
                        <div>{new Date(lead.created_at).toLocaleDateString()}</div>
                        <div className="text-[10px] opacity-75">
                          {formatLeadAge(lead.created_at)}
                        </div>
                      </td>
                      {canEdit && (
                        <td
                          className="whitespace-nowrap px-4 py-3.5 text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            aria-label={`Delete enquiry ${lead.reference_code}`}
                            onClick={() => setPendingDeleteIds([lead.id])}
                            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm border border-rose-200 bg-rose-50 text-rose-700 transition-colors hover:bg-rose-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E2DC] bg-[#FAF8F5] px-4 py-3 text-xs text-[#3A3F4B]">
          <span>
            Page {leadsPage} of {leadsTotalPages} ({leadsTotal} total enquiries)
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={leadsPage <= 1}
              onClick={() => onPageChange(Math.max(1, leadsPage - 1))}
              className="min-h-[40px] cursor-pointer rounded-sm border border-[#E5E2DC] bg-white px-4 py-2 font-semibold text-[#0F233C] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={leadsPage >= leadsTotalPages}
              onClick={() => onPageChange(Math.min(leadsTotalPages, leadsPage + 1))}
              className="min-h-[40px] cursor-pointer rounded-sm border border-[#E5E2DC] bg-white px-4 py-2 font-semibold text-[#0F233C] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {pendingDeleteIds && pendingDeleteIds.length > 0 && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="bulk-delete-title"
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0F233C]/80 p-4"
          onClick={() => !deleting && setPendingDeleteIds(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-sm border border-[#E5E2DC] bg-white p-6 text-[#181A1F] shadow-2xl"
          >
            <div className="flex items-center gap-2.5 text-rose-900">
              <AlertTriangle className="h-5 w-5 text-rose-700" aria-hidden="true" />
              <h3 id="bulk-delete-title" className="font-display text-base font-semibold">
                Delete {pendingDeleteIds.length === 1 ? 'Enquiry' : `${pendingDeleteIds.length} Enquiries`}
              </h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#3A3F4B]">
              Are you sure you want to permanently delete{' '}
              {pendingDeleteIds.length === 1
                ? 'this enquiry'
                : `these ${pendingDeleteIds.length} selected enquiries`}
              ? This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setPendingDeleteIds(null)}
                className="min-h-[44px] cursor-pointer rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-4 py-2 text-xs font-semibold text-[#3A3F4B]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-sm bg-rose-700 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-800 disabled:opacity-60"
              >
                {deleting && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                <span>Yes, Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
