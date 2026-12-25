import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  Search,
} from 'lucide-react';
import { MotionConfig } from 'motion/react';
import { SubpageLayout } from '../components/SubpageLayout';
import { LEAD_STATUS_META, type LeadStatus } from '../types/leads';

interface TrackedLeadResponse {
  ok: boolean;
  lead: {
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
  };
  communications: Array<{
    id: string;
    type: string;
    status: string;
    createdAt: string;
  }>;
  error?: string;
}

const PROGRESS_STAGES: LeadStatus[] = [
  'new',
  'contacted',
  'qualified',
  'proposal_sent',
  'won',
];

export function TrackLeadPage() {
  const [email, setEmail] = useState('');
  const [referenceCode, setReferenceCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TrackedLeadResponse | null>(null);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !referenceCode.trim()) {
      setError('Please enter both your corporate email and enquiry reference code.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/leads/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          referenceCode: referenceCode.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as TrackedLeadResponse;
      if (!res.ok || !data.ok) {
        setResult(null);
        setError(data.error || 'Could not find a matching enquiry.');
        return;
      }
      setResult(data);
    } catch {
      setError('Network error while checking your enquiry status. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  const activeStageIndex = result
    ? PROGRESS_STAGES.indexOf(result.lead.status)
    : -1;

  return (
    <MotionConfig reducedMotion="user">
      <SubpageLayout
        title="Track Your Enquiry | ABRACORE GLOBAL"
        description="Track the live status, review progress, and response updates for your submitted ABRACORE GLOBAL enquiry."
        canonicalPath="/track"
        activeNav=""
        eyebrow="Client Enquiry Portal"
        heading="Track Your Submitted Enquiry"
        subtitle="Enter your corporate email address and tracking reference code to view live review status and response updates."
      >
        <section className="section-py bg-[#FAF8F5]">
          <div className="container-fluid max-w-4xl">
            <div className="card-elevated-light rounded-sm border border-[#E5E2DC] bg-white p-5 sm:p-8">
              <form onSubmit={handleTrack} className="grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-end">
                <div className="sm:col-span-5">
                  <label htmlFor="track-email" className="block text-xs font-semibold text-[#181A1F]">
                    Corporate Email *
                  </label>
                  <input
                    id="track-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="mt-1.5 min-h-[44px] w-full rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-3.5 py-2.5 text-base text-[#181A1F] focus:border-[#0F233C] focus:bg-white focus:outline-none sm:text-sm"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label htmlFor="track-ref" className="block text-xs font-semibold text-[#181A1F]">
                    Reference Code *
                  </label>
                  <input
                    id="track-ref"
                    type="text"
                    value={referenceCode}
                    onChange={(e) => setReferenceCode(e.target.value)}
                    placeholder="e.g. ABR-123456"
                    className="mt-1.5 min-h-[44px] w-full rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-3.5 py-2.5 font-mono text-base uppercase text-[#181A1F] focus:border-[#0F233C] focus:bg-white focus:outline-none sm:text-sm"
                  />
                </div>

                <div className="sm:col-span-3">
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-gold-sheen inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-sm px-4 py-2.5 text-sm font-semibold text-[#0F233C] disabled:opacity-70"
                  >
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Search className="h-4 w-4" />
                    )}
                    <span>Track Status</span>
                  </button>
                </div>
              </form>

              {error && (
                <div
                  role="alert"
                  className="mt-5 flex items-start gap-2.5 rounded-sm border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-900"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
                  <span>{error}</span>
                </div>
              )}

              {result && (
                <div className="mt-7 space-y-6 border-t border-[#E5E2DC] pt-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="font-mono text-xs font-bold text-[#9A741E]">
                        {result.lead.referenceCode}
                      </span>
                      <h2 className="mt-0.5 font-display text-xl font-bold text-[#0F233C]">
                        {result.lead.subject || result.lead.businessVertical}
                      </h2>
                      <p className="mt-0.5 text-xs text-[#3A3F4B]">
                        Submitted by {result.lead.fullName}
                        {result.lead.companyName ? ` (${result.lead.companyName})` : ''} on{' '}
                        {new Date(result.lead.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <span
                      className={`inline-block rounded-sm border px-3 py-1 text-xs font-semibold ${
                        (LEAD_STATUS_META[result.lead.status] || LEAD_STATUS_META.new).badgeClass
                      }`}
                    >
                      {(LEAD_STATUS_META[result.lead.status] || LEAD_STATUS_META.new).label}
                    </span>
                  </div>

                  {/* Progress Stepper */}
                  {activeStageIndex >= 0 && (
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                      {PROGRESS_STAGES.map((stage, idx) => {
                        const reached = idx <= activeStageIndex;
                        return (
                          <div
                            key={stage}
                            className={`rounded-sm border p-3 text-xs ${
                              reached
                                ? 'border-[#0F233C] bg-[#0F233C] text-[#FAF8F5]'
                                : 'border-[#E5E2DC] bg-[#FAF8F5] text-[#3A3F4B]'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-mono text-[10px] opacity-80">0{idx + 1}</span>
                              {reached && <CheckCircle2 className="h-3.5 w-3.5 text-[#F5C451]" />}
                            </div>
                            <div className="mt-1 font-semibold">
                              {stage === 'new' ? 'Enquiry Received' : LEAD_STATUS_META[stage].label}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Submitted Scope */}
                  <div className="rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] p-4">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#0F233C]">
                      Submitted Requirement
                    </div>
                    <p className="prose-measure mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-[#3A3F4B]">
                      {result.lead.message}
                    </p>
                  </div>

                  {/* Response & Email Activity */}
                  <div>
                    <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0F233C]">
                      <Clock className="h-4 w-4 text-[#C89D3C]" />
                      <span>Response &amp; Notification Updates</span>
                    </h3>
                    {result.communications.length === 0 ? (
                      <p className="mt-2 text-xs text-[#3A3F4B]">
                        Your enquiry is queued with our coordination team.
                      </p>
                    ) : (
                      <ul className="mt-2.5 space-y-2">
                        {result.communications.map((c) => (
                          <li
                            key={c.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-[#E5E2DC] bg-white px-3.5 py-2.5 text-xs"
                          >
                            <span className="flex items-center gap-2 font-medium text-[#0F233C]">
                              <Mail className="h-3.5 w-3.5 text-[#C89D3C]" />
                              {c.type === 'client_auto_reply'
                                ? 'Acknowledgement email dispatched'
                                : 'Assigned to Abracore coordination team'}
                            </span>
                            <span className="text-[11px] text-[#3A3F4B]">
                              {new Date(c.createdAt).toLocaleString()}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E2DC] pt-4 text-xs text-[#3A3F4B]">
                <span>Haven&apos;t submitted an enquiry yet?</span>
                <Link
                  to="/contact"
                  className="inline-flex min-h-[44px] items-center gap-1.5 font-semibold text-[#0F233C] hover:text-[#9A741E]"
                >
                  <span>Submit New Enquiry</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </SubpageLayout>
    </MotionConfig>
  );
}
