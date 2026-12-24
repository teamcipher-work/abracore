"use client";

import { useRef } from 'react';
import { ArrowRight, Award, Compass, ShieldCheck, Users } from 'lucide-react';
import { useSectionReveal } from '../hooks/useSectionReveal';
import { SplitText } from './motion/SplitText';

interface EngagementFormat {
  index: string;
  title: string;
  audience: string;
  description: string;
  highlights: string[];
  icon: typeof Users;
}

const ENGAGEMENT_FORMATS: EngagementFormat[] = [
  {
    index: '01',
    title: 'Executive & Senior Leadership Workshops',
    audience: 'Board Members • Plant Heads • Senior Management',
    description:
      'Aligning boardroom and operational leadership around visible safety leadership, risk governance, and shared accountability.',
    highlights: [
      'Boardroom & plant leadership alignment',
      'Visible safety leadership & site walks',
      'Safety governance & accountability frameworks',
    ],
    icon: ShieldCheck,
  },
  {
    index: '02',
    title: 'Safety Culture Diagnostics & 5-Step Transformation',
    audience: 'Enterprise-Wide • Installations • Terminals',
    description:
      'Structured cultural maturity evaluation and targeted behavioural interventions using our Assess → Analyse → Improve → Transform → Monitor model.',
    highlights: [
      'Safety climate surveys & perception studies',
      'Leadership & attitudinal gap diagnostics',
      'Tailored culture roadmaps & periodic reviews',
    ],
    icon: Compass,
  },
  {
    index: '03',
    title: 'Behaviour-Based Safety (BBS) & Frontline Ownership',
    audience: 'Supervisors • Operators • Contractors',
    description:
      'Interactive coaching dialogues, supervisor capability building, and contractor induction to shift safety from compliance to personal ownership.',
    highlights: [
      'Interactive coaching & observation dialogues',
      'Supervisor competency & toolbox engagement',
      'Contractor safety induction & frontline awareness',
    ],
    icon: Users,
  },
  {
    index: '04',
    title: 'Competency & Internal Auditor Development',
    audience: 'Safety Professionals • Internal Auditors • Operations',
    description:
      'Practical, case-study-driven capability programmes covering 13 core HSE domains, OISD/ISO audit skills, RCA, and PTW/JSA mastery.',
    highlights: [
      'Internal safety auditor training & techniques',
      'Incident investigation & Root Cause Analysis',
      'Permit to Work (PTW) & Job Safety Analysis (JSA)',
    ],
    icon: Award,
  },
];

interface EngagementFormatsSectionProps {
  onNavigate?: (href: string) => void;
}

export function EngagementFormatsSection({ onNavigate }: EngagementFormatsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  useSectionReveal(sectionRef);

  return (
    <section
      ref={sectionRef}
      id="engagement-formats"
      className="section-py scroll-mt-16 border-t border-[#E5E2DC] bg-white text-[#181A1F]"
    >
      <div className="container-fluid">
        <div className="flex flex-col justify-between gap-6 border-b border-[#E5E2DC] pb-8 lg:flex-row lg:items-end lg:pb-10">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#9A741E]">
              How We Engage With Organisations
            </span>
            <SplitText
              text="Safety Training & Culture Engagement Formats"
              as="h2"
              splitBy="words"
              className="fluid-h2 mt-2 font-display font-bold text-[#181A1F]"
            />
            <div className="reveal-rule mt-4 h-[2px] w-16 bg-gradient-to-r from-[#E5A93B] to-[#0EA5E9]" />
          </div>

          <p className="reveal-heading prose-measure max-w-md text-sm leading-relaxed text-[#3A3F4B] sm:text-base">
            Interactive, application-oriented engagements designed around real industrial
            operations—from executive boardrooms to frontline teams.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:mt-10 md:grid-cols-2">
          {ENGAGEMENT_FORMATS.map((format) => {
            const Icon = format.icon;
            return (
              <article
                key={format.index}
                className="reveal-item card-elevated-light flex flex-col justify-between rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] p-6 transition-colors duration-200 hover:border-[#0F233C]/30 sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 border-b border-[#E5E2DC] pb-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-[#0F233C]/15 bg-[#0F233C] text-[#E5C168]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#9A741E]">
                        Format {format.index}
                      </span>
                    </div>
                    <span className="text-right text-[11px] font-medium text-[#3A3F4B]">
                      {format.audience}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-lg font-bold text-[#181A1F] sm:text-xl">
                    {format.title}
                  </h3>
                  <p className="prose-measure mt-2.5 text-sm leading-relaxed text-[#3A3F4B]">
                    {format.description}
                  </p>

                  <ul className="mt-4 space-y-2 border-t border-[#E5E2DC]/80 pt-4">
                    {format.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-xs font-medium text-[#181A1F] sm:text-sm"
                      >
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C89D3C]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>

        {onNavigate && (
          <div className="mt-8 flex justify-end">
            <button
              type="button"
              onClick={() => onNavigate('/solutions')}
              className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-sm border border-[#0F233C]/20 bg-white px-5 py-2.5 text-sm font-semibold text-[#0F233C] transition-colors hover:border-[#C89D3C] hover:bg-[#FAF8F5]"
            >
              <span>View All 13 Training Modules &amp; 5-Step Culture Model</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
