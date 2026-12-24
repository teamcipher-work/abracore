import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionConfig } from 'motion/react';
import { SubpageLayout } from '../components/SubpageLayout';
import type { InquiryPrefill } from '../data/abracoreContent';

gsap.registerPlugin(ScrollTrigger);

export function ContactPage() {
  const location = useLocation();
  const [prefill, setPrefill] = useState<InquiryPrefill | null>(null);

  useEffect(() => {
    const state = location.state as { prefill?: InquiryPrefill } | null;
    if (state?.prefill) {
      setPrefill(state.prefill);
    }
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 80);
    return () => window.clearTimeout(t);
  }, [location.state]);

  return (
    <MotionConfig reducedMotion="user">
      <SubpageLayout
        title="Contact Us | ABRACORE GLOBAL PRIVATE LIMITED"
        description="Submit a safety training, safety culture transformation, executive leadership workshop, or HSE audit enquiry to ABRACORE GLOBAL PRIVATE LIMITED and receive an instant reference code."
        canonicalPath="/contact"
        activeNav="/contact"
        eyebrow="Contact Us"
        heading="Connect With Our Safety Advisory Team"
        subtitle="Share your safety training, behaviour-based safety culture, leadership workshop, or HSE audit requirements. Every enquiry is assigned a tracking reference code."
        showContactSection
        prefill={prefill}
      />
    </MotionConfig>
  );
}
