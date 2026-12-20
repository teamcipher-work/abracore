import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { SeoHead } from '../../components/SeoHead';
import { ActivityLogWorkspace } from '../../components/admin/ActivityLogWorkspace';
import { AdminAuthGuard } from '../../components/admin/AdminAuthGuard';
import { AdminKpiStrip } from '../../components/admin/AdminKpiStrip';
import { AdminSidebar } from '../../components/admin/AdminSidebar';
import { BroadcastWorkspace } from '../../components/admin/BroadcastWorkspace';
import { EmailDeliveryWorkspace } from '../../components/admin/EmailDeliveryWorkspace';
import { LeadDetailDrawer } from '../../components/admin/LeadDetailDrawer';
import { LeadsWorkspace } from '../../components/admin/LeadsWorkspace';
import { UserLoginsWorkspace } from '../../components/admin/UserLoginsWorkspace';
import type {
  AdminTab,
  BroadcastQuotaResponse,
  BroadcastRecipient,
} from '../../components/admin/adminFormatters';
import { adminDownloadCsv, adminFetch } from '../../lib/adminApi';
import { logoutAdmin } from '../../lib/firebase/client';
import type {
  AdminStatsResponse,
  AdminUserProfile,
  AdminUsersResponse,
  AuditLogRecord,
  EmailLogRecord,
  EmailType,
  LeadRecord,
} from '../../types/leads';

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

  // Email delivery logs
  const [emailLogs, setEmailLogs] = useState<EmailLogRecord[]>([]);
  const [emailStatusFilter, setEmailStatusFilter] = useState('');
  const [emailPage, setEmailPage] = useState(1);
  const [emailTotalPages, setEmailTotalPages] = useState(1);
  const [loadingEmails, setLoadingEmails] = useState(false);
  const [retryingLogId, setRetryingLogId] = useState<string | null>(null);

  // Activity / audit logs
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [auditActionFilter, setAuditActionFilter] = useState('');
  const [auditPage, setAuditPage] = useState(1);
  const [auditTotalPages, setAuditTotalPages] = useState(1);
  const [loadingAudits, setLoadingAudits] = useState(false);

  // Website User Logins
  const [usersData, setUsersData] = useState<AdminUsersResponse | null>(null);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [usersSearch, setUsersSearch] = useState('');

  // Drawer & Toast
  const selectedLeadId = searchParams.get('lead');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Broadcast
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
      const params = new URLSearchParams({ page: String(leadsPage), limit: '20' });
      if (debouncedSearch) params.set('search', debouncedSearch);
      if (statusFilter) params.set('status', statusFilter);
      if (verticalFilter) params.set('vertical', verticalFilter);
      if (priorityFilter) params.set('priority', priorityFilter);
      if (dateFrom) params.set('dateFrom', dateFrom);
      if (dateTo) params.set('dateTo', dateTo);

      const res = await adminFetch<{ leads: LeadRecord[]; total: number; totalPages: number }>(
        `/api/admin/leads?${params.toString()}`,
      );
      setLeads(res.leads);
      setLeadsTotal(res.total);
      setLeadsTotalPages(res.totalPages);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to load enquiries.');
    } finally {
      setLoadingLeads(false);
    }
  }, [leadsPage, debouncedSearch, statusFilter, verticalFilter, priorityFilter, dateFrom, dateTo, showToast]);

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
      showToast('error', err instanceof Error ? err.message : 'Failed to load activity log.');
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
      showToast('error', err instanceof Error ? err.message : 'Failed to load daily quota.');
    } finally {
      setLoadingBroadcastQuota(false);
    }
  }, [showToast]);

  const loadWebsiteUsers = useCallback(async () => {
    setLoadingUsers(true);
    try {
      const res = await adminFetch<AdminUsersResponse>('/api/admin/users');
      setUsersData(res);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to load website users.');
    } finally {
      setLoadingUsers(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  useEffect(() => {
    if (activeTab === 'leads') loadLeads();
  }, [activeTab, loadLeads]);

  useEffect(() => {
    if (activeTab === 'users') loadWebsiteUsers();
  }, [activeTab, loadWebsiteUsers]);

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
      showToast('error', 'Select at least one enquiry first.');
      return;
    }
    addRecipients(picked);
    setActiveTab('broadcast');
    showToast('success', `Added ${picked.length} selected enquiry recipient(s).`);
  };

  const handleAddManualEmails = () => {
    const tokens = manualEmailsInput
      .split(/[\s,;]+/)
      .map((t) => t.trim())
      .filter(Boolean);
    if (tokens.length === 0) return;
    const valid = tokens.filter((t) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t));
    if (valid.length === 0) {
      showToast('error', 'No valid email addresses found.');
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
      showToast('error', 'Please enter a subject and message (min 10 characters).');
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
        `Sent ${res.sentCount}, failed ${res.failedCount}. (${res.remainingToday} left today)`,
      );
      await loadBroadcastQuota();
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to send update.');
    } finally {
      setSendingBroadcast(false);
    }
  };

  const handleRetryEmail = async (logId: string, leadId: string, emailType: EmailType) => {
    if (!canEdit || retryingLogId) return;
    setRetryingLogId(logId);
    try {
      const res = await adminFetch<{
        result: { emailType: EmailType; status: 'sent' | 'failed'; errorMessage: string | null };
      }>(`/api/admin/leads/${leadId}/resend-email`, {
        method: 'POST',
        body: JSON.stringify({ emailType }),
      });
      if (res.result?.status === 'sent') {
        showToast('success', 'Email resent successfully.');
      } else {
        showToast('error', res.result?.errorMessage || 'Retry failed.');
      }
      await Promise.all([loadEmailLogs(), loadStats()]);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Retry failed.');
    } finally {
      setRetryingLogId(null);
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
      showToast('success', 'Enquiries exported as CSV.');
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
    await Promise.allSettled([
      fetch('/api/auth/session', { method: 'DELETE', credentials: 'include' }),
      fetch('/api/admin/auth/session', { method: 'DELETE', credentials: 'include' }),
    ]);
    await logoutAdmin().catch(() => {});
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#181A1F] lg:flex-row">
      <SeoHead
        title="Admin Dashboard | ABRACORE GLOBAL"
        description="Abracore Global Lead Management & Email Automation Console."
        canonicalPath="/admin"
        noIndex
      />

      <AdminSidebar
        admin={admin}
        activeTab={activeTab}
        failedEmailsCount={stats?.failedEmailsCount || 0}
        onSelectTab={setActiveTab}
        onLogout={handleLogout}
      />

      <main className="min-w-0 flex-1 p-4 pb-[max(2rem,env(safe-area-inset-bottom))] sm:p-6 lg:p-8">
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

        {activeTab === 'leads' && (
          <div className="space-y-5">
            <AdminKpiStrip
              stats={stats}
              verticalFilter={verticalFilter}
              onFilterNewLeads={() => {
                setStatusFilter(statusFilter === 'new' ? '' : 'new');
                setLeadsPage(1);
              }}
              onToggleVerticalFilter={(v) => {
                setVerticalFilter(verticalFilter === v ? '' : v);
                setLeadsPage(1);
              }}
            />

            <LeadsWorkspace
              stats={stats}
              leads={leads}
              leadsTotal={leadsTotal}
              leadsPage={leadsPage}
              leadsTotalPages={leadsTotalPages}
              loadingLeads={loadingLeads}
              searchInput={searchInput}
              statusFilter={statusFilter}
              verticalFilter={verticalFilter}
              priorityFilter={priorityFilter}
              dateFrom={dateFrom}
              dateTo={dateTo}
              exporting={exporting}
              selectedLeadIds={selectedLeadIds}
              onSearchChange={setSearchInput}
              onStatusFilterChange={(st) => {
                setStatusFilter(st);
                setLeadsPage(1);
              }}
              onVerticalFilterChange={(v) => {
                setVerticalFilter(v);
                setLeadsPage(1);
              }}
              onPriorityFilterChange={(p) => {
                setPriorityFilter(p);
                setLeadsPage(1);
              }}
              onDateFromChange={(d) => {
                setDateFrom(d);
                setLeadsPage(1);
              }}
              onDateToChange={(d) => {
                setDateTo(d);
                setLeadsPage(1);
              }}
              onPageChange={setLeadsPage}
              onClearFilters={clearFilters}
              onExportCsv={handleExportCsv}
              onOpenLead={handleOpenLead}
              onSelectedLeadIdsChange={setSelectedLeadIds}
              onSendBroadcastToSelected={handleLoadSelectedLeadsToBroadcast}
            />
          </div>
        )}

        {activeTab === 'users' && (
          <UserLoginsWorkspace
            data={usersData}
            loading={loadingUsers}
            searchQuery={usersSearch}
            onSearchChange={setUsersSearch}
            onRefresh={loadWebsiteUsers}
          />
        )}

        {activeTab === 'broadcast' && (
          <BroadcastWorkspace
            canEdit={canEdit}
            leads={leads}
            selectedLeadIds={selectedLeadIds}
            recipients={broadcastRecipients}
            manualEmailsInput={manualEmailsInput}
            subject={broadcastSubject}
            body={broadcastBody}
            sending={sendingBroadcast}
            quota={broadcastQuota}
            loadingQuota={loadingBroadcastQuota}
            results={broadcastResults}
            onManualEmailsInputChange={setManualEmailsInput}
            onAddManualEmails={handleAddManualEmails}
            onAddRecipients={(items) => {
              addRecipients(items);
              showToast('success', `Added ${items.length} recipient(s).`);
            }}
            onRemoveRecipient={(email) =>
              setBroadcastRecipients((prev) => prev.filter((r) => r.email !== email))
            }
            onClearRecipients={() => setBroadcastRecipients([])}
            onLoadSelectedLeads={handleLoadSelectedLeadsToBroadcast}
            onSubjectChange={setBroadcastSubject}
            onBodyChange={setBroadcastBody}
            onSubmit={handleSendBroadcast}
          />
        )}

        {activeTab === 'email-logs' && (
          <EmailDeliveryWorkspace
            logs={emailLogs}
            statusFilter={emailStatusFilter}
            page={emailPage}
            totalPages={emailTotalPages}
            loading={loadingEmails}
            canEdit={canEdit}
            retryingLogId={retryingLogId}
            onStatusFilterChange={(st) => {
              setEmailStatusFilter(st);
              setEmailPage(1);
            }}
            onPageChange={setEmailPage}
            onOpenLead={handleOpenLead}
            onRetryEmail={handleRetryEmail}
          />
        )}

        {activeTab === 'audit-logs' && (
          <ActivityLogWorkspace
            logs={auditLogs}
            actionFilter={auditActionFilter}
            page={auditPage}
            totalPages={auditTotalPages}
            loading={loadingAudits}
            onActionFilterChange={(action) => {
              setAuditActionFilter(action);
              setAuditPage(1);
            }}
            onPageChange={setAuditPage}
          />
        )}
      </main>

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
