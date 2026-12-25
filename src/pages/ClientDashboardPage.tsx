import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  Loader2,
  LogOut,
  Mail,
  Plus,
} from 'lucide-react';
import { MotionConfig } from 'motion/react';
import { SubpageLayout } from '../components/SubpageLayout';
import { logoutAdmin } from '../lib/firebase/client';
import { LEAD_STATUS_META, type LeadStatus } from '../types/leads';

interface ClientLeadItem {
  id: string;
  referenceCode: string;
  fullName: string;
  companyName: string | null;
  businessVertical: string;
  subject: string | null;
  message: string;
  status: LeadStatus;
  priority: string;
  createdAt: string;
  updatedAt: string;
  communications: Array<{
    id: string;
    type: string;
    status: string;
    createdAt: string;
  }>;
}

const PROGRESS_STEPS: Array<{ key: string; label: string; isReached: (status: LeadStatus) => boolean }> = [
  {
    key: 'received',
    label: 'Enquiry Received',
    isReached: (status) => status !== 'archived' && status !== 'lost',
  },
  {
    key: 'replied',
    label: 'Team Replied',
    isReached: (status) => ['contacted', 'qualified', 'proposal_sent', 'won'].includes(status),
  },
];

export function ClientDashboardPage() {
  const navigate = useNavigate();
  const [authReady, setAuthReady] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [leads, setLeads] = useState<ClientLeadItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadSessionAndLeads = async () => {
      try {
        const sessionRes = await fetch('/api/auth/session', { credentials: 'include' });
        if (!active) return;
        const sessionData = (await sessionRes.json().catch(() => ({}))) as {
          authenticated?: boolean;
          onboardingPending?: boolean;
          role?: 'admin' | 'user';
          user?: { email?: string };
        };

        if (sessionData.onboardingPending) {
          navigate('/auth/complete-profile', { replace: true });
          return;
        }

        if (!sessionRes.ok || !sessionData.authenticated) {
          setAuthReady(true);
          setLoading(false);
          navigate('/login?next=%2Fdashboard', { replace: true });
          return;
        }

        if (sessionData.role === 'admin') {
          navigate('/admin', { replace: true });
          return;
        }

        setAuthReady(true);
        setUserEmail(sessionData.user?.email || null);

        const res = await fetch('/api/leads/mine', { credentials: 'include' });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          leads?: ClientLeadItem[];
          error?: string;
        };
        if (!active) return;
        if (!res.ok || !data.ok) {
          setError(data.error || 'Unable to load your enquiries.');
        } else {
          setLeads(data.leads || []);
        }
      } catch {
        if (active) setError('Network error while loading your enquiries.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadSessionAndLeads();
    return () => {
      active = false;
    };
  }, [navigate]);

  const handleSignOut = async () => {
    await fetch('/api/auth/session', { method: 'DELETE', credentials: 'include' }).catch(
      () => {},
    );
    await logoutAdmin().catch(() => {});
    navigate('/', { replace: true });
  };

  const inReviewCount = leads.filter((l) => l.status === 'new').length;
  const activeProposalCount = leads.filter((l) =>
    ['contacted', 'qualified', 'proposal_sent', 'won'].includes(l.status),
  ).length;

  return (
    <MotionConfig reducedMotion="user">
      <SubpageLayout
        title="My Enquiries | ABRACORE GLOBAL"
        description="View your submitted ABRACORE GLOBAL enquiries, live status updates, and coordination responses."
        canonicalPath="/dashboard"
        activeNav=""
        eyebrow="Client Dashboard"
        heading="Your Submitted Enquiries & Responses"
        subtitle={
          userEmail
            ? `Signed in as ${userEmail} — track live progress and updates across all your submitted enquiries.`
            : 'Track live progress and updates across all your submitted enquiries.'
        }
      >
        <section className="section-py bg-[#FAF8F5]">
          <div className="container-fluid space-y-6">
            {/* Top Bar: KPIs + Actions */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="grid flex-1 grid-cols-1 gap-3 min-[460px]:grid-cols-3">
                <div className="rounded-sm border border-[#E5E2DC] bg-white p-4">
                  <div className="text-xs font-semibold text-[#3A3F4B]">Total Enquiries</div>
                  <div className="mt-1 font-display text-2xl font-bold text-[#0F233C]">
                    {leads.length}
                  </div>
                </div>
                <div className="rounded-sm border border-[#E5E2DC] bg-white p-4">
                  <div className="text-xs font-semibold text-[#3A3F4B]">Awaiting Reply</div>
                  <div className="mt-1 font-display text-2xl font-bold text-[#0F233C]">
                    {inReviewCount}
                  </div>
                </div>
                <div className="rounded-sm border border-[#E5E2DC] bg-white p-4">
                  <div className="text-xs font-semibold text-[#3A3F4B]">Replied</div>
                  <div className="mt-1 font-display text-2xl font-bold text-emerald-800">
                    {activeProposalCount}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to="/contact"
                  className="btn-gold-sheen inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm px-4 py-2.5 text-xs font-semibold text-[#0F233C] sm:text-sm"
                >
                  <Plus className="h-4 w-4" />
                  <span>New Enquiry</span>
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-sm border border-[#E5E2DC] bg-white px-4 py-2.5 text-xs font-semibold text-[#0F233C] transition-colors hover:border-[#C89D3C] sm:text-sm"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-sm border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-900"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
                <span>{error}</span>
              </div>
            )}

            {!authReady || loading ? (
              <div className="flex items-center justify-center rounded-sm border border-[#E5E2DC] bg-white py-16 text-sm text-[#3A3F4B]">
                <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#C89D3C]" />
                Loading your enquiries...
              </div>
            ) : leads.length === 0 ? (
              <div className="rounded-sm border border-[#E5E2DC] bg-white px-6 py-14 text-center">
                <FileSpreadsheet className="mx-auto h-8 w-8 text-[#C89D3C]" />
                <h2 className="mt-3 font-display text-lg font-bold text-[#0F233C]">
                  No Enquiries Submitted Yet
                </h2>
                <p className="prose-measure mx-auto mt-1.5 text-sm text-[#3A3F4B]">
                  Enquiries submitted with <strong>{userEmail}</strong> will automatically appear here
                  with live status updates.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Link
                    to="/contact"
                    className="btn-gold-sheen inline-flex min-h-[44px] items-center gap-2 rounded-sm px-5 py-2.5 text-sm font-semibold text-[#0F233C]"
                  >
                    <span>Submit Your First Enquiry</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/track"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-5 py-2.5 text-sm font-semibold text-[#0F233C] hover:border-[#C89D3C]"
                  >
                    <span>Track by Reference Code</span>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {leads.map((lead) => {
                  const statusMeta = LEAD_STATUS_META[lead.status] || LEAD_STATUS_META.new;
                  const showStepper = lead.status !== 'archived' && lead.status !== 'lost';
                  const hasMessage = Boolean(lead.message && lead.message.trim() && lead.message.trim() !== '—');
                  return (
                    <article
                      key={lead.id}
                      className="rounded-sm border border-[#E5E2DC] bg-white p-5 shadow-xs sm:p-6"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E2DC] pb-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-[#9A741E]">
                              {lead.referenceCode}
                            </span>
                            <span className="rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-2 py-0.5 text-[11px] font-medium text-[#0F233C]">
                              {lead.businessVertical}
                            </span>
                          </div>
                          <h2 className="mt-1.5 font-display text-lg font-bold text-[#0F233C]">
                            {lead.subject || lead.businessVertical}
                          </h2>
                          <p className="mt-0.5 text-xs text-[#3A3F4B]">
                            Submitted {new Date(lead.createdAt).toLocaleString()}
                            {lead.companyName ? ` • ${lead.companyName}` : ''}
                          </p>
                        </div>

                        <span
                          className={`inline-block rounded-sm border px-3 py-1 text-xs font-semibold ${statusMeta.badgeClass}`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>

                      {showStepper && (
                        <div className="mt-4 grid grid-cols-2 gap-2 sm:max-w-md">
                          {PROGRESS_STEPS.map((step, idx) => {
                            const reached = step.isReached(lead.status);
                            return (
                              <div
                                key={step.key}
                                className={`rounded-sm border px-3 py-2 text-xs ${
                                  reached
                                    ? 'border-[#0F233C] bg-[#0F233C] text-[#FAF8F5]'
                                    : 'border-[#E5E2DC] bg-[#FAF8F5] text-[#3A3F4B]'
                                }`}
                              >
                                <div className="flex items-center justify-between">
                                  <span className="font-mono text-[10px] opacity-80">
                                    0{idx + 1}
                                  </span>
                                  {reached && <CheckCircle2 className="h-3.5 w-3.5 text-[#F5C451]" />}
                                </div>
                                <div className="mt-0.5 font-semibold">{step.label}</div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {hasMessage && (
                        <p className="prose-measure mt-4 whitespace-pre-wrap rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] p-3.5 text-sm leading-relaxed text-[#3A3F4B]">
                          {lead.message}
                        </p>
                      )}

                      {lead.communications.length > 0 && (
                        <div className="mt-4 space-y-1.5 border-t border-[#E5E2DC] pt-3">
                          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0F233C]">
                            <Clock className="h-3.5 w-3.5 text-[#C89D3C]" />
                            <span>Updates</span>
                          </div>
                          {lead.communications.slice(0, 3).map((c) => (
                            <div
                              key={c.id}
                              className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#3A3F4B]"
                            >
                              <span className="flex items-center gap-1.5">
                                <Mail className="h-3.5 w-3.5 text-[#C89D3C]" />
                                {c.type === 'client_auto_reply'
                                  ? 'Confirmation email dispatched'
                                  : 'Reviewed by Abracore coordination team'}
                              </span>
                              <span className="text-[11px]">
                                {new Date(c.createdAt).toLocaleString()}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </SubpageLayout>
    </MotionConfig>
  );
}
