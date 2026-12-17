"use client";

import { useRef, useState } from 'react';
import { Globe2 } from 'lucide-react';
import { motion } from 'motion/react';
import { PARTNERSHIPS_CONTENT } from '../data/abracoreContent';
import { useSectionReveal } from '../hooks/useSectionReveal';
import { GlobalCorridorMap } from './GlobalCorridorMap';
import { SplitText } from './motion/SplitText';
import { ScrollDepthStage } from './motion/ScrollDepthStage';

export function PartnershipsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeCorridorId, setActiveCorridorId] = useState<string>(
    PARTNERSHIPS_CONTENT.corridors[0].id
  );

  useSectionReveal(sectionRef);

  const handleHoverSelect = (id: string) => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) {
      setActiveCorridorId(id);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="partnerships"
      className="section-py relative scroll-mt-16 overflow-hidden bg-gradient-to-b from-[#0A192F] via-[#0F233C] to-[#0A192F] text-[#FAF8F5]"
    >
      <div className="bg-blueprint-dots pointer-events-none absolute inset-0 opacity-45" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(640px circle at 16% 24%, rgba(245, 196, 81, 0.1), transparent 65%), radial-gradient(680px circle at 84% 72%, rgba(14, 165, 233, 0.14), transparent 65%)',
        }}
      />

      <div className="container-fluid relative z-10">
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-12 lg:gap-14">
          {/* Narrative & Interactive Glassmorphic Strategic Corridor Cards */}
          <div className="md:col-span-6 lg:col-span-5">
            <SplitText
              text={PARTNERSHIPS_CONTENT.heading}
              as="h2"
              splitBy="words"
              className="fluid-h2 font-display font-bold text-[#FAF8F5]"
            />
            <div className="reveal-rule mt-4 h-[2px] w-16 bg-gradient-to-r from-[#F5C451] to-[#06B6D4]" />

            <div className="reveal-item prose-measure mt-5 space-y-3.5 text-sm leading-relaxed text-[#D1D9E6] sm:text-base">
              {PARTNERSHIPS_CONTENT.paragraphs.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>

            <div className="mt-7 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2">
              {PARTNERSHIPS_CONTENT.corridors.map((corridor) => {
                const isSelected = corridor.id === activeCorridorId;
                return (
                  <motion.button
                    key={corridor.id}
                    type="button"
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    onClick={() => setActiveCorridorId(corridor.id)}
                    onMouseEnter={() => handleHoverSelect(corridor.id)}
                    aria-pressed={isSelected}
                    className={`reveal-item min-h-[76px] cursor-pointer rounded-sm border p-4 text-left backdrop-blur-md transition-all duration-200 ${
                      isSelected
                        ? 'border-[#E5A93B] bg-white/[0.09] shadow-[0_12px_30px_-14px_rgba(245,196,81,0.45)]'
                        : 'border-white/15 bg-white/[0.04] hover:border-[#06B6D4]/50 hover:bg-white/[0.07]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-semibold text-[#FAF8F5]">
                        {corridor.region}
                      </span>
                      <Globe2
                        className={`h-4 w-4 shrink-0 ${isSelected ? 'text-[#F5C451]' : 'text-[#38BDF8]'}`}
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-1.5 text-xs text-[#D1D9E6]">{corridor.focus}</p>
                  </motion.button>
                );
              })}
            </div>

            {/* Strategic Alliance Highlight Thumbnail Card */}
            <div className="group reveal-item mt-6 flex items-center gap-4 rounded-sm border border-white/15 bg-white/[0.05] p-3.5 backdrop-blur-md">
              <div className="h-16 w-24 shrink-0 overflow-hidden rounded-sm border border-white/15">
                <img
                  src={PARTNERSHIPS_CONTENT.spotlightImage}
                  alt={PARTNERSHIPS_CONTENT.spotlightAlt}
                  width={96}
                  height={64}
                  loading="lazy"
                  className="img-vibrant h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#F5C451]">
                  Global OEM Representation
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-[#D1D9E6]">
                  Direct technical partnerships connecting global safety, gas-detection, and
                  engineering specialists with Indian industry.
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Vector Dot-Matrix Global Technology Corridors Map */}
          <div className="md:col-span-6 lg:col-span-7">
            <ScrollDepthStage>
              <GlobalCorridorMap
                corridors={PARTNERSHIPS_CONTENT.corridors}
                activeCorridorId={activeCorridorId}
                onSelectCorridor={setActiveCorridorId}
                backdropImage={PARTNERSHIPS_CONTENT.backdropImage}
                backdropAlt={PARTNERSHIPS_CONTENT.backdropAlt}
              />
            </ScrollDepthStage>
          </div>
        </div>
      </div>
    </section>
  );
}
