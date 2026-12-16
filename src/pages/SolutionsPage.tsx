import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionConfig } from 'motion/react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { SubpageLayout } from '../components/SubpageLayout';
import { BUSINESS_VERTICALS, type InquiryType } from '../data/abracoreContent';

gsap.registerPlugin(ScrollTrigger);

const VERTICAL_TO_INQUIRY: Record<string, InquiryType> = {
  'vertical-hse': 'HSE & Safety Consulting',
  'vertical-epc': 'Engineering & EPC',
  'vertical-digital': 'Safety Tech / Digitalisation',
  'vertical-products': 'Product Sourcing & OEM Partnership',
};

export function SolutionsPage() {
  const navigate = useNavigate();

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
        title="Our Solutions — HSE, Engineering, Technology & Products | ABRACORE GLOBAL"
        description="Explore Abracore Global's four integrated business verticals: HSE & Safety Consulting, Engineering & EPC Solutions, Safety Technology & Digitalisation, and Industrial Products & OEM Representation."
        canonicalPath="/solutions"
        activeNav="/solutions"
        eyebrow="Our Solutions"
        heading="Four Integrated Industrial Verticals"
        subtitle="Comprehensive support spanning HSE compliance, multidisciplinary EPC coordination, AI/IoT safety digitalisation, and certified OEM product representation."
      >
        <section className="bg-[#FAF8F5] py-16 sm:py-24">
          <div className="mx-auto max-w-[1440px] space-y-12 px-4 sm:px-6 lg:px-10">
            {BUSINESS_VERTICALS.map((vertical) => (
              <article
                key={vertical.id}
                id={vertical.id}
                className="grid grid-cols-1 overflow-hidden rounded-sm border border-[#E5E2DC] bg-white lg:grid-cols-12"
              >
                <div className="relative min-h-[260px] bg-[#0F233C] lg:col-span-5">
                  <img
                    src={vertical.image}
                    alt={vertical.imageAlt}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F233C]/80 via-[#0F233C]/20 to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-[#FAF8F5]">
                    <span className="rounded-sm border border-[#C89D3C]/60 bg-[#0F233C]/90 px-2.5 py-1 font-mono text-xs font-semibold text-[#C89D3C]">
                      VERTICAL {vertical.index} ({vertical.letter})
                    </span>
                    <span className="text-xs font-medium text-[#D1D9E6]">
                      {vertical.standardFocus}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7 lg:p-10">
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-[#181A1F] sm:text-3xl">
                      {vertical.title}
                    </h2>
                    <div className="mt-3 h-[2px] w-12 bg-[#C89D3C]" />
                    <p className="mt-4 text-base leading-relaxed text-[#3A3F4B]">
                      {vertical.summary}
                    </p>

                    <h3 className="mt-6 text-xs font-semibold uppercase tracking-wider text-[#0F233C]">
                      Core Capabilities &amp; Deliverables
                    </h3>
                    <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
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
                      className="btn-gold-sheen inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-sm px-5 py-2.5 text-sm font-semibold text-[#0F233C]"
                    >
                      <span>Request {vertical.shortLabel} Proposal</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </SubpageLayout>
    </MotionConfig>
  );
}
