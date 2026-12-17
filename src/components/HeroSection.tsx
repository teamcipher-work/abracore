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
    const durationMs = 1100;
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
    }, 650);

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
      className="relative flex min-h-[100dvh] flex-col justify-between overflow-x-clip bg-[#0A192F] text-[#FAF8F5] [clip-path:inset(0)]"
    >
      {/* Fixed Viewport-Stationary Ambient Industrial Media & Blueprint Network (clipped inside #home) */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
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

        {/* Directional atmospheric navy gradient + subtle cyan/gold radial spotlights */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(108deg, rgba(10, 25, 47, 0.94) 0%, rgba(15, 35, 60, 0.78) 48%, rgba(10, 25, 47, 0.56) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(680px circle at 82% 24%, rgba(14, 165, 233, 0.16), transparent 65%), radial-gradient(560px circle at 18% 82%, rgba(245, 196, 81, 0.11), transparent 65%)',
          }}
        />

        {/* Subtle Architectural Blueprint Grid & Glowing Telemetry Nodes */}
        <svg
          aria-hidden="true"
          className="absolute inset-0 h-full w-full opacity-25"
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
          className="absolute inset-x-0 bottom-0 h-44"
          style={{
            background: 'linear-gradient(to top, rgba(10, 25, 47, 0.96) 0%, transparent 100%)',
          }}
        />
      </div>

      {/* Foreground Content (Choreographed via App Intro Timeline) */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between px-4 pb-6 pt-20 sm:px-6 sm:pb-8 sm:pt-24 lg:px-10 lg:pb-10 lg:pt-24">
        <div className="my-auto grid grid-cols-1 items-center gap-10 py-2 lg:grid-cols-12 lg:gap-12">
          {/* Left 7 Cols: Headline, Value Narrative & Primary CTAs */}
          <div className="lg:col-span-7">
            <div
              data-hero-enter-left
              className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#06B6D4]/30 bg-white/[0.06] px-3.5 py-1.5 text-xs font-medium text-[#D1D9E6] backdrop-blur-md"
            >
              <span className="h-2 w-2 rounded-full bg-[#10B981] shadow-[0_0_8px_#10B981]" />
              <span>Safety Leadership • HSE Training • Safety Culture • Audits</span>
            </div>

            <h1
              data-hero-enter-left
              className="font-display text-[1.95rem] font-semibold leading-[1.08] tracking-[-0.025em] text-[#FAF8F5] sm:text-5xl lg:text-[3.35rem] xl:text-[3.85rem]"
            >
              <span>{HERO_CONTENT.headlinePrefix} </span>
              <span className="bg-gradient-to-r from-[#FAF8F5] via-[#F5C451] to-[#38BDF8] bg-clip-text text-transparent">
                {HERO_CONTENT.headlineHighlight}
              </span>
            </h1>

            <p
              data-hero-enter-left
              className="mt-4 max-w-2xl border-l-2 border-[#E5A93B] pl-4 text-sm font-medium leading-relaxed text-[#FAF8F5] sm:mt-6 sm:text-lg"
            >
              {COMPANY.tagline}
            </p>

            <p
              data-hero-enter-left
              className="mt-3.5 max-w-2xl text-sm leading-relaxed text-[#D1D9E6] sm:mt-5 sm:text-base"
            >
              {HERO_CONTENT.description}
            </p>
            <p
              data-hero-enter-left
              className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#D1D9E6]/90 sm:mt-3 sm:text-base"
            >
              {HERO_CONTENT.subDescription}
            </p>

            <div data-hero-fade className="mt-6 flex flex-wrap items-center gap-3.5 sm:mt-7 sm:gap-4">
              <MagneticButton
                href="#solutions"
                variant="gold"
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
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('#contact');
                }}
              >
                <span>Contact Us</span>
              </MagneticButton>
            </div>
          </div>

          {/* Right 5 Cols: Glassmorphic Command Card */}
          <div data-hero-fade className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-sm border border-white/15 bg-white/[0.06] p-5 shadow-[0_24px_60px_-20px_rgba(6,182,212,0.22)] backdrop-blur-md sm:p-6">
              {/* Glowing Corner Accents */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-0 h-5 w-5 border-l-2 border-t-2 border-[#06B6D4]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 right-0 h-5 w-5 border-b-2 border-r-2 border-[#F5C451]"
              />

              {/* Command Card Header */}
              <div className="flex items-center justify-between border-b border-white/15 pb-3.5">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-4 w-4 text-[#F5C451]" aria-hidden="true" />
                  <span className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF8F5]">
                    Abracore Command Overview
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/35 bg-[#10B981]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#6EE7B7]">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#10B981] opacity-75 motion-reduce:animate-none" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#10B981]" />
                  </span>
                  Active
                </span>
              </div>

              {/* Client Aerial Refinery Highlight Thumbnail */}
              <div className="group relative mt-4 aspect-[16/9] overflow-hidden rounded-sm border border-white/15 bg-[#0A192F]">
                <img
                  src={HERO_CONTENT.image}
                  alt={HERO_CONTENT.imageAlt}
                  className="img-vibrant h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(10, 25, 47, 0.88) 0%, rgba(10, 25, 47, 0.15) 60%, transparent 100%)',
                  }}
                />
                <div className="absolute inset-x-3.5 bottom-3 flex items-center justify-between text-xs">
                  <span className="font-medium text-[#FAF8F5]">
                    OISD • Safety Culture • HSE Assurance
                  </span>
                  <span className="font-mono text-[11px] text-[#38BDF8]">PAN-INDIA</span>
                </div>
              </div>

              {/* Animated Count-Up KPIs */}
              <dl className="mt-4 grid grid-cols-2 gap-3">
                {HERO_CONTENT.commandMetrics.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-sm border border-white/12 bg-white/[0.04] p-3 transition-colors duration-200 hover:border-[#E5A93B]/45"
                  >
                    <dt className="font-display text-2xl font-bold text-[#F5C451]">
                      <CountUpNumber target={metric.value} suffix={metric.suffix} />
                    </dt>
                    <dd className="mt-1 text-xs leading-snug text-[#D1D9E6]">{metric.label}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        {/* Bottom Commitment Strip */}
        <div data-hero-fade className="mt-6 border-t border-white/15 pt-5 sm:pt-6">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <span className="font-display text-sm font-semibold text-[#FAF8F5]">
              Our Commitment
            </span>
            <ul className="flex flex-wrap gap-x-8 gap-y-2">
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
