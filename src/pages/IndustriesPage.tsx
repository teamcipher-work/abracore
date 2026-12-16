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
        description="Sector-specific safety, EPC engineering, and technology solutions across Oil & Gas, Refineries, Petrochemicals, Fertilisers, Power, Steel, Manufacturing, Infrastructure, and PSUs."
        canonicalPath="/industries"
        activeNav="/industries"
        eyebrow="Industries We Serve"
        heading="Heavy Industry & Critical Infrastructure Sectors"
        subtitle="Tailored operational compliance, process safety engineering, and industrial hardware integration across nine core Indian industrial domains."
      >
        <IndustriesSection />
      </SubpageLayout>
    </MotionConfig>
  );
}
