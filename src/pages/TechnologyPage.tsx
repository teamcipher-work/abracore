import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionConfig } from 'motion/react';
import { SubpageLayout } from '../components/SubpageLayout';
import { FacilityBlueprint } from '../components/FacilityBlueprint';
import type { InquiryType } from '../data/abracoreContent';

gsap.registerPlugin(ScrollTrigger);

export function TechnologyPage() {
  const navigate = useNavigate();

  useEffect(() => {
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 80);
    return () => window.clearTimeout(t);
  }, []);

  const handlePrefillToContact = (inquiryType: InquiryType, message: string) => {
    navigate('/contact', {
      state: {
        prefill: {
          inquiryType,
          message,
          nonce: Date.now(),
        },
      },
    });
  };

  return (
    <MotionConfig reducedMotion="user">
      <SubpageLayout
        title="Safety Engagement & Digital Enablers | ABRACORE GLOBAL"
        description="Explore Abracore Global's interactive Safety Culture & Engagement Architecture and how digital safety enablers reinforce training retention, behavioural visibility, and real-time risk assurance."
        canonicalPath="/technology"
        activeNav="/technology"
        eyebrow="Technology & Safety Enablers"
        heading="Safety Engagement Framework & Digital Safety Enablers"
        subtitle="Explore how interactive safety culture frameworks and digital safety tools reinforce training retention, behavioural visibility, and real-time risk assurance."
      >
        <FacilityBlueprint onSelectZoneForInquiry={handlePrefillToContact} />
      </SubpageLayout>
    </MotionConfig>
  );
}
