import { useEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from '../utils/motion';

gsap.registerPlugin(ScrollTrigger);

function visibleOnly(nodeList: NodeListOf<Element>): HTMLElement[] {
  return Array.from(nodeList).filter(
    (node): node is HTMLElement => node instanceof HTMLElement && node.getClientRects().length > 0
  );
}

/**
 * Wires cohesive ScrollTrigger transitions inside a section:
 * - `.reveal-heading`: staggered upward reveal (y: 24 -> 0, opacity: 0 -> 1, power3.out)
 * - `.reveal-rule`: brushed-gold horizontal divider expand (scaleX: 0 -> 1, origin left)
 * - `.reveal-item`: row-batched staggered card / block entrance as each item enters viewport
 * - `.reveal-media`: subtle scale settle (scale: 1.04 -> 1) when entering viewport
 *
 * Uses `gsap.matchMedia()` across the 1024px desktop boundary so elements toggled
 * between mobile and desktop views re-initialize cleanly on resize/orientation change.
 */
export function useSectionReveal(sectionRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (prefersReducedMotion() || !sectionRef.current) return;

    const el = sectionRef.current;
    const mm = gsap.matchMedia();

    const setupTriggers = () => {
      const headings = visibleOnly(el.querySelectorAll('.reveal-heading'));
      if (headings.length > 0) {
        gsap.fromTo(
          headings,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.68,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 84%',
              once: true,
            },
          }
        );
      }

      const rules = visibleOnly(el.querySelectorAll('.reveal-rule'));
      if (rules.length > 0) {
        gsap.fromTo(
          rules,
          { scaleX: 0, transformOrigin: 'left center' },
          {
            scaleX: 1,
            duration: 0.62,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 84%',
              once: true,
            },
          }
        );
      }

      const items = visibleOnly(el.querySelectorAll('.reveal-item'));
      if (items.length > 0) {
        gsap.set(items, { y: 20, opacity: 0 });
        ScrollTrigger.batch(items, {
          start: 'top 95%',
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, {
              y: 0,
              opacity: 1,
              duration: 0.6,
              stagger: 0.06,
              ease: 'power3.out',
              overwrite: true,
              clearProps: 'transform,opacity',
            });
          },
        });
      }

      const media = visibleOnly(el.querySelectorAll('.reveal-media'));
      media.forEach((m) => {
        gsap.fromTo(
          m,
          { scale: 1.03 },
          {
            scale: 1,
            duration: 0.85,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: m,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });
    };

    mm.add('(min-width: 1024px)', setupTriggers);
    mm.add('(max-width: 1023px)', setupTriggers);

    const onResize = () => {
      ScrollTrigger.refresh();
    };
    window.addEventListener('orientationchange', onResize);

    return () => {
      window.removeEventListener('orientationchange', onResize);
      mm.revert();
    };
  }, [sectionRef]);
}
