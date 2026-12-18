import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  ExternalLink,
  FileSpreadsheet,
  History,
  LayoutDashboard,
  Loader2,
  LogOut,
  MailWarning,
  Megaphone,
  Plus,
  Search,
  Send,
  Users,
  X,
} from 'lucide-react';
import { SeoHead } from '../../components/SeoHead';
import { AdminAuthGuard } from '../../components/admin/AdminAuthGuard';
import { LeadDetailDrawer } from '../../components/admin/LeadDetailDrawer';
import { adminDownloadCsv, adminFetch } from '../../lib/adminApi';
import { logoutAdmin } from '../../lib/firebase/client';
import {
  BUSINESS_VERTICAL_OPTIONS,
  LEAD_PRIORITY_META,
  LEAD_STATUS_META,
  type AdminStatsResponse,
  type AdminUserProfile,
  type AuditLogRecord,
  type EmailLogRecord,
  type LeadRecord,
  type LeadStatus,
} from '../../types/leads';

type AdminTab = 'leads' | 'broadcast' | 'email-logs' | 'audit-logs';

interface BroadcastRecipient {
  email: string;
  name?: string;
}

interface BroadcastQuotaResponse {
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

function formatLeadAge(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  if (!Number.isFinite(diffMs) || diffMs < 60_000) return 'Just now';
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

function AdminConsole({ admin }: { admin: AdminUserProfile }) {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<AdminTab>('leads');

  const [stats, setStats] = useState<AdminStatsResponse | null>(null);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [leadsTotal, setLeadsTotal] = useState(0);
  const [leadsPage, setLeadsPage] = useState(1);
  const [leadsTotalPages, setLeadsTotalPages] = useState(1);
  const [loadingLeads, setLoadingLeads] = useState(true);

  // Filters
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [verticalFilter, setVerticalFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [exporting, setExporting] = useState(false);

  // Email logs tab state
  const [emailLogs, setEmailLogs] = useState<EmailLogRecord[]>([]);
  const [emailStatusFilter, setEmailStatusFilter] = useState('');
  const [emailPage, setEmailPage] = useState(1);
  const [emailTotalPages, setEmailTotalPages] = useState(1);
  const [loadingEmails, setLoadingEmails] = useState(false);

  // Audit logs tab state
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [auditActionFilter, setAuditActionFilter] = useState('');
  const [auditPage, setAuditPage] = useState(1);
  const [auditTotalPages, setAuditTotalPages] = useState(1);
  const [loadingAudits, setLoadingAudits] = useState(false);

  // Drawer & Toast
  const selectedLeadId = searchParams.get('lead');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Selective Broadcast state
  const [selectedLeadIds, setSelectedLeadIds] = useState<string[]>([]);
  const [broadcastRecipients, setBroadcastRecipients] = useState<BroadcastRecipient[]>([]);
  const [manualEmailsInput, setManualEmailsInput] = useState('');
  const [broadcastSubject, setBroadcastSubject] = useState('');
  const [broadcastBody, setBroadcastBody] = useState('');
  const [sendingBroadcast, setSendingBroadcast] = useState(false);
  const [broadcastQuota, setBroadcastQuota] = useState<BroadcastQuotaResponse | null>(null);
  const [loadingBroadcastQuota, setLoadingBroadcastQuota] = useState(false);
  const [broadcastResults, setBroadcastResults] = useState<
    Array<{ email: string; name?: string; status: 'sent' | 'failed'; errorMessage: string | null }> | null
  >(null);

  const canEdit = admin.role === 'super_admin' || admin.role === 'admin';

  const showToast = useCallback((type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    window.setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 4000);
  }, []);

  // Debounce search input
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setLeadsPage(1);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadStats = useCallback(async () => {
    try {
      const data = await adminFetch<AdminStatsResponse>('/api/admin/stats');
      setStats(data);
    } catch {
      // non-blocking
    }
  }, []);

  const loadLeads = useCallback(async () => {
    setLoadingLeads(true);
    try {
      const params = new URLSearchParams({
        page: String(leadsPage),
        limit: '20',
      });
      if (debouncedSearch) params.set('search', debouncedSearch);
      if (statusFilter) params.set('status', statusFilter);
      if (verticalFilter) params.set('vertical', verticalFilter);
      if (priorityFilter) params.set('priority', priorityFilter);
      if (dateFrom) params.set('dateFrom', dateFrom);
      if (dateTo) params.set('dateTo', dateTo);

      const res = await adminFetch<{
        leads: LeadRecord[];
        total: number;
        totalPages: number;
      }>(`/api/admin/leads?${params.toString()}`);

      setLeads(res.leads);
      setLeadsTotal(res.total);
      setLeadsTotalPages(res.totalPages);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to load leads.');
    } finally {
      setLoadingLeads(false);
    }
  }, [
    leadsPage,
    debouncedSearch,
    statusFilter,
    verticalFilter,
    priorityFilter,
    dateFrom,
    dateTo,
    showToast,
  ]);

  const loadEmailLogs = useCallback(async () => {
    setLoadingEmails(true);
    try {
      const params = new URLSearchParams({ page: String(emailPage), limit: '25' });
      if (emailStatusFilter) params.set('status', emailStatusFilter);
      const res = await adminFetch<{ logs: EmailLogRecord[]; totalPages: number }>(
        `/api/admin/email-logs?${params.toString()}`,
      );
      setEmailLogs(res.logs);
      setEmailTotalPages(res.totalPages);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to load email logs.');
    } finally {
      setLoadingEmails(false);
    }
  }, [emailPage, emailStatusFilter, showToast]);

  const loadAuditLogs = useCallback(async () => {
    setLoadingAudits(true);
    try {
      const params = new URLSearchParams({ page: String(auditPage), limit: '25' });
      if (auditActionFilter) params.set('action', auditActionFilter);
      const res = await adminFetch<{ logs: AuditLogRecord[]; totalPages: number }>(
        `/api/admin/audit-logs?${params.toString()}`,
      );
      setAuditLogs(res.logs);
      setAuditTotalPages(res.totalPages);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to load audit logs.');
    } finally {
      setLoadingAudits(false);
    }
  }, [auditPage, auditActionFilter, showToast]);

  const loadBroadcastQuota = useCallback(async () => {
    setLoadingBroadcastQuota(true);
    try {
      const res = await adminFetch<BroadcastQuotaResponse>('/api/admin/broadcast');
      setBroadcastQuota(res);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to load broadcast quota.');
    } finally {
      setLoadingBroadcastQuota(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  useEffect(() => {
    if (activeTab === 'leads') loadLeads();
  }, [activeTab, loadLeads]);

  useEffect(() => {
    if (activeTab === 'broadcast') loadBroadcastQuota();
  }, [activeTab, loadBroadcastQuota]);

  useEffect(() => {
    if (activeTab === 'email-logs') loadEmailLogs();
  }, [activeTab, loadEmailLogs]);

  useEffect(() => {
    if (activeTab === 'audit-logs') loadAuditLogs();
  }, [activeTab, loadAuditLogs]);

  const addRecipients = useCallback((incoming: BroadcastRecipient[]) => {
    setBroadcastRecipients((prev) => {
      const map = new Map<string, BroadcastRecipient>();
      for (const r of prev) map.set(r.email.toLowerCase(), r);
      for (const r of incoming) {
        const clean = r.email.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) continue;
        if (!map.has(clean)) map.set(clean, { email: clean, name: r.name });
      }
      return Array.from(map.values()).slice(0, 100);
    });
  }, []);

  const handleLoadSelectedLeadsToBroadcast = () => {
    const picked = leads
      .filter((l) => selectedLeadIds.includes(l.id))
      .map((l) => ({ email: l.email, name: l.full_name }));
    if (picked.length === 0) {
      showToast('error', 'Select at least one lead first.');
      return;
    }
    addRecipients(picked);
    setActiveTab('broadcast');
    showToast('success', `Added ${picked.length} selected lead(s) to Broadcast.`);
  };

  const handleAddManualEmails = () => {
    const tokens = manualEmailsInput
      .split(/[\s,;]+/)
      .map((t) => t.trim())
      .filter(Boolean);
    if (tokens.length === 0) return;
    const valid = tokens.filter((t) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t));
    if (valid.length === 0) {
      showToast('error', 'No valid email addresses found in input.');
      return;
    }
    addRecipients(valid.map((email) => ({ email })));
    setManualEmailsInput('');
    showToast('success', `Added ${valid.length} recipient(s).`);
  };

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEdit || sendingBroadcast) return;
    if (broadcastRecipients.length === 0) {
      showToast('error', 'Please add at least one recipient.');
      return;
    }
    if (broadcastSubject.trim().length < 3 || broadcastBody.trim().length < 10) {
      showToast('error', 'Please enter a valid subject and message (min 10 chars).');
      return;
    }
    setSendingBroadcast(true);
    setBroadcastResults(null);
    try {
      const res = await adminFetch<{
        ok: boolean;
        sentCount: number;
        failedCount: number;
        remainingToday: number;
        results: Array<{ email: string; name?: string; status: 'sent' | 'failed'; errorMessage: string | null }>;
      }>('/api/admin/broadcast', {
        method: 'POST',
        body: JSON.stringify({
          subject: broadcastSubject.trim(),
          body: broadcastBody.trim(),
          recipients: broadcastRecipients,
        }),
      });
      setBroadcastResults(res.results);
      showToast(
        res.failedCount === 0 ? 'success' : 'error',
        `Broadcast finished: ${res.sentCount} sent, ${res.failedCount} failed. (${res.remainingToday} left in 24h quota)`,
      );
      await loadBroadcastQuota();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Broadcast failed.');
    } finally {
      setSendingBroadcast(false);
    }
  };

  const handleOpenLead = (id: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('lead', id);
    setSearchParams(next);
  };

  const handleCloseLead = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('lead');
    setSearchParams(next);
  };

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const params = new URLSearchParams();
      if (debouncedSearch) params.set('search', debouncedSearch);
      if (statusFilter) params.set('status', statusFilter);
      if (verticalFilter) params.set('vertical', verticalFilter);
      if (priorityFilter) params.set('priority', priorityFilter);
      if (dateFrom) params.set('dateFrom', dateFrom);
      if (dateTo) params.set('dateTo', dateTo);

      const dateStamp = new Date().toISOString().slice(0, 10);
      await adminDownloadCsv(
        `/api/admin/leads/export?${params.toString()}`,
        `abracore-leads-${dateStamp}.csv`,
      );
      showToast('success', 'Filtered leads exported as CSV.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'CSV export failed.');
    } finally {
      setExporting(false);
    }
  };

  const clearFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('');
    setVerticalFilter('');
    setPriorityFilter('');
    setDateFrom('');
    setDateTo('');
    setLeadsPage(1);
  };

  const handleLogout = async () => {
    await fetch('/api/admin/auth/session', { method: 'DELETE', credentials: 'include' }).catch(
      () => {},
    );
    await logoutAdmin().catch(() => {});
    navigate('/admin/login', { replace: true });
  };

  const activePipelineCount =
    (stats?.statusCounts.qualified || 0) + (stats?.statusCounts.proposal_sent || 0);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#181A1F] lg:flex-row">
      <SeoHead
        title="Admin Dashboard | ABRACORE GLOBAL"
        description="Abracore Global Lead Management & Email Automation Console."
        canonicalPath="/admin"
        noIndex
      />

      {/* Sidebar */}
      <aside className="flex w-full shrink-0 flex-col justify-between border-b border-white/10 bg-[#0F233C] text-[#FAF8F5] lg:w-64 lg:border-b-0 lg:border-r">
        <div>
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <div className="flex items-center gap-2.5">
              <img
                src="/images/logo.jpg"
                alt="ABRACORE GLOBAL PRIVATE LIMITED"
                width={32}
                height={32}
                className="h-8 w-8 shrink-0 rounded-full bg-white object-cover ring-1 ring-[#F5C451]/60"
              />
              <div>
                <div className="font-display text-sm font-bold tracking-tight">Abracore Admin</div>
                <div className="text-[11px] text-[#D1D9E6]">Lead &amp; Email CRM</div>
              </div>
            </div>
          </div>

          <nav className="flex gap-1.5 overflow-x-auto p-3 lg:flex-col" aria-label="Admin sections">
            <button
              type="button"
              onClick={() => setActiveTab('leads')}
              className={`flex min-h-[44px] cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-sm px-3.5 py-2.5 text-sm font-medium transition-colors ${
                activeTab === 'leads'
                  ? 'bg-[#C89D3C] font-semibold text-[#0F233C]'
                  : 'text-[#D1D9E6] hover:bg-[#173152] hover:text-white'
              }`}
            >
              <LayoutDashboard className="h-4 w-4 shrink-0" />
              <span>Overview &amp; Leads</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('broadcast')}
              className={`flex min-h-[44px] cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-sm px-3.5 py-2.5 text-sm font-medium transition-colors ${
                activeTab === 'broadcast'
                  ? 'bg-[#C89D3C] font-semibold text-[#0F233C]'
                  : 'text-[#D1D9E6] hover:bg-[#173152] hover:text-white'
              }`}
            >
              <Megaphone className="h-4 w-4 shrink-0" />
              <span>Broadcast</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('email-logs')}
              className={`flex min-h-[44px] cursor-pointer items-center justify-between gap-2.5 whitespace-nowrap rounded-sm px-3.5 py-2.5 text-sm font-medium transition-colors ${
                activeTab === 'email-logs'
                  ? 'bg-[#C89D3C] font-semibold text-[#0F233C]'
                  : 'text-[#D1D9E6] hover:bg-[#173152] hover:text-white'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Send className="h-4 w-4 shrink-0" />
                <span>Email Logs</span>
              </span>
              {(stats?.failedEmailsCount || 0) > 0 && (
                <span className="rounded-sm bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {stats?.failedEmailsCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('audit-logs')}
              className={`flex min-h-[44px] cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-sm px-3.5 py-2.5 text-sm font-medium transition-colors ${
                activeTab === 'audit-logs'
                  ? 'bg-[#C89D3C] font-semibold text-[#0F233C]'
                  : 'text-[#D1D9E6] hover:bg-[#173152] hover:text-white'
              }`}
            >
              <History className="h-4 w-4 shrink-0" />
              <span>Audit Trail</span>
            </button>

            <Link
              to="/"
              target="_blank"
              rel="noreferrer"
              className="flex min-h-[44px] items-center gap-2.5 whitespace-nowrap rounded-sm px-3.5 py-2.5 text-sm font-medium text-[#D1D9E6] transition-colors hover:bg-[#173152] hover:text-white"
            >
              <ExternalLink className="h-4 w-4 shrink-0" />
              <span>Public Website</span>
            </Link>
          </nav>
        </div>

        {/* Admin Profile & Logout */}
        <div className="border-t border-white/10 p-4">
          <div className="rounded-sm border border-white/10 bg-[#173152] p-3">
            <div className="truncate text-xs font-semibold text-[#FAF8F5]">{admin.email}</div>
            <div className="mt-0.5 text-[11px] uppercase tracking-wider text-[#C89D3C]">
              Role: {admin.role.replace('_', ' ')}
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-sm border border-white/20 px-3 py-2 text-xs font-semibold text-[#FAF8F5] transition-colors hover:border-[#C89D3C] hover:bg-[#173152]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 p-4 pb-[max(2rem,env(safe-area-inset-bottom))] sm:p-6 lg:p-8">
        {/* Toast notification */}
        {toast && (
          <div
            role="status"
            className={`fixed bottom-5 right-5 z-[85] flex items-center gap-2.5 rounded-sm border px-4 py-3 text-xs font-semibold shadow-xl ${
              toast.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                : 'border-rose-200 bg-rose-50 text-rose-950'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-700" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-rose-700" />
            )}
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="ml-2 cursor-pointer opacity-70 hover:opacity-100"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Top KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <div className="rounded-sm border border-[#E5E2DC] bg-white p-4">
            <div className="flex items-center justify-between text-xs font-semibold text-[#3A3F4B]">
              <span>Total Enquiries</span>
              <Users className="h-4 w-4 text-[#C89D3C]" />
            </div>
            <div className="mt-2 font-display text-2xl font-bold text-[#0F233C]">
              {stats?.totalLeads ?? '—'}
            </div>
          </div>

          <div className="rounded-sm border border-[#E5E2DC] bg-white p-4">
            <div className="text-xs font-semibold text-[#3A3F4B]">New (Unactioned)</div>
            <div className="mt-2 font-display text-2xl font-bold text-[#0F233C]">
              {stats?.statusCounts.new ?? '—'}
            </div>
          </div>

          <div className="rounded-sm border border-[#E5E2DC] bg-white p-4">
            <div className="text-xs font-semibold text-[#3A3F4B]">
              Qualified &amp; Proposals
            </div>
            <div className="mt-2 font-display text-2xl font-bold text-[#0F233C]">
              {stats ? activePipelineCount : '—'}
            </div>
          </div>

          <div className="rounded-sm border border-[#E5E2DC] bg-white p-4">
            <div className="text-xs font-semibold text-[#3A3F4B]">Won / Conversion</div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-display text-2xl font-bold text-emerald-800">
                {stats?.statusCounts.won ?? '—'}
              </span>
              <span className="text-xs font-semibold text-[#3A3F4B]">
                ({stats ? `${stats.conversionRate}%` : '—'})
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setActiveTab('email-logs');
              setEmailStatusFilter('failed');
              setEmailPage(1);
            }}
            className="cursor-pointer rounded-sm border border-[#E5E2DC] bg-white p-4 text-left transition-colors hover:border-[#C89D3C]"
          >
            <div className="flex items-center justify-between text-xs font-semibold text-[#3A3F4B]">
              <span>Failed Emails</span>
              <MailWarning
                className={`h-4 w-4 ${
                  (stats?.failedEmailsCount || 0) > 0 ? 'text-rose-600' : 'text-[#C89D3C]'
                }`}
              />
            </div>
            <div
              className={`mt-2 font-display text-2xl font-bold ${
                (stats?.failedEmailsCount || 0) > 0 ? 'text-rose-700' : 'text-[#0F233C]'
              }`}
            >
              {stats?.failedEmailsCount ?? '—'}
            </div>
          </button>
        </div>

        {/* LEADS TAB */}
        {activeTab === 'leads' && (
          <div className="mt-6 space-y-6">
            {/* Vertical & 7-Day Trend Summary */}
            {stats && (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <div className="rounded-sm border border-[#E5E2DC] bg-white p-4 lg:col-span-7">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#0F233C]">
                    Enquiries by Business Vertical
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
                    {BUSINESS_VERTICAL_OPTIONS.map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => {
                          setVerticalFilter(verticalFilter === v ? '' : v);
                          setLeadsPage(1);
                        }}
                        className={`cursor-pointer rounded-sm border p-2.5 text-left transition-colors ${
                          verticalFilter === v
                            ? 'border-[#C89D3C] bg-[#0F233C] text-[#FAF8F5]'
                            : 'border-[#E5E2DC] bg-[#FAF8F5] text-[#181A1F] hover:border-[#C89D3C]'
                        }`}
                      >
                        <div className="truncate text-[11px] font-medium opacity-80">{v}</div>
                        <div className="mt-1 font-display text-lg font-bold">
                          {stats.verticalCounts[v] || 0}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-sm border border-[#E5E2DC] bg-white p-4 lg:col-span-5">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#0F233C]">
                    7-Day Lead Trend
                  </div>
                  <div className="mt-3 flex h-16 items-end gap-2">
                    {(() => {
                      const maxCount = Math.max(
                        1,
                        ...stats.recentTrend.map((d) => d.count),
                      );
                      return stats.recentTrend.map((day) => {
                        const heightPct = Math.max(10, Math.round((day.count / maxCount) * 100));
                        return (
                          <div
                            key={day.date}
                            className="flex flex-1 flex-col items-center gap-1"
                            title={`${day.label}: ${day.count} leads`}
                          >
                            <span className="font-mono text-[10px] font-semibold text-[#0F233C]">
                              {day.count}
                            </span>
                            <div
                              style={{ height: `${heightPct}%` }}
                              className="w-full rounded-t-xs bg-[#0F233C] transition-all"
                            />
                            <span className="truncate text-[10px] text-[#3A3F4B]">
                              {day.label}
                            </span>
                          </div>
                        );
                      });
                    })()}
                  </div>
                </div>
              </div>
            )}

            {/* Filter Toolbar */}
            <div className="rounded-sm border border-[#E5E2DC] bg-white p-4">
              <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                <div className="relative min-w-0 flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#3A3F4B]/60" />
                  <input
                    type="search"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search reference code, name, email, phone, company..."
                    className="min-h-[44px] w-full rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] py-2 pl-9 pr-3 text-base text-[#181A1F] focus:border-[#0F233C] focus:bg-white focus:outline-none sm:text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 sm:flex sm:flex-wrap sm:items-center">
                  <select
                    aria-label="Filter by vertical"
                    value={verticalFilter}
                    onChange={(e) => {
                      setVerticalFilter(e.target.value);
                      setLeadsPage(1);
                    }}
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
                    onChange={(e) => {
                      setPriorityFilter(e.target.value);
                      setLeadsPage(1);
                    }}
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
                    onChange={(e) => {
                      setDateFrom(e.target.value);
                      setLeadsPage(1);
                    }}
                    className="min-h-[44px] rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-2.5 py-2 text-base text-[#0F233C] sm:text-xs"
                  />

                  <input
                    type="date"
                    aria-label="Date to"
                    value={dateTo}
                    onChange={(e) => {
                      setDateTo(e.target.value);
                      setLeadsPage(1);
                    }}
                    className="min-h-[44px] rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-2.5 py-2 text-base text-[#0F233C] sm:text-xs"
                  />

                  <button
                    type="button"
                    onClick={clearFilters}
                    className="min-h-[44px] cursor-pointer rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-3 py-2 text-xs font-semibold text-[#3A3F4B] hover:border-[#0F233C]"
                  >
                    Clear Filters
                  </button>

                  <button
                    type="button"
                    disabled={exporting}
                    onClick={handleExportCsv}
                    className="btn-gold-sheen inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-sm px-3.5 py-2 text-xs font-semibold text-[#0F233C] disabled:opacity-60"
                  >
                    {exporting ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Download className="h-3.5 w-3.5" />
                    )}
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>

              {/* Status Filter Pills */}
              <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#E5E2DC] pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter('');
                    setLeadsPage(1);
                  }}
                  className={`min-h-[40px] cursor-pointer rounded-sm border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    statusFilter === ''
                      ? 'border-[#0F233C] bg-[#0F233C] text-[#FAF8F5]'
                      : 'border-[#E5E2DC] bg-[#FAF8F5] text-[#3A3F4B] hover:border-[#0F233C]'
                  }`}
                >
                  All ({stats?.totalLeads ?? leadsTotal})
                </button>
                {(Object.keys(LEAD_STATUS_META) as LeadStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      setStatusFilter(statusFilter === st ? '' : st);
                      setLeadsPage(1);
                    }}
                    className={`min-h-[40px] cursor-pointer rounded-sm border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      statusFilter === st
                        ? 'border-[#C89D3C] bg-[#0F233C] text-[#FAF8F5]'
                        : 'border-[#E5E2DC] bg-[#FAF8F5] text-[#3A3F4B] hover:border-[#0F233C]'
                    }`}
                  >
                    {LEAD_STATUS_META[st].label} ({stats?.statusCounts[st] ?? 0})
                  </button>
                ))}
                {selectedLeadIds.length > 0 && (
                  <button
                    type="button"
                    onClick={handleLoadSelectedLeadsToBroadcast}
                    className="ml-auto inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-sm bg-[#C89D3C] px-3.5 py-1.5 text-xs font-semibold text-[#0F233C] transition-colors hover:bg-[#B0862B]"
                  >
                    <Megaphone className="h-3.5 w-3.5" />
                    <span>Broadcast to Selected ({selectedLeadIds.length})</span>
                  </button>
                )}
              </div>
            </div>

            {/* Leads Native Mobile Cards (<768px) + Desktop/Tablet Table (768px+) */}
            <div className="overflow-hidden rounded-sm border border-[#E5E2DC] bg-white">
              {/* Mobile Stacked Cards */}
              <div className="divide-y divide-[#E5E2DC] md:hidden">
                {loadingLeads ? (
                  <div className="px-4 py-10 text-center text-xs text-[#3A3F4B]">
                    <Loader2 className="mr-2 inline-block h-4 w-4 animate-spin text-[#C89D3C]" />
                    Loading enquiries...
                  </div>
                ) : leads.length === 0 ? (
                  <div className="px-4 py-10 text-center text-xs text-[#3A3F4B]">
                    <FileSpreadsheet className="mx-auto mb-2 h-6 w-6 text-[#C89D3C]" />
                    No leads match the selected filters.
                  </div>
                ) : (
                  leads.map((lead) => {
                    const statusMeta = LEAD_STATUS_META[lead.status] || LEAD_STATUS_META.new;
                    const priorityMeta =
                      LEAD_PRIORITY_META[lead.priority] || LEAD_PRIORITY_META.medium;
                    return (
                      <button
                        key={lead.id}
                        type="button"
                        onClick={() => handleOpenLead(lead.id)}
                        className="block w-full cursor-pointer p-4 text-left transition-colors hover:bg-[#FAF8F5]"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#0F233C]">
                            {lead.status === 'new' && (
                              <span
                                className="h-2 w-2 rounded-full bg-amber-500"
                                title="Unactioned enquiry"
                              />
                            )}
                            {lead.reference_code}
                          </span>
                          <span className="text-[11px] text-[#3A3F4B]">
                            {formatLeadAge(lead.created_at)}
                          </span>
                        </div>
                        <div className="mt-1.5 text-sm font-semibold text-[#181A1F]">
                          {lead.full_name}
                        </div>
                        <div className="mt-0.5 truncate text-xs text-[#3A3F4B]">
                          {lead.company_name || 'No company'} &middot; {lead.email}
                        </div>
                        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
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
                              setSelectedLeadIds(Array.from(new Set([...selectedLeadIds, ...leads.map((l) => l.id)])));
                            } else {
                              const pageIds = new Set(leads.map((l) => l.id));
                              setSelectedLeadIds(selectedLeadIds.filter((id) => !pageIds.has(id)));
                            }
                          }}
                          className="h-4 w-4 cursor-pointer accent-[#0F233C]"
                        />
                      </th>
                      <th className="sticky left-0 z-10 bg-[#FAF8F5] px-4 py-3 font-semibold">Reference</th>
                      <th className="px-4 py-3 font-semibold">Contact &amp; Organisation</th>
                      <th className="px-4 py-3 font-semibold">Vertical</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 font-semibold">Priority</th>
                      <th className="px-4 py-3 font-semibold">Submitted</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E2DC]">
                    {loadingLeads ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-12 text-center text-[#3A3F4B]">
                          <Loader2 className="mr-2 inline-block h-4 w-4 animate-spin text-[#C89D3C]" />
                          Loading enquiries...
                        </td>
                      </tr>
                    ) : leads.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-12 text-center text-[#3A3F4B]">
                          <FileSpreadsheet className="mx-auto mb-2 h-6 w-6 text-[#C89D3C]" />
                          No leads match the selected filters.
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
                            onClick={() => handleOpenLead(lead.id)}
                            className="group cursor-pointer transition-colors hover:bg-[#FAF8F5]"
                          >
                            <td
                              className="px-3 py-3.5 text-center"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <input
                                type="checkbox"
                                aria-label={`Select ${lead.full_name}`}
                                checked={isChecked}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedLeadIds((prev) => Array.from(new Set([...prev, lead.id])));
                                  } else {
                                    setSelectedLeadIds((prev) => prev.filter((id) => id !== lead.id));
                                  }
                                }}
                                className="h-4 w-4 cursor-pointer accent-[#0F233C]"
                              />
                            </td>
                            <td className="sticky left-0 z-10 whitespace-nowrap bg-white px-4 py-3.5 font-mono font-semibold text-[#0F233C] group-hover:bg-[#FAF8F5]">
                              <span className="inline-flex items-center gap-1.5">
                                {lead.status === 'new' && (
                                  <span
                                    className="h-2 w-2 rounded-full bg-amber-500"
                                    title="Unactioned enquiry"
                                  />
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
                  Showing page {leadsPage} of {leadsTotalPages} ({leadsTotal} total leads)
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={leadsPage <= 1}
                    onClick={() => setLeadsPage((p) => Math.max(1, p - 1))}
                    className="min-h-[44px] cursor-pointer rounded-sm border border-[#E5E2DC] bg-white px-4 py-2 font-semibold text-[#0F233C] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={leadsPage >= leadsTotalPages}
                    onClick={() => setLeadsPage((p) => Math.min(leadsTotalPages, p + 1))}
                    className="min-h-[44px] cursor-pointer rounded-sm border border-[#E5E2DC] bg-white px-4 py-2 font-semibold text-[#0F233C] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* EMAIL LOGS TAB */}
        {activeTab === 'broadcast' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[#E5E2DC] bg-white p-4">
              <div>
                <h2 className="font-display text-base font-bold text-[#0F233C]">
                  Selective Broadcast Email (info@abracoreglobal.com)
                </h2>
                <p className="mt-0.5 text-xs text-[#3A3F4B]">
                  Sends individually with gradual pacing so recipients never see each other&apos;s emails and Hostinger limits are respected.
                </p>
              </div>
              <div className="rounded-sm border border-[#C89D3C]/40 bg-[#FAF8F5] px-3.5 py-2 text-xs font-semibold text-[#0F233C]">
                {loadingBroadcastQuota ? (
                  <span>Checking 24h quota…</span>
                ) : broadcastQuota ? (
                  <span>
                    24h Quota: <strong>{broadcastQuota.sentLast24h}</strong> / {broadcastQuota.dailyLimit} sent &middot;{' '}
                    <span className="text-emerald-700">{broadcastQuota.remainingToday} remaining</span>
                  </span>
                ) : (
                  <span>Limit: 100 / 24h</span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Recipient Selection Panel */}
              <div className="space-y-4 rounded-sm border border-[#E5E2DC] bg-white p-5 lg:col-span-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F233C]">
                    Recipients ({broadcastRecipients.length} / 100)
                  </h3>
                  {broadcastRecipients.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setBroadcastRecipients([])}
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
                    onClick={handleLoadSelectedLeadsToBroadcast}
                    className="min-h-[38px] cursor-pointer rounded-sm border border-[#0F233C] bg-[#0F233C] px-3 py-1.5 text-xs font-semibold text-[#FAF8F5] disabled:opacity-40"
                  >
                    Load Selected Leads ({selectedLeadIds.length})
                  </button>
                  <button
                    type="button"
                    disabled={leads.length === 0}
                    onClick={() => {
                      addRecipients(leads.map((l) => ({ email: l.email, name: l.full_name })));
                      showToast('success', `Added ${leads.length} lead(s) from current view.`);
                    }}
                    className="min-h-[38px] cursor-pointer rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-3 py-1.5 text-xs font-semibold text-[#0F233C] hover:border-[#0F233C] disabled:opacity-40"
                  >
                    Load All Visible Leads ({leads.length})
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#181A1F]">
                    Add Custom Emails (comma or newline separated)
                  </label>
                  <div className="mt-1.5 flex gap-2">
                    <textarea
                      rows={2}
                      value={manualEmailsInput}
                      onChange={(e) => setManualEmailsInput(e.target.value)}
                      placeholder="client1@company.com, client2@psu.in"
                      className="w-full rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] p-2 text-xs text-[#181A1F] focus:border-[#0F233C] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddManualEmails}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-sm border border-[#C89D3C] bg-[#C89D3C] px-3 text-xs font-semibold text-[#0F233C] hover:bg-[#B0862B]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add</span>
                    </button>
                  </div>
                </div>

                <div className="max-h-60 overflow-y-auto rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] p-2.5">
                  {broadcastRecipients.length === 0 ? (
                    <p className="py-4 text-center text-xs text-[#3A3F4B]">
                      No recipients added yet. Select leads from the Leads tab or paste emails above.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {broadcastRecipients.map((r) => (
                        <span
                          key={r.email}
                          className="inline-flex items-center gap-1.5 rounded-sm border border-[#E5E2DC] bg-white px-2.5 py-1 text-[11px] font-medium text-[#0F233C]"
                        >
                          <span>{r.name ? `${r.name} (${r.email})` : r.email}</span>
                          <button
                            type="button"
                            aria-label={`Remove ${r.email}`}
                            onClick={() =>
                              setBroadcastRecipients((prev) => prev.filter((item) => item.email !== r.email))
                            }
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

              {/* Composer Panel */}
              <form
                onSubmit={handleSendBroadcast}
                className="space-y-4 rounded-sm border border-[#E5E2DC] bg-white p-5 lg:col-span-7"
              >
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F233C]">
                  Compose Announcement
                </h3>

                <div>
                  <label htmlFor="broadcast-subject" className="block text-xs font-semibold text-[#181A1F]">
                    Subject
                  </label>
                  <input
                    id="broadcast-subject"
                    type="text"
                    required
                    value={broadcastSubject}
                    onChange={(e) => setBroadcastSubject(e.target.value)}
                    placeholder="e.g., ABRACORE GLOBAL — HSE & Safety Audit Capabilities Update"
                    className="mt-1.5 h-10 w-full rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-3 text-xs text-[#181A1F] focus:border-[#0F233C] focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label htmlFor="broadcast-body" className="block text-xs font-semibold text-[#181A1F]">
                      Message Body
                    </label>
                    <span className="text-[11px] text-[#3A3F4B]">
                      Tip: Use <code className="rounded bg-[#FAF8F5] px-1">{'{{name}}'}</code> for recipient name
                    </span>
                  </div>
                  <textarea
                    id="broadcast-body"
                    rows={8}
                    required
                    value={broadcastBody}
                    onChange={(e) => setBroadcastBody(e.target.value)}
                    placeholder={'Dear {{name}},\n\nWe are pleased to share...'}
                    className="mt-1.5 w-full rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] p-3 text-xs leading-relaxed text-[#181A1F] focus:border-[#0F233C] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E2DC] pt-4">
                  <span className="text-[11px] text-[#3A3F4B]">
                    Branded ABRACORE GLOBAL footer + opt-out notice are added automatically.
                  </span>
                  <button
                    type="submit"
                    disabled={!canEdit || sendingBroadcast || broadcastRecipients.length === 0}
                    className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-sm bg-[#0F233C] px-5 py-2 text-xs font-semibold text-[#FAF8F5] transition-colors hover:bg-[#173152] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {sendingBroadcast ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin text-[#C89D3C]" />
                        <span>Sending ({broadcastRecipients.length})…</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4 text-[#C89D3C]" />
                        <span>Send Broadcast ({broadcastRecipients.length})</span>
                      </>
                    )}
                  </button>
                </div>

                {broadcastResults && (
                  <div className="rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] p-3 text-xs">
                    <div className="mb-2 font-semibold text-[#0F233C]">Delivery Results</div>
                    <div className="max-h-36 space-y-1 overflow-y-auto">
                      {broadcastResults.map((r) => (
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
                Recent Broadcasts (Last 24h)
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E5E2DC] bg-[#FAF8F5] text-[11px] uppercase tracking-wider text-[#3A3F4B]">
                      <th className="px-4 py-2.5 font-semibold">Time</th>
                      <th className="px-4 py-2.5 font-semibold">Admin</th>
                      <th className="px-4 py-2.5 font-semibold">Subject</th>
                      <th className="px-4 py-2.5 font-semibold">Sent / Failed</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E2DC]">
                    {!broadcastQuota || broadcastQuota.recentBroadcasts.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-4 py-6 text-center text-[#3A3F4B]">
                          No broadcasts sent in the last 24 hours.
                        </td>
                      </tr>
                    ) : (
                      broadcastQuota.recentBroadcasts.map((b) => (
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
                              <span className="ml-2 text-rose-600">{b.metadata?.failedCount} failed</span>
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
        )}

        {activeTab === 'email-logs' && (
          <div className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[#E5E2DC] bg-white p-4">
              <h2 className="font-display text-base font-semibold text-[#0F233C]">
                Email Automation Delivery Logs
              </h2>
              <div className="flex items-center gap-2">
                <select
                  aria-label="Filter email status"
                  value={emailStatusFilter}
                  onChange={(e) => {
                    setEmailStatusFilter(e.target.value);
                    setEmailPage(1);
                  }}
                  className="min-h-[44px] rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-3 py-2 text-base font-semibold text-[#0F233C] sm:text-xs"
                >
                  <option value="">All Statuses</option>
                  <option value="sent">Sent</option>
                  <option value="failed">Failed</option>
                </select>
              </div>
            </div>

            <div className="overflow-hidden rounded-sm border border-[#E5E2DC] bg-white">
              {/* Mobile Email Log Cards */}
              <div className="divide-y divide-[#E5E2DC] md:hidden">
                {loadingEmails ? (
                  <div className="px-4 py-10 text-center text-xs text-[#3A3F4B]">
                    <Loader2 className="mr-2 inline-block h-4 w-4 animate-spin text-[#C89D3C]" />
                    Loading email logs...
                  </div>
                ) : emailLogs.length === 0 ? (
                  <div className="px-4 py-10 text-center text-xs text-[#3A3F4B]">
                    No email logs found.
                  </div>
                ) : (
                  emailLogs.map((log) => (
                    <div key={log.id} className="space-y-1.5 p-4 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        {log.lead_id ? (
                          <button
                            type="button"
                            onClick={() => handleOpenLead(log.lead_id!)}
                            className="min-h-[36px] cursor-pointer font-mono font-semibold text-[#0F233C] underline decoration-[#C89D3C]"
                          >
                            {log.leads?.reference_code || 'Open Lead'}
                          </button>
                        ) : (
                          <span className="text-[#3A3F4B]">Deleted Lead</span>
                        )}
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
                      <div className="font-semibold text-[#181A1F]">
                        {log.email_type === 'client_auto_reply' ? 'Client Auto-Reply' : 'Admin Alert'} ({log.provider.toUpperCase()})
                      </div>
                      <div className="truncate text-[#3A3F4B]">{log.recipient_email}</div>
                      <div className="text-[11px] text-[#3A3F4B]">
                        {new Date(log.created_at).toLocaleString()}
                      </div>
                      {log.error_message && (
                        <div className="text-[11px] font-medium text-rose-800">{log.error_message}</div>
                      )}
                    </div>
                  ))
                )}
              </div>

              <div className="hidden overflow-x-auto md:block">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E5E2DC] bg-[#FAF8F5] text-[11px] uppercase tracking-wider text-[#3A3F4B]">
                      <th className="px-4 py-3 font-semibold">Timestamp</th>
                      <th className="px-4 py-3 font-semibold">Lead</th>
                      <th className="px-4 py-3 font-semibold">Type</th>
                      <th className="px-4 py-3 font-semibold">Recipient</th>
                      <th className="px-4 py-3 font-semibold">Provider</th>
                      <th className="px-4 py-3 font-semibold">Status &amp; Error</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E2DC]">
                    {loadingEmails ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-10 text-center text-[#3A3F4B]">
                          <Loader2 className="mr-2 inline-block h-4 w-4 animate-spin text-[#C89D3C]" />
                          Loading email logs...
                        </td>
                      </tr>
                    ) : emailLogs.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-10 text-center text-[#3A3F4B]">
                          No email logs found.
                        </td>
                      </tr>
                    ) : (
                      emailLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-[#FAF8F5]">
                          <td className="whitespace-nowrap px-4 py-3 text-[#3A3F4B]">
                            {new Date(log.created_at).toLocaleString()}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            {log.lead_id ? (
                              <button
                                type="button"
                                onClick={() => handleOpenLead(log.lead_id!)}
                                className="cursor-pointer font-mono font-semibold text-[#0F233C] underline decoration-[#C89D3C]"
                              >
                                {log.leads?.reference_code || 'Open Lead'}
                              </button>
                            ) : (
                              'Deleted Lead'
                            )}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-medium text-[#0F233C]">
                            {log.email_type === 'client_auto_reply'
                              ? 'Client Auto-Reply'
                              : 'Admin Alert'}
                          </td>
                          <td className="px-4 py-3 text-[#181A1F]">{log.recipient_email}</td>
                          <td className="whitespace-nowrap px-4 py-3 font-mono uppercase text-[#3A3F4B]">
                            {log.provider}
                          </td>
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
                              <div className="mt-1 text-[11px] text-rose-800">
                                {log.error_message}
                              </div>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E2DC] bg-[#FAF8F5] px-4 py-3 text-xs text-[#3A3F4B]">
                <span>
                  Page {emailPage} of {emailTotalPages}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={emailPage <= 1}
                    onClick={() => setEmailPage((p) => Math.max(1, p - 1))}
                    className="min-h-[44px] cursor-pointer rounded-sm border border-[#E5E2DC] bg-white px-4 py-2 font-semibold text-[#0F233C] disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={emailPage >= emailTotalPages}
                    onClick={() => setEmailPage((p) => Math.min(emailTotalPages, p + 1))}
                    className="min-h-[44px] cursor-pointer rounded-sm border border-[#E5E2DC] bg-white px-4 py-2 font-semibold text-[#0F233C] disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* AUDIT LOGS TAB */}
        {activeTab === 'audit-logs' && (
          <div className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[#E5E2DC] bg-white p-4">
              <h2 className="font-display text-base font-semibold text-[#0F233C]">
                System Security &amp; Activity Audit Trail
              </h2>
              <select
                aria-label="Filter audit action"
                value={auditActionFilter}
                onChange={(e) => {
                  setAuditActionFilter(e.target.value);
                  setAuditPage(1);
                }}
                className="min-h-[44px] rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-3 py-2 text-base font-semibold text-[#0F233C] sm:text-xs"
              >
                <option value="">All Actions</option>
                <option value="admin_login">admin_login</option>
                <option value="lead_status_changed">lead_status_changed</option>
                <option value="lead_priority_changed">lead_priority_changed</option>
                <option value="lead_note_added">lead_note_added</option>
                <option value="lead_archived">lead_archived</option>
                <option value="lead_deleted">lead_deleted</option>
                <option value="leads_exported_csv">leads_exported_csv</option>
                <option value="email_resent">email_resent</option>
              </select>
            </div>

            <div className="overflow-hidden rounded-sm border border-[#E5E2DC] bg-white">
              {/* Mobile Audit Cards */}
              <div className="divide-y divide-[#E5E2DC] md:hidden">
                {loadingAudits ? (
                  <div className="px-4 py-10 text-center text-xs text-[#3A3F4B]">
                    <Loader2 className="mr-2 inline-block h-4 w-4 animate-spin text-[#C89D3C]" />
                    Loading audit trail...
                  </div>
                ) : auditLogs.length === 0 ? (
                  <div className="px-4 py-10 text-center text-xs text-[#3A3F4B]">
                    No audit entries recorded yet.
                  </div>
                ) : (
                  auditLogs.map((log) => (
                    <div key={log.id} className="space-y-1 p-4 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-[#0F233C]">{log.action}</span>
                        <span className="text-[11px] text-[#3A3F4B]">
                          {new Date(log.created_at).toLocaleString()}
                        </span>
                      </div>
                      <div className="text-[#181A1F]">{log.actor_email || 'system'}</div>
                      <div className="font-mono text-[11px] text-[#3A3F4B]">
                        {log.entity_type || '—'} {log.entity_id ? `(${log.entity_id.slice(0, 8)}…)` : ''}
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="hidden overflow-x-auto md:block">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E5E2DC] bg-[#FAF8F5] text-[11px] uppercase tracking-wider text-[#3A3F4B]">
                      <th className="px-4 py-3 font-semibold">Timestamp</th>
                      <th className="px-4 py-3 font-semibold">Actor</th>
                      <th className="px-4 py-3 font-semibold">Action</th>
                      <th className="px-4 py-3 font-semibold">Entity</th>
                      <th className="px-4 py-3 font-semibold">Metadata</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E2DC]">
                    {loadingAudits ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-10 text-center text-[#3A3F4B]">
                          <Loader2 className="mr-2 inline-block h-4 w-4 animate-spin text-[#C89D3C]" />
                          Loading audit trail...
                        </td>
                      </tr>
                    ) : auditLogs.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-4 py-10 text-center text-[#3A3F4B]">
                          No audit entries recorded yet.
                        </td>
                      </tr>
                    ) : (
                      auditLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-[#FAF8F5]">
                          <td className="whitespace-nowrap px-4 py-3 text-[#3A3F4B]">
                            {new Date(log.created_at).toLocaleString()}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-medium text-[#181A1F]">
                            {log.actor_email || 'system'}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-mono font-semibold text-[#0F233C]">
                            {log.action}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 font-mono text-[#3A3F4B]">
                            {log.entity_type || '—'} {log.entity_id ? `(${log.entity_id.slice(0, 8)}…)` : ''}
                          </td>
                          <td className="max-w-md truncate px-4 py-3 font-mono text-[11px] text-[#3A3F4B]">
                            {JSON.stringify(log.metadata)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E2DC] bg-[#FAF8F5] px-4 py-3 text-xs text-[#3A3F4B]">
                <span>
                  Page {auditPage} of {auditTotalPages}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={auditPage <= 1}
                    onClick={() => setAuditPage((p) => Math.max(1, p - 1))}
                    className="min-h-[44px] cursor-pointer rounded-sm border border-[#E5E2DC] bg-white px-4 py-2 font-semibold text-[#0F233C] disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={auditPage >= auditTotalPages}
                    onClick={() => setAuditPage((p) => Math.min(auditTotalPages, p + 1))}
                    className="min-h-[44px] cursor-pointer rounded-sm border border-[#E5E2DC] bg-white px-4 py-2 font-semibold text-[#0F233C] disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Slide-Over Lead Detail Drawer */}
      <LeadDetailDrawer
        leadId={selectedLeadId}
        canEdit={canEdit}
        onClose={handleCloseLead}
        onLeadUpdated={(updated) => {
          setLeads((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
          loadStats();
        }}
        onLeadDeleted={(deletedId, mode) => {
          if (mode === 'permanent') {
            setLeads((prev) => prev.filter((l) => l.id !== deletedId));
          } else {
            setLeads((prev) =>
              prev.map((l) => (l.id === deletedId ? { ...l, status: 'archived' } : l)),
            );
          }
          loadStats();
        }}
        onToast={showToast}
      />
    </div>
  );
}

export function AdminDashboardPage() {
  return <AdminAuthGuard>{(admin) => <AdminConsole admin={admin} />}</AdminAuthGuard>;
}
