"use client";

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { APPROACH_INTRO, APPROACH_STEPS } from '../data/abracoreContent';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useSectionReveal } from '../hooks/useSectionReveal';
import { prefersReducedMotion } from '../utils/motion';
import { PerimeterFillButton } from './PerimeterFillButton';
import { SplitText } from './motion/SplitText';

gsap.registerPlugin(ScrollTrigger);

export function ApproachSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const verticalBarRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState(0);
  const isDesktop = useMediaQuery('(min-width: 1024px)');

  useSectionReveal(sectionRef);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      if (!sectionRef.current) return;

      const canPinDesktop =
        isDesktop &&
        window.innerHeight >= 760 &&
        sectionRef.current.getBoundingClientRect().height + 64 <= window.innerHeight;

      if (canPinDesktop && progressBarRef.current) {
        gsap.fromTo(
          progressBarRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              pin: true,
              anticipatePin: 1,
              start: 'top 64px',
              end: '+=1600',
              scrub: 0.25,
              onUpdate: (self) => {
                const idx = Math.min(
                  APPROACH_STEPS.length - 1,
                  Math.floor(self.progress * APPROACH_STEPS.length)
                );
                setActiveStep(idx);
              },
            },
          }
        );
      } else if (isDesktop && progressBarRef.current) {
        gsap.fromTo(
          progressBarRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 72%',
              end: 'bottom 60%',
              scrub: 0.25,
              onUpdate: (self) => {
                const idx = Math.min(
                  APPROACH_STEPS.length - 1,
                  Math.floor(self.progress * APPROACH_STEPS.length)
                );
                setActiveStep(idx);
              },
            },
          }
        );
      } else if (!isDesktop && verticalBarRef.current) {
        gsap.fromTo(
          verticalBarRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 65%',
              end: 'bottom 55%',
              scrub: 0.25,
              onUpdate: (self) => {
                const idx = Math.min(
                  APPROACH_STEPS.length - 1,
                  Math.floor(self.progress * APPROACH_STEPS.length)
                );
                setActiveStep(idx);
              },
            },
          }
        );
      }
    }, sectionRef.current || undefined);

    ScrollTrigger.refresh();

    return () => {
      ctx.revert();
      ScrollTrigger.refresh();
    };
  }, [isDesktop]);

  return (
    <section
      ref={sectionRef}
      id="approach"
      className="relative z-10 scroll-mt-16 border-t border-[#E5E2DC] bg-[#FAF8F5] py-16 text-[#3A3F4B] sm:py-20 lg:py-14"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="max-w-3xl">
          <SplitText
            text="Five-Stage Engineering Execution Methodology"
            as="h2"
            splitBy="words"
            className="font-display text-3xl font-semibold tracking-[-0.025em] text-[#181A1F] sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]"
          />
          <div className="reveal-rule mt-4 h-[2px] w-16 bg-gradient-to-r from-[#E5A93B] to-[#0EA5E9]" />
          <p className="reveal-heading mt-5 text-base leading-relaxed text-[#3A3F4B]">
            {APPROACH_INTRO}
          </p>
        </div>

        {/* Desktop Horizontal Progress Rail (Gold -> Cyan Gradient) */}
        <div className="relative mt-14 hidden lg:block">
          <div className="h-[3px] w-full overflow-hidden rounded-full bg-[#E5E2DC]">
            <div
              ref={progressBarRef}
              className="h-full origin-left bg-gradient-to-r from-[#F5C451] via-[#E5A93B] to-[#06B6D4]"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>

          <div className="mt-8 grid grid-cols-5 gap-5">
            {APPROACH_STEPS.map((item, idx) => {
              const isReached = idx <= activeStep;
              return (
                <PerimeterFillButton
                  key={item.step}
                  active={isReached}
                  onClick={() => setActiveStep(idx)}
                  ariaPressed={isReached}
                  radius={4}
                  className="reveal-item card-elevated-light flex flex-col p-6 text-left"
                  inactiveClassName="border border-[#E5E2DC] bg-white/95 hover:border-[#0F233C]/35"
                >
                  <div className="flex h-full w-full flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span
                          className={`font-display text-sm font-bold tabular-nums ${
                            isReached ? 'text-[#F5C451]' : 'text-[#0F233C]'
                          }`}
                        >
                          {item.step}
                        </span>
                        <span
                          className={`h-2.5 w-2.5 rounded-full transition-all ${
                            isReached
                              ? 'bg-[#06B6D4] shadow-[0_0_10px_#06B6D4]'
                              : 'bg-[#E5E2DC]'
                          }`}
                        />
                      </div>
                      <h3 className="mt-4 font-display text-lg font-semibold">{item.title}</h3>
                      <p className="perimeter-subtext mt-2 text-sm leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                    <div
                      className={`mt-5 border-t pt-3 text-xs font-medium transition-colors ${
                        isReached ? 'border-white/15' : 'border-[#E5E2DC]'
                      }`}
                    >
                      {item.deliverable}
                    </div>
                  </div>
                </PerimeterFillButton>
              );
            })}
          </div>
        </div>

        {/* Mobile / Tablet Vertical Timeline */}
        <div className="relative mt-10 pl-7 lg:hidden">
          <div className="absolute bottom-2 left-2 top-2 w-[3px] overflow-hidden rounded-full bg-[#E5E2DC]">
            <div
              ref={verticalBarRef}
              className="h-full w-full origin-top bg-gradient-to-b from-[#F5C451] to-[#06B6D4]"
              style={{ transform: 'scaleY(0)' }}
            />
          </div>
          <div className="space-y-5">
            {APPROACH_STEPS.map((item, idx) => {
              const isReached = idx <= activeStep;
              return (
                <div key={item.step} className="reveal-item relative">
                  <span
                    className={`absolute -left-[25px] top-6 z-10 h-3 w-3 rounded-full border-2 border-[#FAF8F5] ${
                      isReached ? 'bg-[#C89D3C]' : 'bg-[#E5E2DC]'
                    }`}
                  />
                  <PerimeterFillButton
                    active={isReached}
                    onClick={() => setActiveStep(idx)}
                    ariaPressed={isReached}
                    radius={4}
                    className="w-full p-5 text-left"
                    inactiveClassName="border border-[#E5E2DC] bg-white"
                  >
                    <div className="w-full">
                      <div className="font-display text-sm font-semibold">
                        {item.step}. {item.title}
                      </div>
                      <p className="perimeter-subtext mt-2 text-sm leading-relaxed">
                        {item.description}
                      </p>
                      <div className="mt-3 text-xs font-medium">{item.deliverable}</div>
                    </div>
                  </PerimeterFillButton>
                </div>
              );
            })}
          </div>
        </div>

        <p className="mt-12 text-sm font-medium text-[#181A1F] sm:text-base">
          Our commitment is to build enduring partnerships and contribute to safer, smarter, and
          more efficient industries.
        </p>
      </div>
    </section>
  );
}
