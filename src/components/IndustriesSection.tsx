"use client";

import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { INDUSTRIES, INDUSTRIES_INTRO } from '../data/abracoreContent';
import { useSectionReveal } from '../hooks/useSectionReveal';
import { IndustrySectorIcon } from './IndustryIcons';
import { PerimeterFillButton } from './PerimeterFillButton';
import { SplitText } from './motion/SplitText';

export function IndustriesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeSectorId, setActiveSectorId] = useState<string>(INDUSTRIES[0].id);

  useSectionReveal(sectionRef);

  const activeSector = useMemo(
    () => INDUSTRIES.find((s) => s.id === activeSectorId) ?? INDUSTRIES[0],
    [activeSectorId]
  );

  // Deduplicate curated sector images so only 5 image nodes sit mounted in DOM for smooth opacity cross-fades
  const uniqueImages = useMemo(() => {
    const seen = new Set<string>();
    const list: Array<{ src: string; alt: string }> = [];
    for (const s of INDUSTRIES) {
      if (!seen.has(s.previewImage)) {
        seen.add(s.previewImage);
        list.push({ src: s.previewImage, alt: s.previewAlt });
      }
    }
    return list;
  }, []);

  return (
    <section
      ref={sectionRef}
      id="industries"
      className="border-t border-[#E5E2DC] bg-[#FAF8F5] py-20 text-[#3A3F4B] sm:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SplitText
              text="Engineered for Core Heavy Industry & National Infrastructure"
              as="h2"
              splitBy="words"
              className="font-display text-3xl font-semibold tracking-[-0.025em] text-[#181A1F] sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]"
            />
            <div className="reveal-rule mt-4 h-[2px] w-16 bg-gradient-to-r from-[#E5A93B] to-[#0EA5E9]" />
          </div>
          <div className="reveal-heading lg:col-span-5">
            <p className="text-base leading-relaxed text-[#3A3F4B]">{INDUSTRIES_INTRO}</p>
          </div>
        </div>

        {/* Interactive 9-Sector Grid Paired with Cross-Fading Visual Preview Panel */}
        <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          <div className="reveal-item grid grid-cols-1 gap-px overflow-hidden rounded-sm border border-[#E5E2DC] bg-[#E5E2DC] sm:grid-cols-2 lg:col-span-7 lg:grid-cols-3">
            {INDUSTRIES.map((sector) => {
              const isSelected = sector.id === activeSectorId;
              return (
                <PerimeterFillButton
                  key={sector.id}
                  active={isSelected}
                  onClick={() => setActiveSectorId(sector.id)}
                  onMouseEnter={() => setActiveSectorId(sector.id)}
                  ariaPressed={isSelected}
                  radius={0}
                  roundedClass="rounded-none"
                  className="group p-5 text-left"
                  inactiveClassName="border border-transparent bg-white hover:bg-[#FAF8F5]"
                  fillClassName="bg-gradient-to-br from-[#0A192F] via-[#0F233C] to-[#0E4D6E]"
                >
                  <div className="flex h-full w-full flex-col justify-between">
                    <div>
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-sm border transition-all duration-200 ${
                          isSelected
                            ? 'border-[#06B6D4]/60 bg-[#0EA5E9]/20 text-[#38BDF8] shadow-[0_0_16px_-4px_rgba(6,182,212,0.55)]'
                            : 'border-[#E5E2DC] bg-[#FAF8F5] text-[#0F233C] group-hover:border-[#0EA5E9]/50 group-hover:bg-[#0EA5E9]/10 group-hover:text-[#0284C7]'
                        }`}
                      >
                        <IndustrySectorIcon sectorId={sector.id} />
                      </div>

                      <h3 className="mt-4 font-display text-base font-semibold leading-snug">
                        {sector.name}
                      </h3>
                    </div>

                    <p className="perimeter-subtext mt-2 text-xs leading-relaxed">
                      {sector.context}
                    </p>
                  </div>
                </PerimeterFillButton>
              );
            })}
          </div>

          {/* Sticky / Aligned Sector Visual Preview Panel */}
          <div className="reveal-media lg:col-span-5">
            <div className="group flex h-full flex-col justify-between overflow-hidden rounded-sm border border-[#0F233C]/15 bg-[#0A192F] text-[#FAF8F5] shadow-[0_24px_60px_-24px_rgba(10,25,47,0.4)]">
              <div className="relative aspect-[16/11] min-h-[260px] w-full overflow-hidden bg-[#0A192F] sm:min-h-[320px] lg:flex-1">
                {uniqueImages.map((img) => {
                  const isCurrent = img.src === activeSector.previewImage;
                  return (
                    <img
                      key={img.src}
                      src={img.src}
                      alt={isCurrent ? activeSector.previewAlt : img.alt}
                      className={`img-vibrant absolute inset-0 h-full w-full object-cover object-center transition-[opacity,transform] duration-700 ease-out ${
                        isCurrent ? 'scale-100 opacity-100 group-hover:scale-[1.03]' : 'scale-105 opacity-0'
                      }`}
                    />
                  );
                })}
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(10, 25, 47, 0.9) 0%, rgba(10, 25, 47, 0.22) 55%, rgba(10, 25, 47, 0.12) 100%)',
                  }}
                />
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeSector.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-x-5 bottom-5 flex items-center gap-3"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-[#06B6D4]/50 bg-[#0A192F]/85 text-[#38BDF8] backdrop-blur-md">
                      <IndustrySectorIcon sectorId={activeSector.id} />
                    </div>
                    <div>
                      <div className="font-display text-lg font-semibold text-[#FAF8F5]">
                        {activeSector.name}
                      </div>
                      <div className="text-xs text-[#D1D9E6]">{activeSector.context}</div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="border-t border-white/10 bg-[#173152] px-6 py-5">
                <div className="text-xs font-medium text-[#D1D9E6]">Sector Intervention Focus</div>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeSector.id}
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 6 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="mt-1.5 border-l-2 border-[#C89D3C] pl-3 font-display text-sm font-semibold text-[#FAF8F5] sm:text-base"
                  >
                    {activeSector.focusArea}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        <p className="mt-10 border-l-2 border-[#C89D3C] pl-4 text-sm leading-relaxed text-[#181A1F] sm:text-base">
          We align every technical intervention with sector-specific regulatory standards, operational
          requirements, safety expectations, and long-term business objectives.
        </p>
      </div>
    </section>
  );
}
