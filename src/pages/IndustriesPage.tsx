import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionConfig } from 'motion/react';
import { SubpageLayout } from '../components/SubpageLayout';
import { IndustriesSection } from '../components/IndustriesSection';

gsap.registerPlugin(ScrollTrigger);

export function IndustriesPage() {
  useEffect(() => {
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 80);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <SubpageLayout
        title="Industries We Serve | ABRACORE GLOBAL"
        description="Sector-specific safety training, safety culture transformation, leadership workshops, and independent HSE audits across Oil & Gas, Refineries, Petrochemicals, Fertilisers, Power, Steel, Manufacturing, Infrastructure, and PSUs."
        canonicalPath="/industries"
        activeNav="/industries"
        eyebrow="Industries We Serve"
        heading="Safety Training & Culture Across Core Industrial Sectors"
        subtitle="Tailored safety training, safety culture transformation, leadership workshops, and independent HSE audits across nine core Indian industrial domains."
      >
        <IndustriesSection />
      </SubpageLayout>
    </MotionConfig>
  );
}
