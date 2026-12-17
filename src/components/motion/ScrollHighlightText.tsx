import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { prefersReducedMotion } from '../../utils/motion';

interface ScrollHighlightTextProps {
  children: ReactNode;
  tone?: 'gold' | 'navy' | 'cyan';
  className?: string;
}

const TONE_CLASSES: Record<'gold' | 'navy' | 'cyan', { bg: string; border: string; text: string }> = {
  gold: {
    bg: 'bg-gradient-to-r from-[#F5C451]/28 via-[#E5A93B]/20 to-[#F5C451]/12',
    border: 'border-b-2 border-[#E5A93B]',
    text: 'text-[#0F233C]',
  },
  navy: {
    bg: 'bg-gradient-to-r from-[#0F233C]/10 via-[#0EA5E9]/12 to-[#E5A93B]/10',
    border: 'border-b-2 border-[#0F233C]/70',
    text: 'text-[#0F233C]',
  },
  cyan: {
    bg: 'bg-gradient-to-r from-[#06B6D4]/22 via-[#0EA5E9]/16 to-[#06B6D4]/10',
    border: 'border-b-2 border-[#06B6D4]',
    text: 'text-[#FAF8F5]',
  },
};

/**
 * Scroll-triggered executive emphasis highlight:
 * Smoothly sweeps an amber-gold or navy highlight wash behind key phrases
 * as the reader scrolls down into the section.
 */
export function ScrollHighlightText({
  children,
  tone = 'gold',
  className = '',
}: ScrollHighlightTextProps) {
  const reduced = prefersReducedMotion();
  const styles = TONE_CLASSES[tone];

  if (reduced) {
    return (
      <span className={`inline rounded-[2px] px-1 py-0.5 font-semibold ${styles.bg} ${styles.border} ${styles.text} ${className}`}>
        {children}
      </span>
    );
  }

  return (
    <span className={`relative inline-block rounded-[2px] px-1 font-semibold ${styles.text} ${className}`}>
      <motion.span
        aria-hidden="true"
        initial={{ scaleX: 0, opacity: 0.25 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.7 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: 'left center' }}
        className={`pointer-events-none absolute inset-0 -z-0 rounded-[2px] ${styles.bg} ${styles.border}`}
      />
      <span className="relative z-10">{children}</span>
    </span>
  );
}
