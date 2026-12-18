import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionConfig } from 'motion/react';
import { SubpageLayout } from '../components/SubpageLayout';
import { FacilityBlueprint } from '../components/FacilityBlueprint';
import { SolutionConfigurator } from '../components/SolutionConfigurator';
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
        title="Technology & Innovation | ABRACORE GLOBAL"
        description="Explore Abracore Global's AI risk telemetry, IoT safety monitoring, drone inspection architecture, interactive Facility Blueprint, and Solution Configurator."
        canonicalPath="/technology"
        activeNav="/technology"
        eyebrow="Technology & Innovation"
        heading="Digitalised Safety & Engineered Facility Architecture"
        subtitle="Inspect our interactive facility zone blueprint and build a tailored engagement blueprint designed for industrial safety monitoring, real-time risk visibility, and regulatory compliance."
      >
        <FacilityBlueprint onSelectZoneForInquiry={handlePrefillToContact} />
        <SolutionConfigurator onApplyBlueprint={handlePrefillToContact} />
      </SubpageLayout>
    </MotionConfig>
  );
}
