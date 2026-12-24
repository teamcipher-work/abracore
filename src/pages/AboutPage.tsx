import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionConfig } from 'motion/react';
import { SubpageLayout } from '../components/SubpageLayout';
import { AboutSection } from '../components/AboutSection';
import { LeadershipSection } from '../components/LeadershipSection';
import { FieldAndKeynoteShowcase } from '../components/FieldAndKeynoteShowcase';
import { WhyAndVisionSection } from '../components/WhyAndVisionSection';
import { ApproachSection } from '../components/ApproachSection';

gsap.registerPlugin(ScrollTrigger);

export function AboutPage() {
  useEffect(() => {
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 80);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <SubpageLayout
        title="About Us — Vision, Mission & Approach | ABRACORE GLOBAL"
        description="Learn about ABRACORE GLOBAL PRIVATE LIMITED's vision, mission, 5-pillar execution methodology, and commitment to safety leadership, workforce competence, and proactive safety culture."
        canonicalPath="/about"
        activeNav="/about"
        eyebrow="About Abracore Global"
        heading="Vision, Mission & Disciplined Industrial Execution"
        subtitle="Building Safer Industries. Enabling Smarter Operations. Delivering Sustainable Solutions across India's heavy industry and PSU ecosystem."
      >
        <AboutSection />
        <LeadershipSection />
        <FieldAndKeynoteShowcase />
        <WhyAndVisionSection />
        <ApproachSection />
      </SubpageLayout>
    </MotionConfig>
  );
}
