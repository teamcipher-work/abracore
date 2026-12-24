import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionConfig } from 'motion/react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { SubpageLayout } from '../components/SubpageLayout';
import {
  SAFETY_CULTURE_METHODOLOGY,
  SPECIALISED_PRACTICES,
  type InquiryType,
} from '../data/abracoreContent';

gsap.registerPlugin(ScrollTrigger);

const VERTICAL_TO_INQUIRY: Record<string, InquiryType> = {
  'practice-training': 'Safety Training & Capacity Building',
  'practice-culture': 'Safety Culture Assessment & Transformation (BBS)',
  'practice-audits': 'Safety Audits & HSE Assurance',
  'practice-consulting': 'Executive Safety Leadership Workshops',
  'vertical-enablers': 'Safety Technology & Digital Enablers',
  'vertical-advisory': 'Select Technical Advisory & Other Enquiries',
};

const CTA_LABEL_MAP: Record<string, string> = {
  'practice-training': 'Request Training Programme Proposal',
  'practice-culture': 'Request Safety Culture Proposal',
  'practice-audits': 'Request HSE Audit Proposal',
};

const HSE_CONSULTING_SERVICES = [
  'Safety Management System (SMS) development and governance',
  'Process Safety Management (PSM) & HAZOP support',
  'Risk assessment, hazard identification & operational controls',
  'Compliance and safety performance evaluation',
];

const COMPLEMENTARY_ENABLERS = [
  {
    id: 'vertical-enablers',
    title: 'Safety Technology & Digitalisation',
    summary:
      'AI-enabled safety monitoring, IoT-based safety alerts, drone inspection support, and Digital Safety Management Systems (SMS) that reinforce workforce visibility.',
  },
  {
    id: 'vertical-enablers',
    title: 'Safety Equipment & Global Representation',
    summary:
      'Connecting Indian industrial facilities with globally proven fire detection, gas monitoring, and specialised workplace safety technologies.',
  },
  {
    id: 'vertical-advisory',
    title: 'Select Technical & Project Advisory',
    summary:
      'Alongside its core training, safety culture, and audit engagements, Abracore provides select technical advisory and safety-aligned project coordination support.',
  },
];

export function SolutionsPage() {
  const navigate = useNavigate();
  const [gallerySelection, setGallerySelection] = useState<Record<string, number>>({});

  useEffect(() => {
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 80);
    return () => window.clearTimeout(t);
  }, []);

  const handleEnquireVertical = (verticalId: string, title: string) => {
    const inquiryType = VERTICAL_TO_INQUIRY[verticalId] || 'General Enquiry';
    navigate('/contact', {
      state: {
        prefill: {
          inquiryType,
          message: `We would like to discuss ${title} requirements for our industrial facility.`,
          nonce: Date.now(),
        },
      },
    });
  };

  return (
    <MotionConfig reducedMotion="user">
      <SubpageLayout
        title="Our Solutions | ABRACORE GLOBAL"
        description="Explore Abracore Global's flagship Safety Training & Capacity Building (13 modules), 5-Step Safety Culture Transformation (BBS), Independent HSE Audits (11 services), and HSE Consulting—supported by digital safety enablers and select technical advisory."
        canonicalPath="/solutions"
        activeNav="/solutions"
        eyebrow="Our Solutions"
        heading="Safety Training, Safety Culture & HSE Assurance"
        subtitle="Led by customised HSE training, behaviour-based safety culture transformation, leadership workshops, and independent safety audits—supported by digital safety enablers and select technical advisory."
      >
        <section className="section-py bg-[#FAF8F5]">
          <div className="container-fluid space-y-10 sm:space-y-12">
            {SPECIALISED_PRACTICES.map((practice) => {
              const photoIdx = gallerySelection[practice.id] ?? 0;
              const activePhoto = practice.gallery[photoIdx] ?? practice.gallery[0];
              const ctaLabel =
                CTA_LABEL_MAP[practice.id] || `Request ${practice.shortLabel} Proposal`;

              return (
                <article
                  key={practice.id}
                  id={practice.id}
                  className="@container grid grid-cols-1 overflow-hidden rounded-sm border border-[#E5E2DC] bg-white shadow-sm lg:grid-cols-12"
                >
                  <div className="flex flex-col bg-[#0F233C] lg:col-span-5">
                    <div className="relative aspect-[16/10] w-full flex-1 overflow-hidden lg:min-h-[300px]">
                      <img
                        src={activePhoto?.image ?? practice.image}
                        alt={activePhoto?.alt ?? practice.imageAlt}
                        width={1280}
                        height={800}
                        className="img-vibrant h-full w-full object-cover object-center"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0F233C]/85 via-[#0F233C]/20 to-transparent" />
                      <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 text-[#FAF8F5]">
                        <span className="rounded-sm border border-[#C89D3C]/60 bg-[#0F233C]/90 px-2.5 py-1 font-mono text-xs font-semibold text-[#F5C451]">
                          FLAGSHIP {practice.index}
                        </span>
                        <span className="text-xs font-medium text-[#D1D9E6]">
                          {activePhoto?.label ?? practice.standardFocus}
                        </span>
                      </div>
                    </div>

                    {practice.gallery.length > 1 && (
                      <div className="grid grid-cols-3 gap-1.5 border-t border-white/10 bg-[#0A192F] p-2.5">
                        {practice.gallery.slice(0, 6).map((item, gIdx) => {
                          const isCurrent = gIdx === photoIdx;
                          return (
                            <button
                              key={item.image}
                              type="button"
                              onClick={() =>
                                setGallerySelection((prev) => ({ ...prev, [practice.id]: gIdx }))
                              }
                              className={`min-h-[44px] cursor-pointer overflow-hidden rounded-[2px] border p-1 text-left transition-colors ${
                                isCurrent
                                  ? 'border-[#F5C451] bg-[#173152] text-[#FAF8F5]'
                                  : 'border-white/10 bg-white/[0.03] text-[#D1D9E6] hover:border-white/30'
                              }`}
                            >
                              <span className="block truncate text-[11px] font-medium">
                                {item.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col justify-between p-5 sm:p-8 lg:col-span-7 lg:p-10">
                    <div>
                      <h2 className="fluid-h3 font-display font-bold text-[#181A1F]">
                        {practice.index}. {practice.title}
                      </h2>
                      <div className="mt-3 h-[2px] w-12 bg-[#C89D3C]" />
                      <p className="mt-3 text-sm font-semibold text-[#0F233C] sm:text-base">
                        {practice.tagline}
                      </p>
                      <p className="prose-measure mt-3 text-[15px] leading-relaxed text-[#3A3F4B] sm:text-base">
                        {practice.summary}
                      </p>
                      {practice.approachNote && (
                        <p className="prose-measure mt-3 rounded-sm border border-[#E5E2DC] border-l-4 border-l-[#E5A93B] bg-[#FAF8F5] px-4 py-2.5 text-sm font-medium text-[#0F233C]">
                          {practice.approachNote}
                        </p>
                      )}

                      <h3 className="mt-6 text-xs font-semibold uppercase tracking-wider text-[#0F233C]">
                        Key Services &amp; Focus Areas
                      </h3>
                      <ul className="mt-3 grid grid-cols-1 gap-2.5 @lg:grid-cols-2">
                        {practice.services.map((service) => (
                          <li
                            key={service}
                            className="flex items-start gap-2.5 text-sm text-[#3A3F4B]"
                          >
                            <CheckCircle2
                              className="mt-0.5 h-4 w-4 shrink-0 text-[#C89D3C]"
                              aria-hidden="true"
                            />
                            <span>{service}</span>
                          </li>
                        ))}
                      </ul>

                      {practice.id === 'practice-culture' && (
                        <div className="mt-6 border-t border-[#E5E2DC] pt-5">
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#0F233C]">
                            5-Step Safety Culture Methodology
                          </h3>
                          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-5">
                            {SAFETY_CULTURE_METHODOLOGY.map((stage) => (
                              <div
                                key={stage.step}
                                className="rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] p-3"
                              >
                                <div className="font-mono text-[11px] font-semibold text-[#B45309]">
                                  {stage.step}
                                </div>
                                <div className="mt-0.5 font-display text-sm font-bold text-[#0F233C]">
                                  {stage.title}
                                </div>
                                <p className="mt-1 text-xs leading-relaxed text-[#3A3F4B]">
                                  {stage.description}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="mt-8 border-t border-[#E5E2DC] pt-5">
                      <button
                        type="button"
                        onClick={() => handleEnquireVertical(practice.id, practice.title)}
                        className="btn-gold-sheen inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-sm px-5 py-2.5 text-sm font-semibold text-[#0F233C] sm:w-auto"
                      >
                        <span>{ctaLabel}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}

            {/* 04. HSE & Safety Consulting */}
            <article
              id="practice-consulting"
              className="rounded-sm border border-[#E5E2DC] bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                <div className="max-w-3xl">
                  <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#B45309]">
                    Core Advisory 04
                  </span>
                  <h2 className="fluid-h3 mt-1 font-display font-bold text-[#181A1F]">
                    04. HSE &amp; Safety Consulting
                  </h2>
                  <p className="prose-measure mt-2 text-sm leading-relaxed text-[#3A3F4B] sm:text-base">
                    Strengthening Safety Management Systems (SMS), Process Safety Management (PSM),
                    hazard identification, and regulatory governance across industrial operations.
                  </p>
                  <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {HSE_CONSULTING_SERVICES.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm text-[#3A3F4B]">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#C89D3C]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      handleEnquireVertical('practice-consulting', 'HSE & Safety Consulting')
                    }
                    className="btn-gold-sheen inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-sm px-5 py-2.5 text-sm font-semibold text-[#0F233C] lg:w-auto"
                  >
                    <span>Request HSE Consulting Proposal</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>

            {/* Compact Secondary Section: Complementary Safety Enablers & Technical Support */}
            <div className="border-t border-[#E5E2DC] pt-10">
              <div className="max-w-3xl">
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#3A3F4B]">
                  Supporting Capabilities
                </p>
                <h2 className="fluid-h3 mt-2 font-display font-bold text-[#181A1F]">
                  Complementary Safety Enablers &amp; Technical Support
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#3A3F4B]">
                  Secondary digital safety tools, fire &amp; gas detection representation, and select
                  technical advisory that reinforce our primary safety training, culture, and audit
                  engagements.
                </p>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
                {COMPLEMENTARY_ENABLERS.map((item) => (
                  <article
                    key={item.title}
                    className="flex flex-col justify-between rounded-sm border border-[#E5E2DC] bg-white p-5"
                  >
                    <div>
                      <h3 className="font-display text-base font-bold text-[#0F233C]">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#3A3F4B]">{item.summary}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleEnquireVertical(item.id, item.title)}
                      className="mt-4 inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#0F233C] transition-colors hover:text-[#B45309]"
                    >
                      <span>Enquire</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>
      </SubpageLayout>
    </MotionConfig>
  );
}
