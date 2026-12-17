"use client";

import { useMemo, useRef, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { INDUSTRIES, type InquiryType } from '../data/abracoreContent';
import { useSectionReveal } from '../hooks/useSectionReveal';
import { SplitText } from './motion/SplitText';
import { MagneticButton } from './motion/MagneticButton';

interface PriorityOption {
  id: string;
  label: string;
  vertical: string;
  inquiryType: InquiryType;
  frameworks: string[];
}

const PRIORITY_OPTIONS: PriorityOption[] = [
  {
    id: 'training',
    label: 'Training & Capacity Building Programmes',
    vertical: 'A. Training & Capacity Building',
    inquiryType: 'Training & Capacity Building',
    frameworks: ['HSE Leadership Workshops', 'Internal Safety Auditor Training', 'Permit-to-Work & JSA'],
  },
  {
    id: 'culture',
    label: 'Safety Culture Assessment & Transformation',
    vertical: 'B. Safety Culture Assessment & Transformation',
    inquiryType: 'Safety Culture Transformation',
    frameworks: ['Safety Climate Surveys', 'Behaviour-Based Safety (BBS)', '5-Step Culture Roadmap'],
  },
  {
    id: 'audits',
    label: 'Safety Audits & HSE Assurance',
    vertical: 'C. Safety Audits & HSE Assurance',
    inquiryType: 'Safety Audits & HSE Assurance',
    frameworks: ['OISD Standards', 'Oil & Gas Installation Audits', 'CAPA & Regulatory Gap Review'],
  },
  {
    id: 'tech',
    label: 'Engineering Support, AI/IoT & Safety Hardware',
    vertical: 'D. Engineering Solutions, Safety Tech & OEM Systems',
    inquiryType: 'Safety Tech / Digitalisation',
    frameworks: ['Real-Time Risk Telemetry', 'EPC Project Support', 'ATEX / IECEx Fire & Gas Systems'],
  },
];

const FACILITY_SCALES = [
  'Single Plant / Unit',
  'Multi-Site Industrial Complex',
  'Enterprise / PSU Tender',
] as const;

type FacilityScale = (typeof FACILITY_SCALES)[number];

const SECTOR_FRAMEWORKS: Record<string, string[]> = {
  'oil-gas': ['OISD-STD', 'PNGRB T4S'],
  refineries: ['OISD-STD-118 / 116', 'API 580/581 RBI'],
  petrochemicals: ['CCPS Process Safety', 'PESO Statutory Norms'],
  fertilisers: ['FICC & MSIHC Rules', 'Ammonia / HazMat Containment'],
  power: ['CEA Safety Regulations', 'NFPA 850 Fire Protection'],
  steel: ['IS 14489 Safety Audit', 'High-Temp Hazard Control'],
  manufacturing: ['Factories Act Compliance', 'ISO 45001 SMS'],
  infrastructure: ['BOCW & Site HSE', 'Multidisciplinary EPC Governance'],
  psu: ['CVC & GeM Tender Governance', 'National Asset Safety Standards'],
};

interface SolutionConfiguratorProps {
  onApplyBlueprint: (inquiryType: InquiryType, message: string) => void;
}

export function SolutionConfigurator({ onApplyBlueprint }: SolutionConfiguratorProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedSectorId, setSelectedSectorId] = useState<string>(INDUSTRIES[1].id);
  const [selectedPriorities, setSelectedPriorities] = useState<string[]>(['training']);
  const [facilityScale, setFacilityScale] = useState<FacilityScale>('Multi-Site Industrial Complex');

  useSectionReveal(sectionRef);

  const togglePriority = (id: string) => {
    setSelectedPriorities((prev) => {
      if (prev.includes(id)) {
        return prev.length > 1 ? prev.filter((item) => item !== id) : prev;
      }
      return [...prev, id];
    });
  };

  const blueprint = useMemo(() => {
    const sector = INDUSTRIES.find((s) => s.id === selectedSectorId) ?? INDUSTRIES[0];
    const activePriorities = PRIORITY_OPTIONS.filter((p) => selectedPriorities.includes(p.id));
    const matchedVerticals = activePriorities.map((p) => p.vertical);
    const frameworks = Array.from(
      new Set([
        ...(SECTOR_FRAMEWORKS[sector.id] ?? []),
        ...activePriorities.flatMap((p) => p.frameworks),
      ])
    );

    const primaryInquiryType: InquiryType = activePriorities[0]?.inquiryType ?? 'HSE & Safety Consulting';

    const engagementCadence =
      facilityScale === 'Enterprise / PSU Tender'
        ? 'Structured multi-phase tender qualification, technical compliance dossier, and OEM consortium coordination.'
        : facilityScale === 'Multi-Site Industrial Complex'
        ? 'Phased multi-unit baseline assessment, standardised HSE architecture, and coordinated technology rollout.'
        : 'Focused site diagnostic, targeted engineering intervention, and rapid equipment/system deployment.';

    const prefillMessage = [
      `Sector: ${sector.name}`,
      `Facility Scale: ${facilityScale}`,
      `Operational Priorities: ${activePriorities.map((p) => p.label).join(', ')}`,
      `Recommended Abracore Verticals: ${matchedVerticals.join('; ')}`,
      `Relevant Frameworks: ${frameworks.slice(0, 5).join(', ')}`,
    ].join('\n');

    return {
      sector,
      activePriorities,
      matchedVerticals,
      frameworks,
      primaryInquiryType,
      engagementCadence,
      prefillMessage,
    };
  }, [selectedSectorId, selectedPriorities, facilityScale]);

  return (
    <section
      ref={sectionRef}
      id="configurator"
      className="border-b border-[#E5E2DC] bg-[#FAF8F5] py-20 text-[#181A1F] sm:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="max-w-3xl">
          <SplitText
            text="Configure Your Operational Requirement"
            as="h2"
            splitBy="words"
            className="font-display text-3xl font-semibold tracking-[-0.025em] text-[#181A1F] sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]"
          />
          <div className="reveal-rule mt-4 h-[2px] w-16 bg-gradient-to-r from-[#E5A93B] to-[#0EA5E9]" />
          <p className="reveal-heading mt-4 text-base leading-relaxed text-[#3A3F4B]">
            Select your industry sector, operational priorities, and facility scale to generate a
            tailored Abracore engagement blueprint ready for procurement or engineering review.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left 7 Cols: 3-Step Interactive Diagnostic Controls */}
          <div className="reveal-item card-elevated-light space-y-8 rounded-sm border border-[#E5E2DC] bg-white p-6 sm:p-8 lg:col-span-7">
            {/* Step 1: Sector */}
            <div>
              <div className="flex items-center justify-between">
                <span className="font-display text-sm font-semibold text-[#0F233C]">
                  Step 1. Select Sector
                </span>
                <span className="text-xs font-medium text-[#3A3F4B]">9 Core Sectors</span>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {INDUSTRIES.map((sector) => {
                  const selected = sector.id === selectedSectorId;
                  return (
                    <button
                      key={sector.id}
                      type="button"
                      onClick={() => setSelectedSectorId(sector.id)}
                      className={`min-h-[44px] cursor-pointer rounded-sm border px-3 py-2 text-left text-xs font-medium transition-all duration-200 sm:text-[13px] ${
                        selected
                          ? 'border-[#06B6D4]/70 bg-gradient-to-r from-[#0A192F] to-[#123557] text-[#FAF8F5] shadow-[0_8px_20px_-8px_rgba(6,182,212,0.45)]'
                          : 'border-[#E5E2DC] bg-[#FAF8F5] text-[#3A3F4B] hover:border-[#0F233C]/40 hover:bg-white hover:text-[#181A1F]'
                      }`}
                    >
                      {sector.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Primary Operational Priority */}
            <div className="border-t border-[#E5E2DC] pt-7">
              <div className="flex items-center justify-between">
                <span className="font-display text-sm font-semibold text-[#0F233C]">
                  Step 2. Primary Operational Priority
                </span>
                <span className="text-xs font-medium text-[#3A3F4B]">Select one or more</span>
              </div>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {PRIORITY_OPTIONS.map((opt) => {
                  const active = selectedPriorities.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => togglePriority(opt.id)}
                      aria-pressed={active}
                      className={`flex min-h-[48px] cursor-pointer items-center justify-between gap-3 rounded-sm border px-4 py-3 text-left text-xs font-medium transition-all duration-200 sm:text-sm ${
                        active
                          ? 'border-[#E5A93B] bg-gradient-to-r from-[#0A192F] to-[#173152] text-[#FAF8F5] shadow-[0_10px_24px_-10px_rgba(229,169,59,0.45)]'
                          : 'border-[#E5E2DC] bg-[#FAF8F5] text-[#3A3F4B] hover:border-[#0F233C]/40 hover:bg-white hover:text-[#181A1F]'
                      }`}
                    >
                      <span>{opt.label}</span>
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border transition-colors ${
                          active
                            ? 'border-[#F5C451] bg-gradient-to-br from-[#F5C451] to-[#D4942A] text-[#0A192F]'
                            : 'border-[#E5E2DC] bg-white'
                        }`}
                      >
                        <AnimatePresence mode="wait">
                          {active && (
                            <motion.span
                              key="check"
                              initial={{ scale: 0.5, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0.5, opacity: 0 }}
                              transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                            >
                              <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Facility Scale */}
            <div className="border-t border-[#E5E2DC] pt-7">
              <div className="font-display text-sm font-semibold text-[#0F233C]">
                Step 3. Facility Scale
              </div>
              <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {FACILITY_SCALES.map((scale) => {
                  const selected = scale === facilityScale;
                  return (
                    <button
                      key={scale}
                      type="button"
                      onClick={() => setFacilityScale(scale)}
                      className={`min-h-[44px] cursor-pointer rounded-sm border px-3.5 py-2.5 text-left text-xs font-medium transition-all duration-200 sm:text-sm ${
                        selected
                          ? 'border-[#06B6D4]/70 bg-gradient-to-r from-[#0A192F] to-[#123557] text-[#FAF8F5] shadow-[0_8px_20px_-8px_rgba(6,182,212,0.45)]'
                          : 'border-[#E5E2DC] bg-[#FAF8F5] text-[#3A3F4B] hover:border-[#0F233C]/40 hover:bg-white hover:text-[#181A1F]'
                      }`}
                    >
                      {scale}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right 5 Cols: Real-Time Recommended Engagement Blueprint with Gradient Border Frame */}
          <div className="rounded-sm bg-gradient-to-br from-[#F5C451] via-[#06B6D4]/60 to-[#0F233C] p-[1.5px] shadow-[0_24px_60px_-20px_rgba(10,25,47,0.45)] lg:col-span-5">
            <div className="flex h-full flex-col justify-between rounded-[3px] bg-gradient-to-b from-[#0A192F] to-[#0F233C] p-6 text-[#FAF8F5] sm:p-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${blueprint.sector.id}-${facilityScale}-${selectedPriorities.join(',')}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="flex items-center justify-between border-b border-white/15 pb-4">
                    <span className="font-display text-sm font-semibold text-[#FAF8F5]">
                      Recommended Engagement Blueprint
                    </span>
                    <span className="h-[2px] w-12 bg-gradient-to-r from-[#F5C451] to-[#06B6D4]" />
                  </div>

                  <div className="mt-5">
                    <div className="text-xs font-medium text-[#38BDF8]">Configured Profile</div>
                    <div className="mt-1 font-display text-xl font-semibold text-[#FAF8F5]">
                      {blueprint.sector.name}
                    </div>
                    <div className="mt-1 text-sm text-[#D1D9E6]">{facilityScale}</div>
                  </div>

                  <div className="mt-6 rounded-sm border border-white/15 bg-white/[0.05] p-4 backdrop-blur-md">
                    <div className="text-xs font-semibold text-[#FAF8F5]">
                      Matched Abracore Verticals
                    </div>
                    <ul className="mt-2.5 space-y-2">
                      {blueprint.matchedVerticals.map((v) => (
                        <li key={v} className="flex items-center gap-2 text-sm text-[#FAF8F5]">
                          <Check className="h-4 w-4 shrink-0 text-[#F5C451]" aria-hidden="true" />
                          <span>{v}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5">
                    <div className="text-xs font-semibold text-[#FAF8F5]">
                      Applicable Industrial Frameworks &amp; Standards
                    </div>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {blueprint.frameworks.slice(0, 6).map((fw) => (
                        <span
                          key={fw}
                          className="rounded-sm border border-white/15 bg-white/[0.05] px-2.5 py-1 text-xs text-[#D1D9E6]"
                        >
                          {fw}
                        </span>
                      ))}
                    </div>
                  </div>

                  <p className="mt-5 border-l-2 border-[#06B6D4] pl-3.5 text-sm leading-relaxed text-[#D1D9E6]">
                    {blueprint.engagementCadence}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="mt-8 border-t border-white/15 pt-6">
                <MagneticButton
                  type="button"
                  variant="gold"
                  className="w-full"
                  onClick={() =>
                    onApplyBlueprint(blueprint.primaryInquiryType, blueprint.prefillMessage)
                  }
                >
                  <span>Pre-Fill Inquiry With This Scope</span>
                  <ArrowRight className="h-4 w-4" />
                </MagneticButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
