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
              'linear-gradient(108deg, rgba(10, 25, 47, 0.94) 0%, rgba(15, 35, 60, 0.8) 50%, rgba(10, 25, 47, 0.6) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(680px circle at 82% 24%, rgba(14, 165, 233, 0.16), transparent 65%), radial-gradient(560px circle at 18% 82%, rgba(245, 196, 81, 0.11), transparent 65%)',
          }}
        />

        <svg
          aria-hidden="true"
          className="absolute inset-0 hidden h-full w-full opacity-25 sm:block"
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
          <path
            d="M 860 180 L 1080 180 L 1180 280 L 1360 280"
            fill="none"
            stroke="#06B6D4"
            strokeWidth="1.2"
            strokeOpacity="0.45"
            className={reducedMotion ? undefined : 'svg-signal-flow'}
          />
          <path
            d="M 940 520 L 1140 520 L 1220 420 L 1380 420"
            fill="none"
            stroke="#F5C451"
            strokeWidth="1.2"
            strokeOpacity="0.4"
            className={reducedMotion ? undefined : 'svg-signal-flow'}
          />
          <circle cx="1080" cy="180" r="3.5" fill="#06B6D4" />
          <circle cx="1180" cy="280" r="3.5" fill="#F5C451" />
          <circle cx="1140" cy="520" r="3.5" fill="#10B981" />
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
              className="mb-3.5 inline-flex max-w-full items-center gap-2 rounded-full border border-[#06B6D4]/30 bg-white/[0.06] px-3 py-1.5 text-[11px] font-medium text-[#D1D9E6] backdrop-blur-md sm:mb-4 sm:px-3.5 sm:text-xs"
            >
              <span className="h-2 w-2 shrink-0 rounded-full bg-[#10B981] shadow-[0_0_8px_#10B981]" />
              <span className="truncate">Safety Leadership • HSE Training • Safety Culture • Audits</span>
            </div>

            <h1
              data-hero-enter-left
              className="fluid-hero-title font-display font-semibold text-[#FAF8F5]"
            >
              <span>{HERO_CONTENT.headlinePrefix} </span>
              <span className="bg-gradient-to-r from-[#FAF8F5] via-[#F5C451] to-[#38BDF8] bg-clip-text text-transparent">
                {HERO_CONTENT.headlineHighlight}
              </span>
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

          {/* Right: Container-Adaptive Glassmorphic Command Card */}
          <div data-hero-fade className="md:col-span-5">
            <div className="@container relative overflow-hidden rounded-sm border border-white/15 bg-white/[0.06] p-4 shadow-[0_24px_60px_-20px_rgba(6,182,212,0.22)] backdrop-blur-md sm:p-6">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-0 h-5 w-5 border-l-2 border-t-2 border-[#06B6D4]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 right-0 h-5 w-5 border-b-2 border-r-2 border-[#F5C451]"
              />

              <div className="flex items-center justify-between gap-2 border-b border-white/15 pb-3">
                <div className="flex min-w-0 items-center gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#F5C451]" aria-hidden="true" />
                  <span className="truncate font-display text-[11px] font-semibold uppercase tracking-[0.12em] text-[#FAF8F5] sm:text-xs">
                    Abracore Command Overview
                  </span>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#10B981]/35 bg-[#10B981]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#6EE7B7]">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#10B981] opacity-75 motion-reduce:animate-none" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#10B981]" />
                  </span>
                  Active
                </span>
              </div>

              <div className="group relative mt-3.5 aspect-[16/9] overflow-hidden rounded-sm border border-white/15 bg-[#0A192F]">
                <img
                  src={HERO_CONTENT.image}
                  alt={HERO_CONTENT.imageAlt}
                  width={1280}
                  height={720}
                  className="img-vibrant h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(10, 25, 47, 0.88) 0%, rgba(10, 25, 47, 0.15) 60%, transparent 100%)',
                  }}
                />
                <div className="absolute inset-x-3 bottom-2.5 flex items-center justify-between gap-2 text-[11px] sm:text-xs">
                  <span className="truncate font-medium text-[#FAF8F5]">
                    OISD • Safety Culture • HSE Assurance
                  </span>
                  <span className="shrink-0 font-mono text-[10px] text-[#38BDF8] sm:text-[11px]">
                    PAN-INDIA
                  </span>
                </div>
              </div>

              <dl className="mt-3.5 grid grid-cols-2 gap-2.5 sm:gap-3">
                {HERO_CONTENT.commandMetrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-sm border border-white/12 bg-white/[0.04] p-2.5 transition-colors duration-200 hover:border-[#E5A93B]/45 sm:p-3"
                  >
                    <dt className="font-display text-xl font-bold text-[#F5C451] @xs:text-2xl">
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
