"use client";

import { useRef, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { type InquiryType } from '../data/abracoreContent';
import { useSectionReveal } from '../hooks/useSectionReveal';
import { PerimeterFillButton } from './PerimeterFillButton';
import { SplitText } from './motion/SplitText';
import { MagneticButton } from './motion/MagneticButton';

interface FacilityZone {
  id: 'hse' | 'epc' | 'digital' | 'products';
  number: string;
  name: string;
  verticalTitle: string;
  inquiryType: InquiryType;
  accentHex: string;
  accentLabel: string;
  summary: string;
  deliverables: string[];
  standards: string;
}

const FACILITY_ZONES: FacilityZone[] = [
  {
    id: 'hse',
    number: '01',
    name: 'Leadership & Training',
    verticalTitle: 'A. Safety Training & Capacity Building',
    inquiryType: 'Safety Training & Capacity Building',
    accentHex: '#10B981',
    accentLabel: 'Leadership & Training',
    summary:
      'Executive HSE Leadership Workshops, Internal Safety Auditor Training, and supervisor-to-frontline competency programmes across 13 core modules.',
    deliverables: [
      'Executive HSE Leadership Workshops',
      'Internal Safety Auditor Training & Audit Techniques',
      'Permit to Work (PTW) & Job Safety Analysis (JSA)',
      'Supervisor, Contractor & Frontline Competency',
    ],
    standards: 'Boardroom to Frontline • Case-Study Driven Learning',
  },
  {
    id: 'epc',
    number: '02',
    name: 'Safety Culture & BBS',
    verticalTitle: 'B. Safety Culture Assessment & Transformation',
    inquiryType: 'Safety Culture Assessment & Transformation (BBS)',
    accentHex: '#F59E0B',
    accentLabel: 'Culture & BBS',
    summary:
      'Structured 5-step safety culture transformation (Assess → Analyse → Improve → Transform → Monitor) with safety climate surveys and BBS dialogues.',
    deliverables: [
      'Safety Climate Surveys & Employee Perception Studies',
      'Behaviour-Based Safety (BBS) Coaching Programmes',
      'Attitudinal & Organisational Gap Diagnostics',
      '5-Step Safety Culture Improvement Roadmaps',
    ],
    standards: 'Assess • Analyse • Improve • Transform • Monitor',
  },
  {
    id: 'digital',
    number: '03',
    name: 'Audits & HSE Assurance',
    verticalTitle: 'C. Safety Audits & HSE Assurance',
    inquiryType: 'Safety Audits & HSE Assurance',
    accentHex: '#06B6D4',
    accentLabel: 'Audits & Assurance',
    summary:
      'Independent OISD and ISO 45001 system audits, Oil & Gas installation reviews, PTW/JSA evaluations, and emergency readiness assessments.',
    deliverables: [
      'OISD & ISO 45001 HSE Management System Audits',
      'Oil & Gas Installation & Storage Facility Reviews',
      'Permit to Work (PTW) & Emergency Readiness Audits',
      'Contractor Safety Audits & CAPA Monitoring',
    ],
    standards: 'OISD, ISO 45001 & Risk-Based HSE Assurance',
  },
  {
    id: 'products',
    number: '04',
    name: 'Digital Safety & Technical Enablers',
    verticalTitle: 'D. Safety Technology, Digital Enablers & Select Support',
    inquiryType: 'Safety Technology & Digital Enablers',
    accentHex: '#3B82F6',
    accentLabel: 'Digital Enablers',
    summary:
      'Digital Safety Management Systems (SMS), AI/IoT risk monitoring, fire & gas detection representation, and select technical advisory support.',
    deliverables: [
      'Digital Safety Management Systems (SMS)',
      'AI-Enabled & IoT Risk Monitoring',
      'Fire & Gas Detection Technology Representation',
      'Select Technical & Safety-Aligned Advisory',
    ],
    standards: 'Digital SMS, AI/IoT Monitoring & Fire/Gas Tech',
  },
];

interface FacilityBlueprintProps {
  onSelectZoneForInquiry: (inquiryType: InquiryType, contextNote: string) => void;
}

export function FacilityBlueprint({ onSelectZoneForInquiry }: FacilityBlueprintProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeZoneId, setActiveZoneId] = useState<FacilityZone['id']>('hse');
  const activeZone = FACILITY_ZONES.find((z) => z.id === activeZoneId) ?? FACILITY_ZONES[0];

  useSectionReveal(sectionRef);

  const colorMap: Record<FacilityZone['id'], string> = {
    hse: '#10B981',
    epc: '#F59E0B',
    digital: '#06B6D4',
    products: '#3B82F6',
  };

  const badgeInkMap: Record<FacilityZone['id'], { text: string; bg: string }> = {
    hse: { text: '#065F46', bg: '#ECFDF5' },
    epc: { text: '#92400E', bg: '#FFFBEB' },
    digital: { text: '#0E7490', bg: '#ECFEFF' },
    products: { text: '#1E40AF', bg: '#EFF6FF' },
  };

  const handleHoverSelect = (id: FacilityZone['id']) => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches
    ) {
      setActiveZoneId(id);
    }
  };

  const zoneKeyHandler = (id: FacilityZone['id']) => (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setActiveZoneId(id);
    }
  };

  const strokeFor = (id: FacilityZone['id']) =>
    activeZoneId === id ? colorMap[id] : '#0F233C';
  const fillOpacityFor = (id: FacilityZone['id']) => (activeZoneId === id ? 0.14 : 0.03);

  return (
    <section
      ref={sectionRef}
      id="facility-blueprint"
      className="section-py scroll-mt-16 border-t border-[#E5E2DC] bg-[#FAF8F5] text-[#181A1F]"
    >
      <div className="container-fluid">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#E5E2DC] pb-8 lg:flex-row lg:items-end lg:pb-10">
          <div className="max-w-2xl">
            <SplitText
              text="Interactive Safety Culture & Engagement Architecture"
              as="h2"
              splitBy="words"
              className="fluid-h2 font-display font-bold text-[#181A1F]"
            />
            <div className="reveal-rule mt-4 h-[2px] w-16 bg-gradient-to-r from-[#E5A93B] to-[#0EA5E9]" />
          </div>

          <p className="reveal-heading prose-measure max-w-md text-sm leading-relaxed text-[#3A3F4B] sm:text-base">
            Select any engagement layer to inspect how Abracore unites leadership workshops,
            behaviour-based safety culture, independent HSE audits, and digital safety enablers
            across an organisation.
          </p>
        </div>

        {/* Zone Quick-Selector Tabs */}
        <div className="mt-8 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {FACILITY_ZONES.map((zone) => {
            const isSelected = zone.id === activeZoneId;
            return (
              <PerimeterFillButton
                key={zone.id}
                active={isSelected}
                onClick={() => setActiveZoneId(zone.id)}
                ariaPressed={isSelected}
                radius={4}
                className="reveal-item min-h-[56px] w-full px-4 py-3 text-left"
                inactiveClassName="card-elevated-light border border-[#E5E2DC] bg-white hover:border-[#0F233C]/35"
              >
                <span className="flex w-full items-center justify-between gap-3">
                  <span>
                    <span className="perimeter-subtext block text-xs font-semibold tabular-nums">
                      Zone {zone.number} • {zone.accentLabel}
                    </span>
                    <span className="mt-0.5 block font-display text-sm font-semibold">
                      {zone.name}
                    </span>
                  </span>
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full transition-transform duration-200"
                    style={{
                      backgroundColor: isSelected ? zone.accentHex : '#E5E2DC',
                      boxShadow: isSelected ? `0 0 10px ${zone.accentHex}` : 'none',
                    }}
                  />
                </span>
              </PerimeterFillButton>
            );
          })}
        </div>

        {/* Blueprint Schematic + Live Specification Panel */}
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Multi-Tone Vector Orthographic Facility Cross-Section */}
          <div className="card-elevated-light rounded-sm border border-[#E5E2DC] bg-white p-4 sm:p-6 lg:col-span-7">
            <svg
              viewBox="0 0 760 440"
              className="h-auto w-full select-none"
              role="img"
              aria-label="Interactive facility-wide safety engagement and assurance model showing four core safety layers"
            >
              {/* Subtle Architectural Drafting Border & Grid */}
              <defs>
                <pattern id="blueprint-subgrid" width="24" height="24" patternUnits="userSpaceOnUse">
                  <path
                    d="M 24 0 L 0 0 0 24"
                    fill="none"
                    stroke="#0F233C"
                    strokeOpacity="0.045"
                    strokeWidth="0.7"
                  />
                </pattern>
              </defs>
              <rect
                x="14"
                y="14"
                width="732"
                height="412"
                fill="#FAF8F5"
                stroke="#E5E2DC"
                strokeWidth="1.2"
              />
              <rect x="14" y="14" width="732" height="412" fill="url(#blueprint-subgrid)" />
              <line x1="36" y1="366" x2="724" y2="366" stroke="#0F233C" strokeWidth="1.5" />
              <line
                x1="36"
                y1="376"
                x2="724"
                y2="376"
                stroke="#E5E2DC"
                strokeWidth="1"
                strokeDasharray="4 4"
              />

              {/* ZONE 01: Leadership & Training (Emerald) */}
              <g
                role="button"
                tabIndex={0}
                aria-label="Inspect Zone 01: Leadership and Training"
                aria-pressed={activeZoneId === 'hse'}
                className="cursor-pointer focus:outline-none"
                onClick={() => setActiveZoneId('hse')}
                onMouseEnter={() => handleHoverSelect('hse')}
                onKeyDown={zoneKeyHandler('hse')}
              >
                <rect
                  x="48"
                  y="214"
                  width="176"
                  height="152"
                  fill={colorMap.hse}
                  fillOpacity={fillOpacityFor('hse')}
                  stroke={strokeFor('hse')}
                  strokeWidth={activeZoneId === 'hse' ? 2.2 : 1.4}
                />
                <rect
                  x="68"
                  y="246"
                  width="74"
                  height="120"
                  fill="#FFFFFF"
                  stroke={strokeFor('hse')}
                  strokeWidth="1.5"
                />
                <path
                  d="M68 246 Q105 228 142 246"
                  fill="#FFFFFF"
                  stroke={strokeFor('hse')}
                  strokeWidth="1.5"
                />
                <line x1="68" y1="286" x2="142" y2="286" stroke={strokeFor('hse')} strokeWidth="1.2" />
                <line x1="68" y1="326" x2="142" y2="326" stroke={strokeFor('hse')} strokeWidth="1.2" />
                <path
                  d="M142 270 H196 V366 M174 270 V252 H208"
                  fill="none"
                  stroke={colorMap.hse}
                  strokeWidth={activeZoneId === 'hse' ? 2 : 1.3}
                  strokeOpacity={activeZoneId === 'hse' ? 1 : 0.45}
                  className="svg-signal-flow"
                />
                <circle cx="196" cy="270" r="8" fill={colorMap.hse} fillOpacity="0.25" className="svg-pulse-ring" />
                <circle cx="196" cy="270" r="5" fill={colorMap.hse} stroke="#FFFFFF" strokeWidth="1.5" />
                <text x="58" y="202" fill="#181A1F" fontSize="12" fontWeight="600">
                  01 Leadership &amp; Training
                </text>
              </g>

              {/* ZONE 02: Safety Culture & BBS (Amber-Gold) */}
              <g
                role="button"
                tabIndex={0}
                aria-label="Inspect Zone 02: Safety Culture and BBS"
                aria-pressed={activeZoneId === 'epc'}
                className="cursor-pointer focus:outline-none"
                onClick={() => setActiveZoneId('epc')}
                onMouseEnter={() => handleHoverSelect('epc')}
                onKeyDown={zoneKeyHandler('epc')}
              >
                <rect
                  x="248"
                  y="114"
                  width="242"
                  height="252"
                  fill={colorMap.epc}
                  fillOpacity={fillOpacityFor('epc')}
                  stroke={strokeFor('epc')}
                  strokeWidth={activeZoneId === 'epc' ? 2.2 : 1.4}
                />
                <rect
                  x="276"
                  y="144"
                  width="124"
                  height="222"
                  fill="none"
                  stroke={strokeFor('epc')}
                  strokeWidth="1.5"
                />
                <line x1="276" y1="208" x2="400" y2="208" stroke={strokeFor('epc')} strokeWidth="1.2" />
                <line x1="276" y1="278" x2="400" y2="278" stroke={strokeFor('epc')} strokeWidth="1.2" />
                <line x1="276" y1="144" x2="400" y2="208" stroke={strokeFor('epc')} strokeWidth="1" />
                <line x1="400" y1="144" x2="276" y2="208" stroke={strokeFor('epc')} strokeWidth="1" />
                <rect
                  x="318"
                  y="128"
                  width="42"
                  height="238"
                  rx="18"
                  fill="#FFFFFF"
                  stroke={strokeFor('epc')}
                  strokeWidth="1.5"
                />
                <path
                  d="M360 176 H468 V302 H524"
                  fill="none"
                  stroke={colorMap.epc}
                  strokeWidth={activeZoneId === 'epc' ? 2.2 : 1.4}
                  strokeOpacity={activeZoneId === 'epc' ? 1 : 0.45}
                  className="svg-signal-flow"
                />
                <path
                  d="M360 242 H446 V324 H524"
                  fill="none"
                  stroke={strokeFor('epc')}
                  strokeWidth="1.5"
                />
                <rect
                  x="412"
                  y="314"
                  width="66"
                  height="32"
                  rx="14"
                  fill="#FFFFFF"
                  stroke={strokeFor('epc')}
                  strokeWidth="1.5"
                />
                <circle cx="339" cy="176" r="8" fill={colorMap.epc} fillOpacity="0.28" className="svg-pulse-ring" />
                <circle cx="339" cy="176" r="5" fill={colorMap.epc} stroke="#FFFFFF" strokeWidth="1.5" />
                <text x="248" y="106" fill="#181A1F" fontSize="12" fontWeight="600">
                  02 Safety Culture &amp; BBS
                </text>
              </g>

              {/* ZONE 03: Audits & HSE Assurance (Electric Cyan) */}
              <g
                role="button"
                tabIndex={0}
                aria-label="Inspect Zone 03: Audits and HSE Assurance"
                aria-pressed={activeZoneId === 'digital'}
                className="cursor-pointer focus:outline-none"
                onClick={() => setActiveZoneId('digital')}
                onMouseEnter={() => handleHoverSelect('digital')}
                onKeyDown={zoneKeyHandler('digital')}
              >
                <rect
                  x="248"
                  y="28"
                  width="460"
                  height="58"
                  fill={colorMap.digital}
                  fillOpacity={fillOpacityFor('digital')}
                  stroke={strokeFor('digital')}
                  strokeWidth={activeZoneId === 'digital' ? 2.2 : 1.4}
                  strokeDasharray="6 4"
                />
                <line x1="339" y1="58" x2="339" y2="128" stroke={strokeFor('digital')} strokeWidth="1.5" />
                <circle cx="339" cy="54" r="8" fill={colorMap.digital} fillOpacity="0.28" className="svg-pulse-ring" />
                <circle cx="339" cy="54" r="5" fill={colorMap.digital} stroke="#FFFFFF" strokeWidth="1.5" />
                <g transform="translate(494, 54)">
                  <line x1="-22" y1="0" x2="22" y2="0" stroke={strokeFor('digital')} strokeWidth="1.5" />
                  <line x1="-28" y1="-6" x2="-14" y2="-6" stroke={strokeFor('digital')} strokeWidth="1.5" />
                  <line x1="14" y1="-6" x2="28" y2="-6" stroke={strokeFor('digital')} strokeWidth="1.5" />
                  <rect
                    x="-10"
                    y="-4"
                    width="20"
                    height="10"
                    fill="#FFFFFF"
                    stroke={strokeFor('digital')}
                    strokeWidth="1.5"
                  />
                  <circle cx="0" cy="10" r="3.5" fill={colorMap.digital} />
                </g>
                <path
                  d="M346 54 Q408 38 468 54"
                  fill="none"
                  stroke={colorMap.digital}
                  strokeWidth={activeZoneId === 'digital' ? 2.2 : 1.4}
                  strokeOpacity={activeZoneId === 'digital' ? 1 : 0.5}
                  className="svg-signal-flow"
                />
                <path
                  d="M494 68 V146 H616"
                  fill="none"
                  stroke={colorMap.digital}
                  strokeWidth={activeZoneId === 'digital' ? 2 : 1.3}
                  strokeOpacity={activeZoneId === 'digital' ? 1 : 0.45}
                  className="svg-signal-flow"
                />
                <text x="524" y="61" fill="#181A1F" fontSize="12" fontWeight="600">
                  03 Audits &amp; HSE Assurance
                </text>
              </g>

              {/* ZONE 04: Digital Safety & Technical Enablers (Royal Indigo) */}
              <g
                role="button"
                tabIndex={0}
                aria-label="Inspect Zone 04: Digital Safety and Technical Enablers"
                aria-pressed={activeZoneId === 'products'}
                className="cursor-pointer focus:outline-none"
                onClick={() => setActiveZoneId('products')}
                onMouseEnter={() => handleHoverSelect('products')}
                onKeyDown={zoneKeyHandler('products')}
              >
                <rect
                  x="524"
                  y="174"
                  width="184"
                  height="192"
                  fill={colorMap.products}
                  fillOpacity={fillOpacityFor('products')}
                  stroke={strokeFor('products')}
                  strokeWidth={activeZoneId === 'products' ? 2.2 : 1.4}
                />
                <rect
                  x="546"
                  y="334"
                  width="142"
                  height="32"
                  fill="#FFFFFF"
                  stroke={strokeFor('products')}
                  strokeWidth="1.5"
                />
                <rect
                  x="564"
                  y="236"
                  width="26"
                  height="98"
                  fill="#FFFFFF"
                  stroke={strokeFor('products')}
                  strokeWidth="1.5"
                />
                <rect
                  x="612"
                  y="252"
                  width="26"
                  height="82"
                  fill="#FFFFFF"
                  stroke={strokeFor('products')}
                  strokeWidth="1.5"
                />
                <rect
                  x="654"
                  y="220"
                  width="22"
                  height="114"
                  fill="#FFFFFF"
                  stroke={strokeFor('products')}
                  strokeWidth="1.5"
                />
                <circle
                  cx="577"
                  cy="214"
                  r="11"
                  fill="#FFFFFF"
                  stroke={strokeFor('products')}
                  strokeWidth="1.5"
                />
                <line x1="577" y1="214" x2="583" y2="208" stroke={strokeFor('products')} strokeWidth="1.5" />
                <path
                  d="M577 225 V236 M590 278 H612 M638 278 H654"
                  fill="none"
                  stroke={colorMap.products}
                  strokeWidth={activeZoneId === 'products' ? 2 : 1.4}
                  strokeOpacity={activeZoneId === 'products' ? 1 : 0.45}
                  className="svg-signal-flow"
                />
                <circle cx="625" cy="242" r="8" fill={colorMap.products} fillOpacity="0.28" className="svg-pulse-ring" />
                <circle cx="625" cy="242" r="5" fill={colorMap.products} stroke="#FFFFFF" strokeWidth="1.5" />
                <text x="530" y="162" fill="#181A1F" fontSize="12" fontWeight="600">
                  04 Digital &amp; Tech Enablers
                </text>
              </g>

              {/* Multi-Tone Semantic Legend inside SVG (desktop/tablet; crisp HTML legend below on small mobile) */}
              <g className="hidden sm:inline">
                <circle cx="48" cy="402" r="4" fill={colorMap.hse} />
                <text x="58" y="406" fill="#3A3F4B" fontSize="10.5">
                  Leadership &amp; Training
                </text>
                <circle cx="192" cy="402" r="4" fill={colorMap.epc} />
                <text x="202" y="406" fill="#3A3F4B" fontSize="10.5">
                  Culture &amp; BBS
                </text>
                <circle cx="298" cy="402" r="4" fill={colorMap.digital} />
                <text x="308" y="406" fill="#3A3F4B" fontSize="10.5">
                  HSE Audits
                </text>
                <circle cx="386" cy="402" r="4" fill={colorMap.products} />
                <text x="396" y="406" fill="#3A3F4B" fontSize="10.5">
                  Digital Enablers
                </text>
                <text x="502" y="406" fill="#3A3F4B" fontSize="10.5">
                  Click or hover any layer to inspect
                </text>
              </g>
            </svg>

            {/* Mobile-Native HTML Legend */}
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#E5E2DC] pt-3 text-xs text-[#3A3F4B] sm:hidden">
              {FACILITY_ZONES.map((z) => (
                <span key={z.id} className="inline-flex items-center gap-1.5 font-medium">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: z.accentHex }} />
                  <span>{z.accentLabel}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Right: Live Zone Architectural Specification Panel */}
          <div
            className="card-elevated-light flex flex-col justify-between rounded-sm border border-[#E5E2DC] bg-white p-6 sm:p-8 lg:col-span-5"
            style={{ borderTopWidth: '3px', borderTopColor: activeZone.accentHex }}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeZone.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="flex items-center justify-between border-b border-[#E5E2DC] pb-4">
                  <span className="font-display text-sm font-semibold tabular-nums text-[#0F233C]">
                    Zone {activeZone.number} Specification
                  </span>
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                    style={{
                      backgroundColor: badgeInkMap[activeZone.id].bg,
                      color: badgeInkMap[activeZone.id].text,
                    }}
                  >
                    {activeZone.accentLabel}
                  </span>
                </div>

                <h3 className="mt-5 font-display text-2xl font-semibold text-[#181A1F]">
                  {activeZone.name}
                </h3>
                <div className="mt-1.5 text-sm font-medium text-[#0F233C]">
                  {activeZone.verticalTitle}
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#3A3F4B] sm:text-base">
                  {activeZone.summary}
                </p>

                <div className="mt-6 rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] p-4">
                  <div className="text-xs font-semibold text-[#181A1F]">
                    Applicable Scope &amp; Frameworks
                  </div>
                  <div className="mt-1 text-sm text-[#3A3F4B]">{activeZone.standards}</div>
                </div>

                <div className="mt-6">
                  <div className="mb-3 text-xs font-semibold text-[#181A1F]">
                    Zone Deliverables
                  </div>
                  <ul className="space-y-2.5">
                    {activeZone.deliverables.map((item, idx) => (
                      <motion.li
                        key={item}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.24, delay: idx * 0.045, ease: [0.22, 1, 0.36, 1] }}
                        className="flex items-start gap-2.5 text-sm text-[#3A3F4B]"
                      >
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0"
                          style={{ color: activeZone.accentHex }}
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </motion.li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="mt-8 border-t border-[#E5E2DC] pt-6">
              <MagneticButton
                type="button"
                variant="gold"
                className="w-full"
                onClick={() =>
                  onSelectZoneForInquiry(
                    activeZone.inquiryType,
                    `Zone Focus: ${activeZone.name} (${activeZone.verticalTitle})\nScope: ${activeZone.deliverables.join(', ')}.`
                  )
                }
              >
                <span>Request Proposal for Zone {activeZone.number}</span>
                <ArrowRight className="h-4 w-4" />
              </MagneticButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
