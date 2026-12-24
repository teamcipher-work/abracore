import { Link } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { SubpageLayout } from '../components/SubpageLayout';
import { COMPANY } from '../data/abracoreContent';

export type LegalPageKind = 'privacy' | 'terms' | 'cookies';

interface LegalPageProps {
  kind: LegalPageKind;
}

const LEGAL_META: Record<
  LegalPageKind,
  {
    title: string;
    description: string;
    canonicalPath: string;
    eyebrow: string;
    heading: string;
    subtitle: string;
    effectiveDate: string;
  }
> = {
  privacy: {
    title: 'Privacy Policy | ABRACORE GLOBAL PRIVATE LIMITED',
    description:
      'Corporate Privacy Policy governing collection, processing, retention, and protection of business enquiry and partner data by ABRACORE GLOBAL PRIVATE LIMITED.',
    canonicalPath: '/privacy-policy',
    eyebrow: 'Corporate Governance & Legal',
    heading: 'Privacy Policy',
    subtitle:
      'How ABRACORE GLOBAL PRIVATE LIMITED collects, safeguards, and processes corporate enquiry and partner communications.',
    effectiveDate: '1 January 2026',
  },
  terms: {
    title: 'Terms & Conditions | ABRACORE GLOBAL PRIVATE LIMITED',
    description:
      'Corporate Terms and Conditions governing access to the ABRACORE GLOBAL PRIVATE LIMITED website, technical content, and commercial engagements.',
    canonicalPath: '/terms-and-conditions',
    eyebrow: 'Corporate Governance & Legal',
    heading: 'Terms & Conditions',
    subtitle:
      'Terms governing use of this corporate portal, technical documentation, and commercial service engagements.',
    effectiveDate: '1 January 2026',
  },
  cookies: {
    title: 'Cookie Policy | ABRACORE GLOBAL PRIVATE LIMITED',
    description:
      'Cookie Policy detailing strictly necessary session tokens and security controls used on the ABRACORE GLOBAL PRIVATE LIMITED website.',
    canonicalPath: '/cookie-policy',
    eyebrow: 'Corporate Governance & Legal',
    heading: 'Cookie Policy',
    subtitle:
      'Transparent disclosure of essential security, authentication, and operational cookies used across this portal.',
    effectiveDate: '1 January 2026',
  },
};

export function LegalPage({ kind }: LegalPageProps) {
  const meta = LEGAL_META[kind];

  return (
    <MotionConfig reducedMotion="user">
      <SubpageLayout
        title={meta.title}
        description={meta.description}
        canonicalPath={meta.canonicalPath}
        activeNav=""
        eyebrow={meta.eyebrow}
        heading={meta.heading}
        subtitle={meta.subtitle}
      >
        <section className="section-py-compact bg-[#FAF8F5]">
          <div className="container-fluid max-w-4xl">
            <div className="mb-5 flex flex-wrap gap-2">
              <Link
                to="/privacy-policy"
                className={`inline-flex min-h-[44px] items-center rounded-sm border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  kind === 'privacy'
                    ? 'border-[#0F233C] bg-[#0F233C] text-[#FAF8F5]'
                    : 'border-[#E5E2DC] bg-white text-[#0F233C] hover:border-[#C89D3C]'
                }`}
              >
                Privacy Policy
              </Link>
              <Link
                to="/terms-and-conditions"
                className={`inline-flex min-h-[44px] items-center rounded-sm border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  kind === 'terms'
                    ? 'border-[#0F233C] bg-[#0F233C] text-[#FAF8F5]'
                    : 'border-[#E5E2DC] bg-white text-[#0F233C] hover:border-[#C89D3C]'
                }`}
              >
                Terms &amp; Conditions
              </Link>
              <Link
                to="/cookie-policy"
                className={`inline-flex min-h-[44px] items-center rounded-sm border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  kind === 'cookies'
                    ? 'border-[#0F233C] bg-[#0F233C] text-[#FAF8F5]'
                    : 'border-[#E5E2DC] bg-white text-[#0F233C] hover:border-[#C89D3C]'
                }`}
              >
                Cookie Policy
              </Link>
            </div>
            <div className="rounded-sm border border-[#E5E2DC] bg-white p-5 sm:p-10">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E2DC] pb-5 text-xs text-[#3A3F4B]">
                <span>
                  <strong className="text-[#0F233C]">Entity:</strong> {COMPANY.name}
                </span>
                <span>
                  <strong className="text-[#0F233C]">Effective Date:</strong> {meta.effectiveDate}
                </span>
              </div>

              {kind === 'privacy' && (
                <div className="prose-measure mt-8 space-y-7 text-sm leading-relaxed text-[#3A3F4B] sm:text-[15px]">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-[#0F233C]">
                      1. Scope and Commitment
                    </h2>
                    <p className="mt-2">
                      {COMPANY.name} (&ldquo;Abracore Global&rdquo;, &ldquo;we&rdquo;,
                      &ldquo;our&rdquo;) is committed to protecting the confidentiality and integrity
                      of personal and corporate information submitted through {COMPANY.website}. This
                      Privacy Policy is aligned with applicable Indian data protection legislation,
                      including the Information Technology Act, 2000 and the Digital Personal Data
                      Protection Act, 2023.
                    </p>
                  </div>

                  <div>
                    <h2 className="font-display text-xl font-semibold text-[#0F233C]">
                      2. Information We Collect
                    </h2>
                    <p className="mt-2">
                      When you submit a business enquiry, request a training or audit proposal, or
                      initiate a technology partnership discussion, we collect the details you
                      voluntarily provide:
                      your full name, corporate email address, direct telephone number, company or
                      Public Sector Undertaking (PSU) name, selected business vertical, and project
                      scope description. To protect our portal against automated abuse and spam, we
                      also process a salted cryptographic hash (SHA-256) of your network IP address
                      and standard browser user-agent metadata for short-term rate limiting.
                    </p>
                  </div>

                  <div>
                    <h2 className="font-display text-xl font-semibold text-[#0F233C]">
                      3. Purpose of Processing
                    </h2>
                    <ul className="mt-2 list-disc space-y-1.5 pl-5">
                      <li>
                        Assigning a unique enquiry reference code and acknowledging receipt via
                        automated corporate email.
                      </li>
                      <li>
                        Evaluating safety training, safety culture transformation, HSE audit, or
                        digital safety enabler requirements and coordinating advisory responses.
                      </li>
                      <li>
                        Maintaining internal audit logs, lead progression records, and service
                        quality governance.
                      </li>
                      <li>
                        Preventing unauthorized access, automated bot submissions, and denial-of-service
                        abuse.
                      </li>
                    </ul>
                  </div>

                  <div>
                    <h2 className="font-display text-xl font-semibold text-[#0F233C]">
                      4. Data Security, Storage &amp; Third-Party Processors
                    </h2>
                    <p className="mt-2">
                      Submitted enquiries are transmitted over TLS-encrypted connections and stored in
                      access-restricted PostgreSQL infrastructure with Row Level Security (RLS)
                      enabled and no public client read access. Access is restricted exclusively to
                      authorized Abracore Global personnel authenticated via multi-factor capable
                      enterprise identity controls. We never sell, rent, or trade corporate contact
                      data to third-party marketers.
                    </p>
                  </div>

                  <div>
                    <h2 className="font-display text-xl font-semibold text-[#0F233C]">
                      5. Retention &amp; Your Rights
                    </h2>
                    <p className="mt-2">
                      We retain enquiry records only for as long as necessary to fulfil commercial
                      coordination, statutory compliance, or audit obligations. You may request
                      access, correction, or deletion of your personal contact details by writing to{' '}
                      <a
                        href={`mailto:${COMPANY.email}`}
                        className="font-semibold text-[#0F233C] underline decoration-[#C89D3C]"
                      >
                        {COMPANY.email}
                      </a>{' '}
                      and quoting your enquiry reference code.
                    </p>
                  </div>
                </div>
              )}

              {kind === 'terms' && (
                <div className="prose-measure mt-8 space-y-7 text-sm leading-relaxed text-[#3A3F4B] sm:text-[15px]">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-[#0F233C]">
                      1. Acceptance of Terms
                    </h2>
                    <p className="mt-2">
                      By accessing or using {COMPANY.website} (the &ldquo;Site&rdquo;), operated by{' '}
                      {COMPANY.name}, you agree to be bound by these Terms &amp; Conditions and all
                      applicable laws of the Republic of India. If you are accessing this Site on
                      behalf of an enterprise, industrial contractor, or Public Sector Undertaking, you
                      represent that you have authority to bind that entity.
                    </p>
                  </div>

                  <div>
                    <h2 className="font-display text-xl font-semibold text-[#0F233C]">
                      2. Informational Nature of Technical Content
                    </h2>
                    <p className="mt-2">
                      All programme descriptions, engagement architecture diagrams, regulatory
                      standard references (including OISD, ISO 45001, DGFASLI, PESO, and NFPA
                      frameworks), and safety technology outlines on this Site are provided for
                      corporate informational purposes only. They do not constitute a binding
                      technical specification, statutory certification, or commercial offer.
                    </p>
                  </div>

                  <div>
                    <h2 className="font-display text-xl font-semibold text-[#0F233C]">
                      3. Commercial Engagements &amp; Deliverables
                    </h2>
                    <p className="mt-2">
                      Every safety training programme, safety culture engagement, HSE audit,
                      technical advisory, software deployment, and safety equipment supply by{' '}
                      {COMPANY.name} is governed
                      exclusively by executed master services agreements, purchase orders, or
                      statements of work agreed in writing between the contracting parties.
                    </p>
                  </div>

                  <div>
                    <h2 className="font-display text-xl font-semibold text-[#0F233C]">
                      4. Intellectual Property
                    </h2>
                    <p className="mt-2">
                      All trademarks, corporate emblems, architectural diagrams, text, photography
                      curations, and software code published on this Site belong to {COMPANY.name} or
                      its respective licensors. No material may be reproduced, scraped, or
                      republished for commercial redistribution without prior written authorization.
                    </p>
                  </div>

                  <div>
                    <h2 className="font-display text-xl font-semibold text-[#0F233C]">
                      5. Acceptable Use &amp; Governing Law
                    </h2>
                    <p className="mt-2">
                      Users shall not probe, scan, or test the vulnerability of this Site, submit
                      automated spam payloads, or attempt unauthorized access to administrative
                      endpoints. These Terms are governed by the laws of India, and disputes shall
                      be subject to the exclusive jurisdiction of competent courts in New Delhi,
                      India.
                    </p>
                  </div>
                </div>
              )}

              {kind === 'cookies' && (
                <div className="prose-measure mt-8 space-y-7 text-sm leading-relaxed text-[#3A3F4B] sm:text-[15px]">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-[#0F233C]">
                      1. How Abracore Global Uses Cookies
                    </h2>
                    <p className="mt-2">
                      {COMPANY.name} keeps cookie usage minimal and strictly focused on security and
                      platform reliability. Public visitors browsing informational pages are not
                      tracked with third-party advertising or cross-site behavioral cookies.
                    </p>
                  </div>

                  <div>
                    <h2 className="font-display text-xl font-semibold text-[#0F233C]">
                      2. Categories of Cookies &amp; Storage
                    </h2>
                    <div className="mt-3 overflow-x-auto">
                      <table className="w-full border-collapse border border-[#E5E2DC] text-left text-xs">
                        <thead>
                          <tr className="bg-[#FAF8F5] text-[#0F233C]">
                            <th className="border border-[#E5E2DC] px-3 py-2.5 font-semibold">
                              Identifier
                            </th>
                            <th className="border border-[#E5E2DC] px-3 py-2.5 font-semibold">
                              Category
                            </th>
                            <th className="border border-[#E5E2DC] px-3 py-2.5 font-semibold">
                              Purpose &amp; Duration
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td className="border border-[#E5E2DC] px-3 py-2.5 font-mono text-[#0F233C]">
                              abracore_admin_session
                            </td>
                            <td className="border border-[#E5E2DC] px-3 py-2.5">
                              Strictly Necessary (Admin Only)
                            </td>
                            <td className="border border-[#E5E2DC] px-3 py-2.5">
                              HttpOnly, Secure session cookie issued solely when authorized
                              administrators sign into <code>/admin</code> (expires after 5 days or
                              logout).
                            </td>
                          </tr>
                          <tr>
                            <td className="border border-[#E5E2DC] px-3 py-2.5 font-mono text-[#0F233C]">
                              Turnstile / Anti-Bot Token
                            </td>
                            <td className="border border-[#E5E2DC] px-3 py-2.5">
                              Security &amp; Fraud Prevention
                            </td>
                            <td className="border border-[#E5E2DC] px-3 py-2.5">
                              When enabled on enquiry forms, verifies automated spam protection
                              challenges during submission.
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div>
                    <h2 className="font-display text-xl font-semibold text-[#0F233C]">
                      3. Managing Browser Cookies
                    </h2>
                    <p className="mt-2">
                      You may configure your browser to block or clear cookies at any time. Public
                      informational pages will continue operating normally with cookies disabled;
                      administrative authentication at <code>/admin</code> requires strictly
                      necessary session cookies or token storage. For questions, contact{' '}
                      <a
                        href={`mailto:${COMPANY.email}`}
                        className="font-semibold text-[#0F233C] underline decoration-[#C89D3C]"
                      >
                        {COMPANY.email}
                      </a>
                      .
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-10 flex flex-wrap items-center gap-4 border-t border-[#E5E2DC] pt-6 text-xs font-medium text-[#0F233C]">
                <Link to="/privacy-policy" className="hover:text-[#C89D3C]">
                  Privacy Policy
                </Link>
                <span className="text-[#E5E2DC]">|</span>
                <Link to="/terms-and-conditions" className="hover:text-[#C89D3C]">
                  Terms &amp; Conditions
                </Link>
                <span className="text-[#E5E2DC]">|</span>
                <Link to="/cookie-policy" className="hover:text-[#C89D3C]">
                  Cookie Policy
                </Link>
              </div>
            </div>
          </div>
        </section>
      </SubpageLayout>
    </MotionConfig>
  );
}
