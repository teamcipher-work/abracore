import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionConfig } from 'motion/react';
import { SubpageLayout } from '../components/SubpageLayout';
import { PartnershipsSection } from '../components/PartnershipsSection';

gsap.registerPlugin(ScrollTrigger);

export function PartnershipsPage() {
  useEffect(() => {
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 80);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <SubpageLayout
        title="Global Partnerships | ABRACORE GLOBAL"
        description="Discover how ABRACORE GLOBAL connects international safety technology providers, HSE & behavioural safety institutions, and monitoring specialists across Europe, North America, East Asia, and the Middle East with Indian industry."
        canonicalPath="/partnerships"
        activeNav="/partnerships"
        eyebrow="Global Partnerships"
        heading="Global Safety Training, Culture & Technology Alliances"
        subtitle="Strategic safety capability, behavioural culture, and monitoring technology alliances across Europe/DACH, North America, East Asia, and the Middle East."
      >
        <PartnershipsSection />
      </SubpageLayout>
    </MotionConfig>
  );
}
