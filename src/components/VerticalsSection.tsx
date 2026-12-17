"use client";

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { BUSINESS_VERTICALS } from '../data/abracoreContent';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useSectionReveal } from '../hooks/useSectionReveal';
import { prefersReducedMotion } from '../utils/motion';
import { PerimeterFillButton } from './PerimeterFillButton';
import { SplitText } from './motion/SplitText';
import { ScrollHighlightText } from './motion/ScrollHighlightText';

gsap.registerPlugin(ScrollTrigger);

interface VerticalsSectionProps {
  onNavigate: (href: string, offset?: number) => void;
}

export function VerticalsSection({ onNavigate }: VerticalsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRailRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [gallerySelection, setGallerySelection] = useState<Record<string, number>>({});
  const isDesktop = useMediaQuery('(min-width: 1024px)');

  useSectionReveal(sectionRef);

  useEffect(() => {
    if (!isDesktop || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      if (!trackRef.current) return;

      const firstCard = document.getElementById(BUSINESS_VERTICALS[0].id);
      const lastCard = document.getElementById(
        BUSINESS_VERTICALS[BUSINESS_VERTICALS.length - 1].id
      );

      const targetFocusViewport = () =>
        `top ${((258 / window.innerHeight) * 100).toFixed(2)}%`;

      if (progressRailRef.current && firstCard && lastCard) {
        gsap.fromTo(
          progressRailRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: firstCard,
              start: targetFocusViewport,
              endTrigger: lastCard,
              end: targetFocusViewport,
              scrub: 0.2,
            },
          }
        );
      }

      BUSINESS_VERTICALS.forEach((vertical, idx) => {
        const cardEl = document.getElementById(vertical.id);
        if (!cardEl) return;

        // 1:1 stationary curtain clip-path wipe as each card enters focus beside the sticky visual stage
        const layerEl = layerRefs.current[idx];
        if (idx > 0 && layerEl) {
          gsap.fromTo(
            layerEl,
            { clipPath: 'inset(100% 0% 0% 0%)' },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              ease: 'none',
              scrollTrigger: {
                trigger: cardEl,
                start: 'top 76%',
                end: targetFocusViewport,
                scrub: true,
              },
            }
          );
        }

        ScrollTrigger.create({
          trigger: cardEl,
          start: 'top 52%',
          end: 'bottom 42%',
          onEnter: () => setActiveIndex(idx),
          onEnterBack: () => setActiveIndex(idx),
        });
      });
    }, sectionRef.current || undefined);

    return () => ctx.revert();
  }, [isDesktop]);

  const handleSelectVertical = (idx: number) => {
    setActiveIndex(idx);
    onNavigate(`#${BUSINESS_VERTICALS[idx].id}`, isDesktop ? -244 : -84);
  };

  const activeVertical = BUSINESS_VERTICALS[activeIndex] ?? BUSINESS_VERTICALS[0];
  const activeStagePhotoIdx = gallerySelection[activeVertical.id] ?? 0;

  return (
    <section
      ref={sectionRef}
      id="solutions"
      className="relative z-10 scroll-mt-16 border-t border-[#E5E2DC] bg-[#FAF8F5] pb-20 text-[#181A1F] sm:pb-28"
    >
      {/* Sticky Desktop Header Lock: Single-line Heading + Semantic Vertical Pills */}
      <div className="border-b border-[#E5E2DC] bg-[#FAF8F5]/90 pt-10 pb-6 backdrop-blur-md lg:sticky lg:top-[65px] lg:z-20 lg:pt-5 lg:pb-4">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
          <div className="flex w-full flex-col items-center text-center">
            <SplitText
              text="Training, Safety Culture, Audits & Integrated Solutions"
              as="h2"
              splitBy="words"
              align="center"
              className="font-display text-3xl font-bold tracking-[-0.025em] text-[#181A1F] sm:text-4xl lg:text-[clamp(1.75rem,2.4vw,2.45rem)] lg:leading-[1.12]"
            />
            <div className="reveal-rule mx-auto mt-3 h-[2px] w-16 bg-gradient-to-r from-[#E5A93B] to-[#0EA5E9]" />

            <div className="reveal-item mx-auto mt-4 flex flex-wrap justify-center gap-2.5">
              {BUSINESS_VERTICALS.map((v, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <PerimeterFillButton
                    key={v.id}
                    active={isSelected}
                    onClick={() => handleSelectVertical(idx)}
                    ariaPressed={isSelected}
                    radius={4}
                    className="min-h-[40px] px-4 py-2 text-xs font-medium sm:text-sm"
                    inactiveClassName="border border-[#E5E2DC] bg-white hover:border-[#0F233C]/40"
                  >
                    <span className="flex items-center gap-2 whitespace-nowrap">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: v.accentHex }}
                        aria-hidden="true"
                      />
                      <span className="perimeter-subtext tabular-nums">{v.index}</span>
                      <span>{v.shortLabel}</span>
                    </span>
                  </PerimeterFillButton>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Desktop Asymmetric Sticky Split-Screen | Mobile Clean Stacked Cards */}
        <div
          ref={trackRef}
          className="mt-10 grid grid-cols-1 gap-10 lg:mt-12 lg:grid-cols-12 lg:gap-14"
        >
          {/* Left Column: Scrollable Vertical Chapters with Luminous Gradient Rail */}
          <div className="relative lg:col-span-6 lg:pl-8">
            <div
              aria-hidden="true"
              className="absolute bottom-4 left-0 top-4 hidden w-[2px] bg-[#E5E2DC] lg:block"
            >
              <div
                ref={progressRailRef}
                className="h-full w-full origin-top bg-gradient-to-b from-[#10B981] via-[#F59E0B] to-[#06B6D4]"
                style={{ transform: 'scaleY(0)' }}
              />
            </div>

            <div className="space-y-8 lg:space-y-24">
              {BUSINESS_VERTICALS.map((vertical, idx) => {
                const isActive = idx === activeIndex;
                const selectedPhotoIdx = gallerySelection[vertical.id] ?? 0;
                const currentPhoto = vertical.gallery[selectedPhotoIdx] ?? vertical.gallery[0];

                return (
                  <article
                    key={vertical.id}
                    id={vertical.id}
                    onMouseEnter={() => {
                      if (isDesktop) setActiveIndex(idx);
                    }}
                    className="card-elevated-light scroll-mt-20 rounded-sm border border-[#E5E2DC] bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 sm:p-8 lg:scroll-mt-[248px]"
                    style={
                      isActive
                        ? { borderLeftWidth: '3px', borderLeftColor: vertical.accentHex }
                        : undefined
                    }
                  >
                    <div className="flex items-center justify-between border-b border-[#E5E2DC] pb-4">
                      <div className="flex items-center gap-3">
                        <span
                          className="rounded-sm px-2 py-0.5 font-display text-xs font-bold tabular-nums text-white"
                          style={{ backgroundColor: vertical.accentHex }}
                        >
                          {vertical.index}
                        </span>
                        <span className="text-sm font-medium text-[#3A3F4B]">
                          Business Vertical {vertical.letter}
                        </span>
                      </div>
                      <span
                        className="rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                        style={{
                          borderColor: `${vertical.accentHex}45`,
                          backgroundColor: `${vertical.accentHex}14`,
                          color: vertical.accentHex,
                        }}
                      >
                        {vertical.standardFocus}
                      </span>
                    </div>

                    <h3 className="mt-5 font-display text-2xl font-bold tracking-[-0.025em] text-[#181A1F] sm:text-3xl">
                      {vertical.letter}. {vertical.title}
                    </h3>

                    <p className="mt-2.5 text-sm font-semibold text-[#0F233C] sm:text-base">
                      <ScrollHighlightText tone="gold">{vertical.tagline}</ScrollHighlightText>
                    </p>

                    <p className="mt-3 text-base leading-relaxed text-[#3A3F4B]">
                      {vertical.summary}
                    </p>

                    {vertical.approachNote && (
                      <div
                        className="mt-4 rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-4 py-3 text-xs font-medium leading-relaxed text-[#0F233C] sm:text-sm"
                        style={{ borderLeftWidth: '3px', borderLeftColor: vertical.accentHex }}
                      >
                        {vertical.approachNote}
                      </div>
                    )}

                    {/* Mobile Inline Photography + Gallery Switcher */}
                    <div className="mt-6 lg:hidden">
                      <div className="group relative aspect-[16/10] overflow-hidden rounded-sm border border-[#E5E2DC] bg-[#0A192F]">
                        <img
                          src={currentPhoto?.image ?? vertical.image}
                          alt={currentPhoto?.alt ?? vertical.imageAlt}
                          className="img-vibrant h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                        />
                        <div
                          className="pointer-events-none absolute inset-0"
                          style={{
                            background:
                              'linear-gradient(to top, rgba(10, 25, 47, 0.88) 0%, rgba(10, 25, 47, 0.22) 48%, transparent 100%)',
                          }}
                        />
                        <div className="pointer-events-none absolute inset-x-4 bottom-4 text-[#FAF8F5]">
                          <div className="flex items-center gap-2 text-xs font-medium text-[#D1D9E6]">
                            <span className="tabular-nums">{vertical.index}</span>
                            <span
                              className="h-[2px] w-4"
                              style={{ backgroundColor: vertical.accentHex }}
                            />
                            <span>{currentPhoto?.label ?? vertical.standardFocus}</span>
                          </div>
                          <div className="mt-1 font-display text-base font-semibold text-[#FAF8F5]">
                            {vertical.letter}. {vertical.title}
                          </div>
                        </div>
                      </div>

                      {vertical.gallery.length > 1 && (
                        <div className="mt-2.5 grid grid-cols-3 gap-2">
                          {vertical.gallery.map((g, gIdx) => (
                            <button
                              key={g.image}
                              type="button"
                              onClick={() =>
                                setGallerySelection((prev) => ({ ...prev, [vertical.id]: gIdx }))
                              }
                              className={`cursor-pointer overflow-hidden rounded-sm border p-1 text-left transition-all ${
                                gIdx === selectedPhotoIdx
                                  ? 'border-[#0F233C] bg-[#FAF8F5]'
                                  : 'border-[#E5E2DC] bg-white opacity-80 hover:opacity-100'
                              }`}
                            >
                              <img
                                src={g.image}
                                alt={g.alt}
                                className="img-vibrant aspect-[16/10] w-full rounded-[2px] object-cover"
                              />
                              <span className="mt-1 block truncate text-[10px] font-medium text-[#181A1F]">
                                {g.label}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="mt-7 border-t border-[#E5E2DC] pt-5">
                      <div className="mb-3.5 text-xs font-semibold text-[#181A1F]">
                        Key Capabilities &amp; Scope
                      </div>
                      <ul className="grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2">
                        {vertical.services.map((service) => (
                          <li
                            key={service}
                            className="flex items-start gap-2 text-sm leading-snug text-[#3A3F4B]"
                          >
                            <ArrowRight
                              className="mt-0.5 h-4 w-4 shrink-0"
                              style={{ color: vertical.accentHex }}
                              aria-hidden="true"
                            />
                            <span>{service}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Right Sticky Visual Stage: Curtain Wipe + Interactive Client Photo Strip */}
          {isDesktop && (
            <div className="hidden lg:col-span-6 lg:block">
              <div className="sticky top-[224px] space-y-3 pb-6">
                <div
                  className="group reveal-media relative h-[min(420px,calc(100dvh-310px))] min-h-[320px] overflow-hidden rounded-sm border bg-[#0A192F] shadow-[0_24px_60px_-24px_rgba(10,25,47,0.45)] xl:h-[min(460px,calc(100dvh-320px))]"
                  style={{ borderColor: `${activeVertical.accentHex}55` }}
                >
                  {BUSINESS_VERTICALS.map((vertical, idx) => {
                    const photoIdx = gallerySelection[vertical.id] ?? 0;
                    const activePhoto = vertical.gallery[photoIdx] ?? vertical.gallery[0];
                    return (
                      <div
                        key={vertical.id}
                        ref={(el) => {
                          layerRefs.current[idx] = el;
                        }}
                        className="absolute inset-0 overflow-hidden"
                        style={{
                          zIndex: idx + 1,
                          clipPath: idx === 0 ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)',
                        }}
                      >
                        <img
                          src={activePhoto?.image ?? vertical.image}
                          alt={activePhoto?.alt ?? vertical.imageAlt}
                          className="img-vibrant h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                        />
                        <div
                          className="pointer-events-none absolute inset-0"
                          style={{
                            background:
                              'linear-gradient(to top, rgba(10, 25, 47, 0.88) 0%, rgba(10, 25, 47, 0.22) 48%, rgba(10, 25, 47, 0.08) 100%)',
                          }}
                        />
                        <div className="pointer-events-none absolute inset-x-5 bottom-5 z-10">
                          <div
                            className="inline-block rounded-sm border border-white/15 bg-[#0A192F]/85 px-5 py-3.5 text-[#FAF8F5] backdrop-blur-md"
                            style={{ borderLeftWidth: '3px', borderLeftColor: vertical.accentHex }}
                          >
                            <div className="flex items-center gap-2.5">
                              <span
                                className="font-display text-xs font-bold tabular-nums"
                                style={{ color: vertical.accentHex }}
                              >
                                {vertical.index}
                              </span>
                              <span
                                className="h-[2px] w-6"
                                style={{ backgroundColor: vertical.accentHex }}
                              />
                              <span className="text-xs font-medium text-[#D1D9E6]">
                                {activePhoto?.label ?? vertical.standardFocus}
                              </span>
                            </div>
                            <div className="mt-1 font-display text-lg font-semibold text-[#FAF8F5]">
                              {vertical.letter}. {vertical.title}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Desktop Showcase Thumbnail Strip for Active Vertical's Client Photos */}
                {activeVertical.gallery.length > 1 && (
                  <div className="grid grid-cols-3 gap-2.5">
                    {activeVertical.gallery.slice(0, 6).map((item, gIdx) => {
                      const isCurrent = gIdx === activeStagePhotoIdx;
                      return (
                        <button
                          key={item.image}
                          type="button"
                          onClick={() =>
                            setGallerySelection((prev) => ({
                              ...prev,
                              [activeVertical.id]: gIdx,
                            }))
                          }
                          className={`group/thumb cursor-pointer overflow-hidden rounded-sm border p-1.5 text-left transition-all duration-200 ${
                            isCurrent
                              ? 'bg-[#0A192F] text-[#FAF8F5] shadow-md'
                              : 'border-[#E5E2DC] bg-white text-[#3A3F4B] hover:-translate-y-0.5 hover:border-[#0F233C]/40'
                          }`}
                          style={isCurrent ? { borderColor: activeVertical.accentHex } : undefined}
                        >
                          <div className="aspect-[16/10] overflow-hidden rounded-[2px] bg-[#0A192F]">
                            <img
                              src={item.image}
                              alt={item.alt}
                              className="img-vibrant h-full w-full object-cover transition-transform duration-500 group-hover/thumb:scale-105"
                            />
                          </div>
                          <span className="mt-1.5 block truncate text-[11px] font-medium">
                            {item.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
