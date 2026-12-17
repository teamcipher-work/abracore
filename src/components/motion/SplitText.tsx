"use client";

import { useMemo, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { useReducedMotion } from 'motion/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span';

export interface SplitTextProps {
  text: string;
  as?: HeadingTag;
  splitBy?: 'words' | 'chars';
  trigger?: 'mount' | 'scroll';
  align?: 'left' | 'center';
  delay?: number;
  stagger?: number;
  duration?: number;
  className?: string;
}

export function SplitText({
  text,
  as: Component = 'h2',
  splitBy = 'words',
  trigger = 'scroll',
  align = 'left',
  delay = 0,
  stagger = 0.028,
  duration = 0.56,
  className = '',
}: SplitTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const words = useMemo(() => text.trim().split(/\s+/), [text]);

  useGSAP(
    () => {
      if (shouldReduceMotion || !containerRef.current) return;

      const targets = gsap.utils.toArray<HTMLElement>('.split-unit', containerRef.current);
      if (targets.length === 0) return;

      const tweenVars: gsap.TweenVars = {
        yPercent: 0,
        opacity: 1,
        duration,
        delay,
        stagger,
        ease: 'power3.out',
      };

      if (trigger === 'scroll') {
        tweenVars.scrollTrigger = {
          trigger: containerRef.current,
          start: 'top 92%',
          once: true,
        };
      }

      gsap.fromTo(targets, { yPercent: 105, opacity: 0 }, tweenVars);
    },
    {
      scope: containerRef,
      dependencies: [text, splitBy, trigger, delay, stagger, duration, shouldReduceMotion],
    }
  );

  if (shouldReduceMotion) {
    return <Component className={className}>{text}</Component>;
  }

  return (
    <div ref={containerRef} className="max-w-full">
      <Component className={className}>
        <span className="sr-only">{text}</span>
        <span
          aria-hidden="true"
          className={`inline-flex flex-wrap gap-x-[0.26em] ${
            align === 'center' ? 'justify-center' : 'justify-start'
          }`}
        >
          {words.map((word, wordIndex) => {
            if (splitBy === 'words') {
              return (
                <span
                  key={`${word}-${wordIndex}`}
                  className="inline-block overflow-hidden pb-[0.22em] -mb-[0.22em]"
                >
                  <span className="split-unit inline-block will-change-transform">{word}</span>
                </span>
              );
            }

            return (
              <span
                key={`${word}-${wordIndex}`}
                className="inline-flex overflow-hidden pb-[0.22em] -mb-[0.22em]"
              >
                {Array.from(word).map((char, charIndex) => (
                  <span
                    key={`${char}-${charIndex}`}
                    className="split-unit inline-block will-change-transform"
                  >
                    {char}
                  </span>
                ))}
              </span>
            );
          })}
        </span>
      </Component>
    </div>
  );
}
