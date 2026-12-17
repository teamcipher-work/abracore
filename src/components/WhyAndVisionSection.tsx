"use client";

import { useRef } from 'react';
import { Cpu, Factory, Globe2, Handshake, Layers, ShieldCheck, type LucideIcon } from 'lucide-react';
import { DIFFERENTIATORS, VISION_MISSION } from '../data/abracoreContent';
import { useSectionReveal } from '../hooks/useSectionReveal';
import { SplitText } from './motion/SplitText';
import { SpotlightCard } from './motion/SpotlightCard';
import { ScrollHighlightText } from './motion/ScrollHighlightText';

const DIFF_META: Record<string, { icon: LucideIcon; tint: string; iconColor: string }> = {
  'Safety Leadership Pedigree': {
    icon: ShieldCheck,
    tint: 'from-[#F5C451]/20 to-[#D4942A]/10 border-[#E5A93B]/35',
    iconColor: 'text-[#B45309]',
  },
  'Culture Beyond Compliance': {
    icon: Layers,
    tint: 'from-[#10B981]/15 to-[#06B6D4]/10 border-[#10B981]/25',
    iconColor: 'text-[#059669]',
  },
  'Application-Oriented Training': {
    icon: Cpu,
    tint: 'from-[#06B6D4]/18 to-[#3B82F6]/10 border-[#06B6D4]/30',
    iconColor: 'text-[#0284C7]',
  },
  'Risk-Based HSE Assurance': {
    icon: Factory,
    tint: 'from-[#F59E0B]/18 to-[#E5A93B]/10 border-[#F59E0B]/30',
    iconColor: 'text-[#D97706]',
  },
  'Integrated Solutions': {
    icon: Globe2,
    tint: 'from-[#3B82F6]/18 to-[#06B6D4]/10 border-[#3B82F6]/30',
    iconColor: 'text-[#2563EB]',
  },
  'Professional Governance': {
    icon: Handshake,
    tint: 'from-[#10B981]/15 to-[#0F233C]/10 border-[#10B981]/25',
    iconColor: 'text-[#059669]',
  },
};

export function WhyAndVisionSection() {
  const sectionRef = useRef<HTMLElement>(null);
  useSectionReveal(sectionRef);

  return (
    <section
      ref={sectionRef}
      id="why-abracore"
      className="border-b border-[#E5E2DC] bg-[#FAF8F5] py-20 text-[#3A3F4B] sm:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="max-w-3xl">
          <SplitText
            text="Built for Industrial Reliability, Governance & Scale"
            as="h2"
            splitBy="words"
            className="font-display text-3xl font-semibold tracking-[-0.025em] text-[#181A1F] sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]"
          />
          <div className="reveal-rule mt-4 h-[2px] w-16 bg-gradient-to-r from-[#E5A93B] to-[#0EA5E9]" />
        </div>

        {/* 6-Differentiator Clean Architectural Grid with Icon Containers */}
        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {DIFFERENTIATORS.map((item) => {
            const meta = DIFF_META[item.title] ?? {
              icon: Layers,
              tint: 'from-[#E5A93B]/15 to-[#06B6D4]/10 border-[#E5A93B]/30',
              iconColor: 'text-[#0F233C]',
            };
            const Icon = meta.icon;

            return (
              <SpotlightCard
                key={item.title}
                radiusClassName="rounded-sm"
                spotlightColor="rgba(14, 165, 233, 0.12)"
                className="reveal-item card-elevated-light group border border-[#E5E2DC] bg-white p-7 hover:-translate-y-1 hover:border-[#0F233C]/25"
              >
                <div className="flex h-full flex-col justify-between">
                  <div>
                    <div
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-sm border bg-gradient-to-br ${meta.tint}`}
                    >
                      <Icon className={`h-5 w-5 ${meta.iconColor}`} aria-hidden="true" />
                    </div>
                    <h3 className="mt-5 font-display text-lg font-semibold text-[#181A1F] transition-colors duration-200 group-hover:text-[#0F233C]">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#3A3F4B]">
                      {item.description}
                    </p>
                  </div>
                  <div className="mt-6 h-[2px] w-10 bg-gradient-to-r from-[#E5A93B] to-[#0EA5E9] transition-[width] duration-300 group-hover:w-16" />
                </div>
              </SpotlightCard>
            );
          })}
        </div>

        {/* Vision & Mission Executive Split Block with Atmospheric Gradients */}
        <div className="reveal-item mt-14 grid grid-cols-1 overflow-hidden rounded-sm border border-[#0F233C]/20 shadow-[0_24px_60px_-24px_rgba(10,25,47,0.45)] lg:grid-cols-2">
          <div className="relative overflow-hidden border-t-2 border-t-[#F5C451] bg-gradient-to-br from-[#0A192F] via-[#0F233C] to-[#173152] p-8 text-[#FAF8F5] sm:p-10">
            <div
              className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full"
              style={{
                background: 'radial-gradient(circle, rgba(245, 196, 81, 0.16), transparent 70%)',
              }}
            />
            <h3 className="relative font-display text-2xl font-semibold text-[#FAF8F5]">
              {VISION_MISSION.vision.label}
            </h3>
            <div className="relative mt-3 h-[2px] w-12 bg-gradient-to-r from-[#F5C451] to-[#D4942A]" />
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
