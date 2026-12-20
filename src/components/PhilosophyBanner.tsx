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
          loading="lazy"
          decoding="async"
          className="img-vibrant h-full w-full object-cover object-center opacity-65"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(120deg, rgba(11, 25, 44, 0.92) 0%, rgba(15, 35, 60, 0.72) 55%, rgba(11, 25, 44, 0.84) 100%)',
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="max-w-4xl">
          <div className="reveal-rule h-[2px] w-16 bg-[#C89D3C]" />
          <h2 className="reveal-heading mt-6 font-display text-3xl font-semibold tracking-[-0.03em] text-[#FAF8F5] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
            {PHILOSOPHY_BANNER.headline}
          </h2>
          <p className="reveal-heading mt-5 max-w-2xl text-base leading-relaxed text-[#D1D9E6] sm:text-lg">
            {PHILOSOPHY_BANNER.subCopy}
          </p>
        </div>
      </div>
    </section>
  );
}
