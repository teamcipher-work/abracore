"use client";

import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getIdToken, isFirebaseClientConfigured, onFirebaseAuthChange } from '../lib/firebase/client';
import {
  AlertCircle,
  Building,
  CheckCircle2,
  Globe,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  COMPANY,
  INQUIRY_TYPES,
  LEGAL_LINKS,
  QUICK_LINKS,
  type InquiryPrefill,
  type InquiryType,
} from '../data/abracoreContent';
import { useSectionReveal } from '../hooks/useSectionReveal';
import { SplitText } from './motion/SplitText';
import { MagneticButton } from './motion/MagneticButton';
import type { BusinessVertical } from '../types/leads';

interface ContactAndFooterProps {
  onNavigate: (href: string) => void;
  prefill?: InquiryPrefill | null;
  showContactSection?: boolean;
  sourcePage?: string;
}

const TURNSTILE_SITE_KEY = (
  import.meta.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ||
  import.meta.env.VITE_TURNSTILE_SITE_KEY ||
  ''
).trim();

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: () => void;
        },
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

interface FormState {
  name: string;
  organisation: string;
  email: string;
  phone: string;
  inquiryType: InquiryType;
  message: string;
  websiteUrl: string;
}

function mapInquiryTypeToVertical(inquiryType: InquiryType): BusinessVertical {
  switch (inquiryType) {
    case 'Safety Training & Capacity Building':
    case 'Safety Culture Assessment & Transformation (BBS)':
    case 'Executive Safety Leadership Workshops':
    case 'Safety Audits & HSE Assurance':
      return 'HSE';
    case 'Safety Technology & Digital Enablers':
      return 'Technology';
    default:
      return 'General Enquiry';
  }
}

export function ContactAndFooter({
  onNavigate,
  prefill,
  showContactSection = true,
  sourcePage,
}: ContactAndFooterProps) {
  const contactSectionRef = useRef<HTMLElement>(null);
  const formStartedAtRef = useRef<number>(Date.now());
  const turnstileContainerRef = useRef<HTMLDivElement>(null);
  const turnstileWidgetIdRef = useRef<string | null>(null);
  const { pathname } = useLocation();

  const [form, setForm] = useState<FormState>({
    name: '',
    organisation: '',
    email: '',
    phone: '',
    inquiryType: INQUIRY_TYPES[0],
    message: '',
    websiteUrl: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string>('');
  const [authEmail, setAuthEmail] = useState<string | null>(null);
  const [authChecked, setAuthChecked] = useState(!isFirebaseClientConfigured());

  useEffect(() => {
    if (!isFirebaseClientConfigured()) return;
    const unsub = onFirebaseAuthChange((user) => {
      const signedEmail = user?.email ?? null;
      setAuthEmail(signedEmail);
      if (signedEmail) {
        setForm((prev) => ({ ...prev, email: signedEmail }));
      }
      setAuthChecked(true);
    });
    return () => unsub();
  }, []);

  useSectionReveal(contactSectionRef);

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !showContactSection) return;
    let active = true;

    const mountWidget = () => {
      if (!active || !turnstileContainerRef.current || !window.turnstile) return;
      if (turnstileWidgetIdRef.current) return;
      turnstileWidgetIdRef.current = window.turnstile.render(turnstileContainerRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        callback: (token) => {
          if (active) setTurnstileToken(token);
        },
        'expired-callback': () => {
          if (active) setTurnstileToken('');
        },
        'error-callback': () => {
          if (active) setTurnstileToken('');
        },
      });
    };

    if (window.turnstile) {
      mountWidget();
    } else {
      const scriptId = 'cf-turnstile-script';
      let script = document.getElementById(scriptId) as HTMLScriptElement | null;
      if (!script) {
        script = document.createElement('script');
        script.id = scriptId;
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
      }
      script.addEventListener('load', mountWidget);
      return () => {
        active = false;
        script?.removeEventListener('load', mountWidget);
      };
    }

    return () => {
      active = false;
    };
  }, [showContactSection]);

  useEffect(() => {
    if (!prefill) return;
    setSubmittedRef(null);
    setSubmitError(null);
    setErrors({});
    setTurnstileToken('');
    if (turnstileWidgetIdRef.current && window.turnstile) {
      window.turnstile.reset(turnstileWidgetIdRef.current);
    }
    formStartedAtRef.current = Date.now();
    setForm((prev) => ({
      ...prev,
      inquiryType: prefill.inquiryType,
      message: prefill.message,
    }));
  }, [prefill?.nonce]);

  const validate = () => {
    const nextErrors: Partial<Record<keyof FormState, string>> = {};
    const effectiveEmail = (authEmail || form.email).trim();
    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = 'Please enter your name.';
    }
    if (!form.phone.trim() || !/^[+\d\s().-]{6,30}$/.test(form.phone.trim())) {
      nextErrors.phone = 'Please enter a valid contact number.';
    }
    if (!effectiveEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(effectiveEmail)) {
      nextErrors.email = 'Please sign in with a valid email address.';
    }
    if (!form.organisation.trim() || form.organisation.trim().length < 2) {
      nextErrors.organisation = 'Please provide your company name.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validate() || submitting) return;

    setSubmitting(true);
    try {
      const idToken = isFirebaseClientConfigured() ? await getIdToken() : null;
      const effectiveEmail = (authEmail || form.email).trim();
      const response = await fetch('/api/leads', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
        },
        body: JSON.stringify({
          fullName: form.name.trim(),
          companyName: form.organisation.trim(),
          email: effectiveEmail,
          phone: form.phone.trim(),
          businessVertical: mapInquiryTypeToVertical(form.inquiryType),
          subject: `${form.inquiryType} — ${form.organisation.trim()}`,
          message: form.message.trim(),
          sourcePage: sourcePage || pathname || '/',
          website_url: form.websiteUrl,
          formStartedAt: formStartedAtRef.current,
          ...(TURNSTILE_SITE_KEY && turnstileToken ? { turnstileToken } : {}),
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        referenceCode?: string;
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!response.ok || !payload.ok) {
        if (payload.fieldErrors) {
          setErrors((prev) => ({
            ...prev,
            name: payload.fieldErrors?.fullName || prev.name,
            organisation: payload.fieldErrors?.companyName || prev.organisation,
            email: payload.fieldErrors?.email || prev.email,
            phone: payload.fieldErrors?.phone || prev.phone,
            message: payload.fieldErrors?.message || prev.message,
          }));
        }
        setSubmitError(
          payload.error || 'Unable to submit your enquiry right now. Please try again.',
        );
        return;
      }

      setSubmittedRef(payload.referenceCode || 'ABR-LOGGED');
    } catch {
      setSubmitError(
        'Network error while transmitting your enquiry. Please check your connection and retry.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmittedRef(null);
    setSubmitError(null);
    setErrors({});
    setTurnstileToken('');
    if (turnstileWidgetIdRef.current && window.turnstile) {
      window.turnstile.reset(turnstileWidgetIdRef.current);
    }
    formStartedAtRef.current = Date.now();
    setForm({
      name: '',
      organisation: '',
      email: authEmail || '',
      phone: '',
      inquiryType: INQUIRY_TYPES[0],
      message: '',
      websiteUrl: '',
    });
  };

  return (
    <>
      {showContactSection && (
        <section
          ref={contactSectionRef}
          id="contact"
          className="section-py scroll-mt-16 bg-[#FAF8F5] text-[#3A3F4B]"
        >
          <div className="container-fluid">
            <div className="grid grid-cols-1 gap-10 md:grid-cols-12 lg:gap-12">
              {/* Left Column: Corporate Contact Directory */}
              <div className="md:col-span-5">
                <SplitText
                  text="Let's Build Safer and Smarter Industries Together"
                  as="h2"
                  splitBy="words"
                  className="fluid-h2 font-display font-bold text-[#181A1F]"
                />
                <div className="reveal-rule mt-4 h-[2px] w-16 bg-gradient-to-r from-[#E5A93B] to-[#0EA5E9]" />

                <p className="prose-measure mt-5 text-sm leading-relaxed text-[#3A3F4B] sm:text-base">
                  Whether you are looking for customised safety training, behaviour-based safety
                  culture transformation, executive leadership workshops, or independent HSE audits,
                  ABRACORE GLOBAL welcomes the opportunity to connect with you.
                </p>
                <p className="prose-measure mt-3 text-sm leading-relaxed text-[#3A3F4B]">
                  For business enquiries, technical collaborations, training workshops and project
                  opportunities, please get in touch with our team.
                </p>

                {/* Official Corporate Details Card in Luminous Deep Navy */}
                <div className="mt-8 rounded-sm border border-[#0F233C]/20 border-t-2 border-t-[#E5A93B] bg-gradient-to-br from-[#0A192F] via-[#0F233C] to-[#173152] p-6 text-[#FAF8F5] shadow-[0_20px_50px_-20px_rgba(10,25,47,0.45)]">
                  <div className="flex items-center gap-2.5 border-b border-white/10 pb-3.5">
                    <Building className="h-4 w-4 text-[#C89D3C]" aria-hidden="true" />
                    <span className="font-display text-sm font-semibold text-[#FAF8F5]">
                      {COMPANY.name}
                    </span>
                  </div>

                  <dl className="mt-4 space-y-3.5 text-sm">
                    <div className="flex items-start gap-3">
                      <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#C89D3C]" aria-hidden="true" />
                      <div>
                        <dt className="text-xs font-medium text-[#D1D9E6]">Email</dt>
                        <dd>
                          <a
                            href={`mailto:${COMPANY.email}`}
                            className="text-[#FAF8F5] transition-colors hover:text-[#C89D3C]"
                          >
                            {COMPANY.email}
                          </a>
                        </dd>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Phone
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#C89D3C]"
                        aria-hidden="true"
                      />
                      <div>
                        <dt className="text-xs font-medium text-[#D1D9E6]">Phone</dt>
                        <dd>
                          <a
                            href={`tel:${COMPANY.phone.replace(/[^\d+]/g, '')}`}
                            className="text-[#FAF8F5] transition-colors hover:text-[#C89D3C]"
                          >
                            {COMPANY.phone}
                          </a>
                        </dd>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <MapPin
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#C89D3C]"
                        aria-hidden="true"
                      />
                      <div>
                        <dt className="text-xs font-medium text-[#D1D9E6]">Registered Office</dt>
                        <dd className="text-[#FAF8F5]">{COMPANY.office}</dd>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Globe
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#C89D3C]"
                        aria-hidden="true"
                      />
                      <div>
                        <dt className="text-xs font-medium text-[#D1D9E6]">Website</dt>
                        <dd>
                          <a
                            href={COMPANY.website}
                            className="text-[#FAF8F5] transition-colors hover:text-[#C89D3C]"
                          >
                            {COMPANY.website}
                          </a>
                        </dd>
                      </div>
                    </div>
                  </dl>
                </div>
              </div>

              {/* Right Column: Enterprise Inquiry Form Card */}
              <div className="reveal-item md:col-span-7">
                <div className="card-elevated-light rounded-sm border border-[#E5E2DC] bg-white p-5 sm:p-8">
                  {authChecked && isFirebaseClientConfigured() && !authEmail ? (
                    <div className="py-8 text-center">
                      <h3 className="font-display text-xl font-bold text-[#0F233C]">
                        Sign In Required to Submit Enquiry
                      </h3>
                      <p className="prose-measure mx-auto mt-2.5 text-sm leading-relaxed text-[#3A3F4B]">
                        Please sign in with your corporate email to submit an enquiry and track its
                        live status.
                      </p>
                      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                        <Link
                          to="/login"
                          state={{ from: '/contact' }}
                          className="btn-gold-sheen inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm px-6 py-3 text-sm font-semibold text-[#0F233C]"
                        >
                          <span>Sign In to Continue</span>
                        </Link>
                        <Link
                          to="/login?mode=signup"
                          state={{ from: '/contact' }}
                          className="inline-flex min-h-[44px] items-center justify-center rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-6 py-3 text-sm font-semibold text-[#0F233C] transition-colors hover:border-[#C89D3C]"
                        >
                          <span>Create Account</span>
                        </Link>
                      </div>
                    </div>
                  ) : (
                  <AnimatePresence mode="wait">
                    {submittedRef ? (
                      <motion.div
                        key="submitted"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        className="py-8"
                        role="status"
                        aria-live="polite"
                      >
                        <div className="flex items-center gap-2.5 text-[#0F233C]">
                          <CheckCircle2 className="h-6 w-6 text-[#C89D3C]" />
                          <span className="text-sm font-semibold">Enquiry Logged</span>
                        </div>
                        <h3 className="mt-4 font-display text-2xl font-semibold text-[#181A1F]">
                          Thank You, {form.name}
                        </h3>
                        <p className="mt-3 text-base leading-relaxed text-[#3A3F4B]">
                          Your enquiry regarding{' '}
                          <strong className="text-[#181A1F]">{form.inquiryType}</strong> for{' '}
                          <strong className="text-[#181A1F]">{form.organisation}</strong> has been
                          registered with our safety advisory and programme coordination team.
                        </p>
                        <div className="mt-6 rounded-sm border border-[#E5E2DC] border-l-4 border-l-[#C89D3C] bg-[#FAF8F5] p-4 text-sm text-[#3A3F4B]">
                          <div>
                            <strong className="text-[#181A1F]">Reference Code:</strong>{' '}
                            <span className="font-mono font-bold text-[#0F233C]">
                              {submittedRef}
                            </span>
                          </div>
                          <div className="mt-1">
                            <strong className="text-[#181A1F]">Scope:</strong> {form.inquiryType}
                          </div>
                          <div className="mt-1">
                            <strong className="text-[#181A1F]">Return Contact:</strong> {form.email}
                          </div>
                        </div>
                        <p className="mt-4 text-xs text-[#3A3F4B]">
                          A confirmation email with your reference code has been dispatched. Our team
                          typically responds within 1 business day.
                        </p>
                        <div className="mt-6 flex flex-wrap gap-3">
                          <Link
                            to="/dashboard"
                            className="btn-gold-sheen inline-flex min-h-[44px] items-center rounded-sm px-5 py-2.5 text-sm font-semibold text-[#0F233C]"
                          >
                            View in My Enquiries
                          </Link>
                          <button
                            type="button"
                            onClick={resetForm}
                            className="inline-flex min-h-[44px] cursor-pointer items-center rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-5 py-2.5 text-sm font-semibold text-[#0F233C] transition-colors hover:border-[#C89D3C]"
                          >
                            Submit Another Enquiry
                          </button>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.form
                        key="form"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        onSubmit={handleSubmit}
                        noValidate
                        className="relative"
                      >
                        {/* Anti-bot honeypot field */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
                        >
                          <label htmlFor="contact-website-url">Website URL</label>
                          <input
                            id="contact-website-url"
                            name="website_url"
                            type="text"
                            tabIndex={-1}
                            autoComplete="off"
                            value={form.websiteUrl}
                            onChange={(e) =>
                              setForm((prev) => ({ ...prev, websiteUrl: e.target.value }))
                            }
                          />
                        </div>

                        {submitError && (
                          <div
                            role="alert"
                            className="mb-5 flex items-start gap-2.5 rounded-sm border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-900"
                          >
                            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
                            <span>{submitError}</span>
                          </div>
                        )}

                        <div className="mb-6">
                          <span className="block text-sm font-semibold text-[#181A1F]">
                            Select Business Vertical / Enquiry Area
                          </span>
                          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            {INQUIRY_TYPES.map((type) => {
                              const selected = form.inquiryType === type;
                              return (
                                <button
                                  key={type}
                                  type="button"
                                  onClick={() =>
                                    setForm((prev) => ({ ...prev, inquiryType: type }))
                                  }
                                  className={`min-h-[44px] cursor-pointer rounded-sm border px-3.5 py-2.5 text-left text-xs font-medium transition-colors sm:text-sm ${
                                    selected
                                      ? 'border-[#C89D3C] bg-[#0F233C] text-[#FAF8F5]'
                                      : 'border-[#E5E2DC] bg-[#FAF8F5] text-[#3A3F4B] hover:border-[#0F233C]/40 hover:text-[#181A1F]'
                                  }`}
                                >
                                  {type}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="contact-name"
                              className="block text-xs font-semibold text-[#181A1F]"
                            >
                              Name *
                            </label>
                            <input
                              id="contact-name"
                              type="text"
                              required
                              value={form.name}
                              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                              placeholder="e.g. Rajesh Sharma"
                              className="mt-1.5 min-h-[44px] w-full rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-3.5 py-2.5 text-base text-[#181A1F] placeholder:text-[#3A3F4B]/70 focus:border-[#0F233C] focus:bg-white focus:outline-none sm:text-sm"
                            />
                            {errors.name && (
                              <p className="mt-1 text-xs font-medium text-[#9B1C1C]">
                                {errors.name}
                              </p>
                            )}
                          </div>

                          <div>
                            <label
                              htmlFor="contact-phone"
                              className="block text-xs font-semibold text-[#181A1F]"
                            >
                              Contact *
                            </label>
                            <input
                              id="contact-phone"
                              type="tel"
                              required
                              value={form.phone}
                              onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                              placeholder="+91 98765 43210"
                              className="mt-1.5 min-h-[44px] w-full rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-3.5 py-2.5 text-base text-[#181A1F] placeholder:text-[#3A3F4B]/70 focus:border-[#0F233C] focus:bg-white focus:outline-none sm:text-sm"
                            />
                            {errors.phone && (
                              <p className="mt-1 text-xs font-medium text-[#9B1C1C]">
                                {errors.phone}
                              </p>
                            )}
                          </div>

                          <div>
                            <label
                              htmlFor="contact-email"
                              className="block text-xs font-semibold text-[#181A1F]"
                            >
                              Email * <span className="font-normal text-[#3A3F4B]">(Locked to account)</span>
                            </label>
                            <input
                              id="contact-email"
                              type="email"
                              required
                              readOnly
                              aria-readonly="true"
                              value={authEmail || form.email}
                              placeholder="name@company.com"
                              className="mt-1.5 min-h-[44px] w-full cursor-not-allowed rounded-sm border border-[#E5E2DC] bg-[#EFECE6] px-3.5 py-2.5 text-base text-[#3A3F4B] focus:outline-none sm:text-sm"
                            />
                            {errors.email && (
                              <p className="mt-1 text-xs font-medium text-[#9B1C1C]">
                                {errors.email}
                              </p>
                            )}
                          </div>

                          <div>
                            <label
                              htmlFor="contact-org"
                              className="block text-xs font-semibold text-[#181A1F]"
                            >
                              Company *
                            </label>
                            <input
                              id="contact-org"
                              type="text"
                              required
                              value={form.organisation}
                              onChange={(e) =>
                                setForm((p) => ({ ...p, organisation: e.target.value }))
                              }
                              placeholder="Company or Organisation Name"
                              className="mt-1.5 min-h-[44px] w-full rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-3.5 py-2.5 text-base text-[#181A1F] placeholder:text-[#3A3F4B]/70 focus:border-[#0F233C] focus:bg-white focus:outline-none sm:text-sm"
                            />
                            {errors.organisation && (
                              <p className="mt-1 text-xs font-medium text-[#9B1C1C]">
                                {errors.organisation}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="mt-4">
                          <label
                            htmlFor="contact-message"
                            className="block text-xs font-semibold text-[#181A1F]"
                          >
                            Reason (Optional)
                          </label>
                          <textarea
                            id="contact-message"
                            rows={3}
                            value={form.message}
                            onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                            placeholder="Briefly share your reason for reaching out (optional)..."
                            className="mt-1.5 w-full rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-3.5 py-2.5 text-base text-[#181A1F] placeholder:text-[#3A3F4B]/70 focus:border-[#0F233C] focus:bg-white focus:outline-none sm:text-sm"
                          />
                          {errors.message && (
                            <p className="mt-1 text-xs font-medium text-[#9B1C1C]">
                              {errors.message}
                            </p>
                          )}
                        </div>

                        {TURNSTILE_SITE_KEY && (
                          <div className="mt-4">
                            <div ref={turnstileContainerRef} />
                          </div>
                        )}

                        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                          <span className="text-xs text-[#3A3F4B]">
                            Direct response from our technical coordination team.
                          </span>
                          <MagneticButton
                            type="submit"
                            variant="gold"
                            disabled={submitting}
                            className={submitting ? 'cursor-not-allowed opacity-75' : ''}
                          >
                            <span>{submitting ? 'Submitting...' : 'Submit Enquiry'}</span>
                            {submitting ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Send className="h-4 w-4" />
                            )}
                          </MagneticButton>
                        </div>
                      </motion.form>
                    )}
                  </AnimatePresence>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Compact Executive Footer */}
      <footer className="bg-[#0A192F] py-8 pl-[max(var(--space-container),env(safe-area-inset-left))] pr-[max(var(--space-container),env(safe-area-inset-right))] pb-[max(2rem,env(safe-area-inset-bottom))] text-[#FAF8F5] lg:py-10">
        <div className="mx-auto max-w-[1440px] rounded-sm border border-white/15 bg-white/[0.04] px-5 py-6 backdrop-blur-md sm:px-8 sm:py-7 lg:px-10">
          <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-6 lg:flex-row lg:items-center">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
              <Link to="/" className="flex shrink-0 items-center gap-3">
                <img
                  src="/images/logo.jpg"
                  alt={COMPANY.name}
                  className="h-11 w-11 shrink-0 rounded-full bg-white object-cover ring-2 ring-[#E5A93B]/65"
                />
                <div className="whitespace-nowrap">
                  <div className="font-display text-lg font-bold tracking-tight text-[#FAF8F5]">
                    Abracore Global
                  </div>
                  <div className="text-xs text-[#D1D9E6]">Private Limited</div>
                </div>
              </Link>
              <span className="hidden h-7 w-px shrink-0 bg-white/15 sm:block" aria-hidden="true" />
              <p className="max-w-sm text-xs leading-relaxed text-[#D1D9E6] sm:text-sm">
                {COMPANY.tagline}
              </p>
            </div>

            <nav
              aria-label="Footer navigation"
              className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-[#FAF8F5]"
            >
              {QUICK_LINKS.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  onClick={() => {
                    if (pathname === '/' && link.href === '/') {
                      onNavigate('#home');
                    }
                  }}
                  className="whitespace-nowrap transition-colors hover:text-[#C89D3C]"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="mt-4 flex flex-col items-start justify-between gap-3 text-xs text-[#D1D9E6] sm:flex-row sm:items-center">
            <div>
              <p>{COMPANY.copyright}</p>
              <p className="mt-1 text-xs text-[#D1D9E6]">
                <a
                  href={`mailto:${COMPANY.email}`}
                  className="transition-colors hover:text-[#C89D3C]"
                >
                  {COMPANY.email}
                </a>
                <span className="mx-2 text-white/25">|</span>
                <a
                  href={`tel:${COMPANY.phone.replace(/[^\d+]/g, '')}`}
                  className="transition-colors hover:text-[#C89D3C]"
                >
                  {COMPANY.phone}
                </a>
                <span className="mx-2 text-white/25">|</span>
                <span>{COMPANY.office}</span>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 whitespace-nowrap">
              {LEGAL_LINKS.map((item, idx) => (
                <span key={item.href} className="inline-flex items-center gap-4">
                  {idx > 0 && <span className="text-white/25">|</span>}
                  <Link
                    to={item.href}
                    className="whitespace-nowrap text-[#D1D9E6] transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                </span>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
