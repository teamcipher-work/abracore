"use client";

import { useRef } from 'react';
import { Cpu, Factory, Globe2, Handshake, Layers, ShieldCheck, type LucideIcon } from 'lucide-react';
import { DIFFERENTIATORS, VISION_MISSION } from '../data/abracoreContent';
import { useSectionReveal } from '../hooks/useSectionReveal';
import { SplitText } from './motion/SplitText';
import { SpotlightCard } from './motion/SpotlightCard';
import { ScrollHighlightText } from './motion/ScrollHighlightText';

const DIFF_ICONS: Record<string, LucideIcon> = {
  'Integrated Solutions': Layers,
  'Technology Orientation': Cpu,
  'Industry Understanding': Factory,
  'Strategic Partnerships': Globe2,
  'Professional Governance': ShieldCheck,
  'Customer Focus': Handshake,
};

export function WhyAndVisionSection() {
  const sectionRef = useRef<HTMLElement>(null);
  useSectionReveal(sectionRef);

  return (
    <section
      ref={sectionRef}
      id="why-abracore"
      className="section-py scroll-mt-16 border-b border-[#E5E2DC] bg-[#FAF8F5] text-[#3A3F4B]"
    >
      <div className="container-fluid">
        <div className="max-w-3xl">
          <SplitText
            text="Built for Industrial Reliability, Governance & Scale"
            as="h2"
            splitBy="words"
            className="fluid-h2 font-display font-bold text-[#181A1F]"
          />
          <div className="reveal-rule mt-4 h-[2px] w-14 bg-[#C89D3C]" />
        </div>

        {/* 6-Differentiator Numbered Architectural Index */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3">
          {DIFFERENTIATORS.map((item, idx) => {
            const Icon = DIFF_ICONS[item.title] ?? Layers;

            return (
              <SpotlightCard
                key={item.title}
                radiusClassName="rounded-sm"
                spotlightColor="rgba(200, 157, 60, 0.08)"
                className="@container reveal-item card-elevated-light group border border-[#0F233C]/10 bg-white p-6 hover:-translate-y-0.5 hover:border-[#C89D3C]/60 sm:p-7"
              >
                <div className="flex h-full flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between border-b border-[#0F233C]/8 pb-4">
                      <span className="font-mono text-xs font-semibold tabular-nums tracking-widest text-[#C89D3C]">
                        0{idx + 1}
                      </span>
                      <Icon
                        className="h-4 w-4 text-[#0F233C]/70 transition-colors duration-200 group-hover:text-[#0F233C]"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="mt-4 font-display text-lg font-semibold text-[#181A1F] transition-colors duration-200 group-hover:text-[#0F233C]">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#3A3F4B]">
                      {item.description}
                    </p>
                  </div>
                </div>
              </SpotlightCard>
            );
          })}
        </div>

        {/* Vision & Mission Executive Split Block */}
        <div className="reveal-item mt-14 grid grid-cols-1 overflow-hidden rounded-sm border border-[#0F233C]/15 shadow-lg lg:grid-cols-2">
          <div className="relative overflow-hidden border-t-2 border-t-[#C89D3C] bg-[#0B192C] p-8 text-[#FAF8F5] sm:p-10">
            <h3 className="font-display text-2xl font-semibold text-[#FAF8F5]">
              {VISION_MISSION.vision.label}
            </h3>
            <div className="mt-3 h-[2px] w-12 bg-[#C89D3C]" />
            <p className="relative mt-5 text-base leading-relaxed text-[#D1D9E6] sm:text-lg">
              To help organisations move beyond compliance towards a{' '}
              <ScrollHighlightText tone="cyan">
                proactive, preventive and sustainable culture of safety
              </ScrollHighlightText>
              , operational excellence and continuous improvement.
            </p>
          </div>

          <div className="relative overflow-hidden border-t-2 border-t-[#06B6D4] bg-gradient-to-br from-[#0F233C] via-[#132B4A] to-[#0E415E] p-8 text-[#FAF8F5] sm:p-10 lg:border-l lg:border-l-white/10">
            <div
              className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full"
              style={{
                background: 'radial-gradient(circle, rgba(6, 182, 212, 0.18), transparent 70%)',
              }}
            />
            <h3 className="relative font-display text-2xl font-semibold text-[#FAF8F5]">
              {VISION_MISSION.mission.label}
            </h3>
            <div className="relative mt-3 h-[2px] w-12 bg-gradient-to-r from-[#06B6D4] to-[#38BDF8]" />
            <p className="relative mt-5 text-base leading-relaxed text-[#D1D9E6] sm:text-lg">
              {VISION_MISSION.mission.statement}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
