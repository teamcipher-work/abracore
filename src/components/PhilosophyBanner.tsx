"use client";

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PHILOSOPHY_BANNER } from '../data/abracoreContent';
import { useSectionReveal } from '../hooks/useSectionReveal';
import { prefersReducedMotion } from '../utils/motion';

gsap.registerPlugin(ScrollTrigger);

export function PhilosophyBanner() {
  const bannerRef = useRef<HTMLElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useSectionReveal(bannerRef);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      if (!bannerRef.current || !imgRef.current) return;
      gsap.fromTo(
        imgRef.current,
        { yPercent: -10, scale: 1.14 },
        {
          yPercent: 10,
          scale: 1.14,
          ease: 'none',
          scrollTrigger: {
            trigger: bannerRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }, bannerRef.current || undefined);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={bannerRef}
      aria-label="Business Philosophy"
      className="relative overflow-hidden bg-[#0A192F] py-24 text-[#FAF8F5] sm:py-32"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          ref={imgRef}
          src={PHILOSOPHY_BANNER.image}
          alt={PHILOSOPHY_BANNER.imageAlt}
          className="img-vibrant h-full w-full object-cover object-center opacity-75"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(120deg, rgba(10, 25, 47, 0.88) 0%, rgba(15, 35, 60, 0.62) 55%, rgba(10, 25, 47, 0.78) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(600px circle at 20% 50%, rgba(245, 196, 81, 0.14), transparent 65%), radial-gradient(600px circle at 80% 45%, rgba(14, 165, 233, 0.14), transparent 65%)',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="max-w-4xl">
          <div className="reveal-rule h-[2px] w-20 bg-gradient-to-r from-[#F5C451] to-[#06B6D4]" />
          <h2 className="reveal-heading mt-6 font-display text-3xl font-semibold tracking-[-0.025em] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
            <span className="bg-gradient-to-r from-[#FAF8F5] via-[#F5C451] to-[#38BDF8] bg-clip-text text-transparent">
              {PHILOSOPHY_BANNER.headline}
            </span>
          </h2>
          <p className="reveal-heading mt-5 max-w-2xl text-base leading-relaxed text-[#D1D9E6] sm:text-lg">
            {PHILOSOPHY_BANNER.subCopy}
          </p>
        </div>
      </div>
    </section>
  );
}
