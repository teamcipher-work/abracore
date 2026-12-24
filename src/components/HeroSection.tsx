"use client";

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { COMPANY, HERO_CONTENT } from '../data/abracoreContent';
import { prefersReducedMotion } from '../utils/motion';
import { MagneticButton } from './motion/MagneticButton';

interface HeroSectionProps {
  onNavigate: (href: string) => void;
}

function CountUpNumber({ target, suffix }: { target: number; suffix: string }) {
  const reduced = prefersReducedMotion();
  const [val, setVal] = useState(reduced ? target : 0);

  useEffect(() => {
    if (reduced) {
      setVal(target);
      return;
    }

    let rafId = 0;
    const durationMs = 1000;
    const startTime = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setVal(Math.round(eased * target));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const delayTimer = window.setTimeout(() => {
      rafId = window.requestAnimationFrame(tick);
    }, 300);

    return () => {
      window.clearTimeout(delayTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [target, reduced]);

  return (
    <span className="tabular-nums">
      {val}
      {suffix}
    </span>
  );
}

export function HeroSection({ onNavigate }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const reducedMotion = prefersReducedMotion();

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative flex min-h-[100dvh] flex-col justify-between overflow-hidden bg-[#0A192F] text-[#FAF8F5]"
    >
      {/* Contained Ambient Industrial Media & Blueprint Network */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {!reducedMotion && !videoFailed ? (
          <video
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            poster={HERO_CONTENT.image}
            onError={() => setVideoFailed(true)}
            aria-hidden="true"
            className="img-vibrant absolute inset-0 h-full w-full object-cover object-center opacity-80"
          >
            <source src={HERO_CONTENT.video} type="video/mp4" />
          </video>
        ) : (
          <img
            src={HERO_CONTENT.image}
            alt={HERO_CONTENT.imageAlt}
            className="img-vibrant absolute inset-0 h-full w-full object-cover object-center opacity-80"
          />
        )}

        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(108deg, rgba(11, 25, 44, 0.94) 0%, rgba(15, 35, 60, 0.84) 55%, rgba(11, 25, 44, 0.72) 100%)',
          }}
        />

        <svg
          aria-hidden="true"
          className="absolute inset-0 hidden h-full w-full opacity-20 sm:block"
          preserveAspectRatio="none"
          viewBox="0 0 1440 860"
        >
          <defs>
            <pattern id="hero-blueprint-grid" width="72" height="72" patternUnits="userSpaceOnUse">
              <path
                d="M 72 0 L 0 0 0 72"
                fill="none"
                stroke="rgba(209, 217, 230, 0.14)"
                strokeWidth="0.75"
              />
            </pattern>
          </defs>
          <rect width="1440" height="860" fill="url(#hero-blueprint-grid)" />
        </svg>

        <div
          className="absolute inset-x-0 bottom-0 h-40"
          style={{
            background: 'linear-gradient(to top, rgba(10, 25, 47, 0.96) 0%, transparent 100%)',
          }}
        />
      </div>

      {/* Foreground Content */}
      <div className="container-fluid relative z-10 flex flex-1 flex-col justify-between pt-[calc(65px+clamp(1.25rem,3vh,2.5rem))] pb-[max(1.5rem,env(safe-area-inset-bottom))] pl-[max(var(--space-container),env(safe-area-inset-left))] pr-[max(var(--space-container),env(safe-area-inset-right))]">
        <div className="my-auto grid grid-cols-1 items-center gap-8 py-2 md:grid-cols-12 md:gap-8 lg:gap-12">
          {/* Left Narrative & Primary CTAs */}
          <div className="md:col-span-7">
            <div
              data-hero-enter-left
              className="mb-4 inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E5C168] sm:mb-5 sm:text-xs"
            >
              <span className="h-[1px] w-6 bg-[#C89D3C]" aria-hidden="true" />
              <span>Safety Training &middot; Safety Culture &middot; HSE Assurance</span>
            </div>

            <h1
              data-hero-enter-left
              className="fluid-hero-title font-display font-semibold text-[#FAF8F5]"
            >
              <span>{HERO_CONTENT.headlinePrefix} </span>
              <span className="text-[#E5C168]">{HERO_CONTENT.headlineHighlight}</span>
            </h1>

            <p
              data-hero-enter-left
              className="prose-measure mt-4 border-l-2 border-[#E5A93B] pl-3.5 text-sm font-medium leading-relaxed text-[#FAF8F5] sm:mt-5 sm:pl-4 sm:text-base lg:text-lg"
            >
              {COMPANY.tagline}
            </p>

            <p
              data-hero-enter-left
              className="prose-measure mt-3 text-sm leading-relaxed text-[#D1D9E6] sm:mt-4 sm:text-base"
            >
              {HERO_CONTENT.description}
            </p>
            <p
              data-hero-enter-left
              className="prose-measure mt-2.5 hidden text-sm leading-relaxed text-[#D1D9E6]/90 sm:block sm:text-base"
            >
              {HERO_CONTENT.subDescription}
            </p>

            <div
              data-hero-fade
              className="mt-5 flex flex-col gap-3 min-[420px]:flex-row min-[420px]:flex-wrap sm:mt-7 sm:gap-4"
            >
              <MagneticButton
                href="#solutions"
                variant="gold"
                className="w-full min-[420px]:w-auto"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('#solutions');
                }}
              >
                <span>Explore Our Solutions</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </MagneticButton>
              <MagneticButton
                href="#contact"
                variant="navyOutline"
                className="w-full min-[420px]:w-auto"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('#contact');
                }}
              >
                <span>Contact Us</span>
              </MagneticButton>
            </div>
          </div>

          {/* Right: Editorial Executive Brief Card */}
          <div data-hero-fade className="md:col-span-5">
            <div className="@container relative overflow-hidden rounded-sm border border-white/12 bg-[#0F233C]/80 p-4 shadow-2xl backdrop-blur-md sm:p-6">
              <div className="flex items-center justify-between gap-2 border-b border-white/12 pb-3">
                <div className="flex min-w-0 items-center gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#C89D3C]" aria-hidden="true" />
                  <span className="truncate font-display text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FAF8F5] sm:text-xs">
                    Executive Assurance Brief
                  </span>
                </div>
                <span className="shrink-0 font-mono text-[10px] uppercase tracking-widest text-[#E5C168]">
                  PAN-INDIA
                </span>
              </div>

              <div className="group relative mt-3.5 aspect-[16/9] overflow-hidden rounded-sm border border-white/12 bg-[#0B192C]">
                <img
                  src={HERO_CONTENT.image}
                  alt={HERO_CONTENT.imageAlt}
                  width={1280}
                  height={720}
                  fetchPriority="high"
                  decoding="async"
                  className="img-vibrant h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.02]"
                />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(11, 25, 44, 0.88) 0%, rgba(11, 25, 44, 0.15) 60%, transparent 100%)',
                  }}
                />
                <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between gap-2 text-[11px] sm:text-xs">
                  <span className="truncate font-medium text-[#FAF8F5]">
                    Safety Training &middot; Culture Transformation &middot; HSE Assurance
                  </span>
                </div>
              </div>

              <dl className="mt-3.5 grid grid-cols-2 gap-2.5 sm:gap-3">
                {HERO_CONTENT.commandMetrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-sm border border-white/10 bg-white/[0.03] p-2.5 transition-colors duration-200 hover:border-[#C89D3C]/45 sm:p-3"
                  >
                    <dt className="font-display text-xl font-bold tabular-nums text-[#E5C168] @xs:text-2xl">
                      <CountUpNumber target={metric.value} suffix={metric.suffix} />
                    </dt>
                    <dd className="mt-1 text-[11px] leading-snug text-[#D1D9E6] sm:text-xs">
                      {metric.label}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        {/* Bottom Commitment Strip */}
        <div data-hero-fade className="mt-5 border-t border-white/15 pt-4 sm:mt-6 sm:pt-5">
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
            <span className="font-display text-xs font-semibold uppercase tracking-wider text-[#F5C451] sm:text-sm sm:normal-case sm:tracking-normal sm:text-[#FAF8F5]">
              Our Commitment
            </span>
            <ul className="grid grid-cols-1 gap-x-6 gap-y-1.5 min-[420px]:grid-cols-2 sm:flex sm:flex-wrap sm:gap-x-8 sm:gap-y-2">
              {HERO_CONTENT.commitments.map((item) => (
                <motion.li
                  key={item}
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  className="flex items-center gap-2 text-xs text-[#D1D9E6] transition-colors duration-200 hover:text-[#FAF8F5] sm:text-sm"
                >
                  <Check className="h-4 w-4 shrink-0 text-[#F5C451]" aria-hidden="true" />
                  <span>{item}</span>
                </motion.li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
