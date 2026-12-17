"use client";

import { useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import { ABOUT_CONTENT } from '../data/abracoreContent';
import { useSectionReveal } from '../hooks/useSectionReveal';
import { prefersReducedMotion } from '../utils/motion';
import { SplitText } from './motion/SplitText';
import { ScrollDepthStage } from './motion/ScrollDepthStage';
import { ScrollHighlightText } from './motion/ScrollHighlightText';

export function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const reducedMotion = prefersReducedMotion();

  useSectionReveal(sectionRef);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative z-10 bg-[#FAF8F5] py-20 text-[#181A1F] sm:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Editorial Copy, Core Expertise Highlights & Three Pillars */}
          <div className="lg:col-span-6">
            <SplitText
              text={ABOUT_CONTENT.heading}
              as="h2"
              splitBy="words"
              className="font-display text-3xl font-bold tracking-[-0.025em] text-[#181A1F] sm:text-4xl lg:text-[2.65rem] lg:leading-[1.1]"
            />
            <div className="reveal-rule mt-4 h-[2px] w-16 bg-gradient-to-r from-[#E5A93B] to-[#0EA5E9]" />

            <p className="reveal-heading mt-5 font-display text-lg font-semibold leading-relaxed text-[#0F233C] sm:text-xl">
              {ABOUT_CONTENT.leadStatement}
            </p>

            <div className="reveal-item mt-5 space-y-3.5 text-[15px] leading-relaxed text-[#3A3F4B] sm:text-base">
              <p>{ABOUT_CONTENT.paragraphs[0]}</p>
              <p>
                A key strength of ABRACORE GLOBAL lies in combining nearly four decades of hands-on
                petroleum leadership with contemporary approaches to safety management. We believe
                safety excellence{' '}
                <ScrollHighlightText tone="gold">
                  goes beyond compliance with standards and procedures
                </ScrollHighlightText>
                —it requires visible leadership commitment, competent people, proactive risk
                management and a deeply embedded safety culture.
              </p>
              <p>{ABOUT_CONTENT.paragraphs[2]}</p>
            </div>

            {/* Client Priority: 7 Core Advisory & Leadership Expertise Areas */}
            <div className="reveal-item mt-6 rounded-sm border border-[#E5E2DC] bg-white p-5 shadow-sm">
              <div className="text-xs font-bold uppercase tracking-[0.12em] text-[#0F233C]">
                {ABOUT_CONTENT.expertiseHeading}
              </div>
              <ul className="mt-3 space-y-2">
                {ABOUT_CONTENT.expertiseAreas.map((area) => (
                  <li key={area} className="flex items-start gap-2.5 text-sm text-[#3A3F4B]">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#C89D3C]"
                      aria-hidden="true"
                    />
                    <span className="font-medium text-[#181A1F]">{area}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 grid grid-cols-3 gap-4 border-t border-[#E5E2DC] pt-6">
              {ABOUT_CONTENT.pillars.map((pillar, idx) => (
                <motion.div
                  key={pillar}
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  className="reveal-item card-elevated-light rounded-sm border border-[#E5E2DC] border-l-2 border-l-[#E5A93B] bg-white p-3.5 transition-all duration-200 hover:-translate-y-1 hover:border-[#0F233C]/30"
                >
                  <span className="block text-xs font-semibold tabular-nums text-[#3A3F4B]">
                    0{idx + 1}
                  </span>
                  <span className="mt-0.5 block font-display text-base font-bold text-[#181A1F] sm:text-lg">
                    {pillar}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Right Column: HSE Leadership Workshop Stage + Commitment Callout */}
          <div className="space-y-5 lg:sticky lg:top-[84px] lg:col-span-6">
            <ScrollDepthStage>
              <div className="group relative h-[340px] overflow-hidden rounded-sm border border-[#0F233C]/15 bg-[#0A192F] shadow-[0_24px_60px_-24px_rgba(10,25,47,0.4)] sm:h-[430px]">
                {!reducedMotion && !videoFailed ? (
                  <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="metadata"
                    poster={ABOUT_CONTENT.image}
                    onError={() => setVideoFailed(true)}
                    aria-label={ABOUT_CONTENT.imageAlt}
                    className="img-vibrant h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                  >
                    <source src={ABOUT_CONTENT.video} type="video/mp4" />
                  </video>
                ) : (
                  <img
                    src={ABOUT_CONTENT.image}
                    alt={ABOUT_CONTENT.imageAlt}
                    className="img-vibrant h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                )}
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(10, 25, 47, 0.78) 0%, rgba(10, 25, 47, 0.08) 55%, rgba(10, 25, 47, 0.14) 100%)',
                  }}
                />
                <div className="absolute inset-x-4 bottom-4 flex items-center gap-3.5 rounded-sm border border-white/15 bg-[#0A192F]/85 p-3 text-[#FAF8F5] backdrop-blur-md">
                  <img
                    src={ABOUT_CONTENT.secondaryImage}
                    alt={ABOUT_CONTENT.secondaryAlt}
                    className="img-vibrant h-12 w-16 shrink-0 rounded-sm border border-white/20 object-cover"
                  />
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#F5C451]">
                      Training, Culture &amp; HSE Assurance
                    </div>
                    <div className="truncate font-display text-sm font-semibold text-[#FAF8F5]">
                      Safety Leadership, BBS &amp; OISD System Audits
                    </div>
                  </div>
                </div>
              </div>
            </ScrollDepthStage>

            <div className="reveal-item rounded-sm border border-[#0F233C]/15 border-l-4 border-l-[#E5A93B] bg-white p-5 shadow-sm">
              <div className="text-xs font-bold uppercase tracking-[0.12em] text-[#C89D3C]">
                Our Commitment
              </div>
              <p className="mt-1.5 text-sm font-medium leading-relaxed text-[#181A1F] sm:text-base">
                To help organisations move beyond compliance towards a{' '}
                <ScrollHighlightText tone="gold">
                  proactive, preventive and sustainable culture of safety
                </ScrollHighlightText>
                , operational excellence and continuous improvement.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
