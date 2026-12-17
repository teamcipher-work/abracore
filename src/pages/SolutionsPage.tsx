import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionConfig } from 'motion/react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { SubpageLayout } from '../components/SubpageLayout';
import { BUSINESS_VERTICALS, type InquiryType } from '../data/abracoreContent';

gsap.registerPlugin(ScrollTrigger);

const VERTICAL_TO_INQUIRY: Record<string, InquiryType> = {
  'vertical-training': 'Training & Capacity Building',
  'vertical-culture': 'Safety Culture Transformation',
  'vertical-audits': 'Safety Audits & HSE Assurance',
  'vertical-solutions': 'Engineering & EPC',
};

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
        title="Training, Safety Culture, Audits & Solutions | ABRACORE GLOBAL"
        description="Explore Abracore Global's core pillars: Training & Capacity Building, Safety Culture Assessment & Transformation, Safety Audits & HSE Assurance, and Engineering Solutions."
        canonicalPath="/solutions"
        activeNav="/solutions"
        eyebrow="Training & Solutions"
        heading="Training, Safety Culture, Audits & Integrated Solutions"
        subtitle="Building safety leadership, transforming organisational safety culture, delivering independent HSE assurance, and enabling engineering & safety technology excellence."
      >
        <section className="section-py bg-[#FAF8F5]">
          <div className="container-fluid space-y-10 sm:space-y-12">
            {BUSINESS_VERTICALS.map((vertical) => {
              const photoIdx = gallerySelection[vertical.id] ?? 0;
              const activePhoto = vertical.gallery[photoIdx] ?? vertical.gallery[0];

              return (
                <article
                  key={vertical.id}
                  id={vertical.id}
                  className="@container grid grid-cols-1 overflow-hidden rounded-sm border border-[#E5E2DC] bg-white shadow-sm lg:grid-cols-12"
                >
                  <div className="flex flex-col bg-[#0F233C] lg:col-span-5">
                    <div className="relative aspect-[16/10] w-full flex-1 overflow-hidden lg:min-h-[300px]">
                      <img
                        src={activePhoto?.image ?? vertical.image}
                        alt={activePhoto?.alt ?? vertical.imageAlt}
                        width={1280}
                        height={800}
                        className="img-vibrant h-full w-full object-cover object-center"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0F233C]/85 via-[#0F233C]/20 to-transparent" />
                      <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2 text-[#FAF8F5]">
                        <span className="rounded-sm border border-[#C89D3C]/60 bg-[#0F233C]/90 px-2.5 py-1 font-mono text-xs font-semibold text-[#F5C451]">
                          PILLAR {vertical.index} ({vertical.letter})
                        </span>
                        <span className="text-xs font-medium text-[#D1D9E6]">
                          {activePhoto?.label ?? vertical.standardFocus}
                        </span>
                      </div>
                    </div>

                    {vertical.gallery.length > 1 && (
                      <div className="grid grid-cols-3 gap-1.5 border-t border-white/10 bg-[#0A192F] p-2.5">
                        {vertical.gallery.slice(0, 6).map((item, gIdx) => {
                          const isCurrent = gIdx === photoIdx;
                          return (
                            <button
                              key={item.image}
                              type="button"
                              onClick={() =>
                                setGallerySelection((prev) => ({ ...prev, [vertical.id]: gIdx }))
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
                        {vertical.title}
                      </h2>
                      <div className="mt-3 h-[2px] w-12 bg-[#C89D3C]" />
                      <p className="mt-3 text-sm font-semibold text-[#0F233C] sm:text-base">
                        {vertical.tagline}
                      </p>
                      <p className="prose-measure mt-3 text-[15px] leading-relaxed text-[#3A3F4B] sm:text-base">
                        {vertical.summary}
                      </p>
                      {vertical.approachNote && (
                        <p className="prose-measure mt-3 rounded-sm border border-[#E5E2DC] border-l-4 border-l-[#E5A93B] bg-[#FAF8F5] px-4 py-2.5 text-sm font-medium text-[#0F233C]">
                          {vertical.approachNote}
                        </p>
                      )}

                      <h3 className="mt-6 text-xs font-semibold uppercase tracking-wider text-[#0F233C]">
                        Core Capabilities &amp; Deliverables
                      </h3>
                      <ul className="mt-3 grid grid-cols-1 gap-2.5 @lg:grid-cols-2">
                        {vertical.services.map((service) => (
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
                    </div>

                    <div className="mt-8 border-t border-[#E5E2DC] pt-5">
                      <button
                        type="button"
                        onClick={() => handleEnquireVertical(vertical.id, vertical.title)}
                        className="btn-gold-sheen inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-sm px-5 py-2.5 text-sm font-semibold text-[#0F233C] sm:w-auto"
                      >
                        <span>Request {vertical.shortLabel} Proposal</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </SubpageLayout>
    </MotionConfig>
  );
}
