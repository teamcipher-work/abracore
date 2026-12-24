import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionConfig } from 'motion/react';
import { Navbar } from '../components/Navbar';
import { HeroSection } from '../components/HeroSection';
import { AboutSection } from '../components/AboutSection';
import { LeadershipSection } from '../components/LeadershipSection';
import { FieldAndKeynoteShowcase } from '../components/FieldAndKeynoteShowcase';
import { PhilosophyBanner } from '../components/PhilosophyBanner';
import { VerticalsSection } from '../components/VerticalsSection';
import { EngagementFormatsSection } from '../components/EngagementFormatsSection';
import { FacilityBlueprint } from '../components/FacilityBlueprint';
import { IndustriesSection } from '../components/IndustriesSection';
import { ApproachSection } from '../components/ApproachSection';
import { PartnershipsSection } from '../components/PartnershipsSection';
import { WhyAndVisionSection } from '../components/WhyAndVisionSection';
import { ContactAndFooter } from '../components/ContactAndFooter';
import { ScrollProgressRail } from '../components/motion/ScrollProgressRail';
import { SeoHead } from '../components/SeoHead';
import { useActiveSection } from '../hooks/useActiveSection';
import type { InquiryPrefill, InquiryType } from '../data/abracoreContent';
import { prefersReducedMotion } from '../utils/motion';

gsap.registerPlugin(ScrollTrigger);

export function HomePage() {
  const lenisRef = useRef<Lenis | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const [inquiryPrefill, setInquiryPrefill] = useState<InquiryPrefill | null>(null);
  const { activeHref, lockActiveSection } = useActiveSection();
  const navigate = useNavigate();

  useEffect(() => {
    if (prefersReducedMotion()) {
      return;
    }

    const lenis = new Lenis({
      autoRaf: false,
      duration: 1.0,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const update = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    const onFontsOrLoad = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(onFontsOrLoad);
    window.addEventListener('load', onFontsOrLoad);
    window.addEventListener('resize', onFontsOrLoad);
    window.addEventListener('orientationchange', onFontsOrLoad);

    return () => {
      window.removeEventListener('load', onFontsOrLoad);
      window.removeEventListener('resize', onFontsOrLoad);
      window.removeEventListener('orientationchange', onFontsOrLoad);
      gsap.ticker.remove(update);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useLayoutEffect(() => {
    if (prefersReducedMotion() || !rootRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      const navEl = rootRef.current?.querySelector('[data-intro-nav]');
      const leftEls = rootRef.current?.querySelectorAll('[data-hero-enter-left]');
      const fadeEls = rootRef.current?.querySelectorAll('[data-hero-fade]');

      if (navEl) gsap.set(navEl, { yPercent: -100, opacity: 0 });
      if (leftEls?.length) gsap.set(leftEls, { x: -64, opacity: 0 });
      if (fadeEls?.length) gsap.set(fadeEls, { opacity: 0 });

      const tl = gsap.timeline();

      if (navEl) {
        tl.to(navEl, { yPercent: 0, opacity: 1, duration: 0.5, ease: 'power3.out' }, 0.08);
      }

      if (leftEls?.length) {
        tl.to(
          leftEls,
          { x: 0, opacity: 1, duration: 0.65, stagger: 0.07, ease: 'power3.out' },
          0.16,
        );
      }

      if (fadeEls?.length) {
        tl.to(fadeEls, { opacity: 1, duration: 0.55, ease: 'power2.inOut' }, 0.35);
      }
    }, rootRef.current);

    return () => ctx.revert();
  }, []);

  const handleNavigate = useCallback(
    (href: string, offset = -64) => {
      if (href.startsWith('/')) {
        navigate(href);
        return;
      }

      const target = document.querySelector(href);
      if (!target) return;

      lockActiveSection(href);

      if (lenisRef.current) {
        lenisRef.current.start();
        const scrollMargin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
        lenisRef.current.scrollTo(target as HTMLElement, { offset: scrollMargin ? 0 : offset });
      } else {
        target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      }
    },
    [lockActiveSection, navigate],
  );

  const handlePrefillInquiry = useCallback(
    (inquiryType: InquiryType, message: string) => {
      setInquiryPrefill({
        inquiryType,
        message,
        nonce: Date.now(),
      });
      handleNavigate('#contact');
    },
    [handleNavigate],
  );

  return (
    <MotionConfig reducedMotion="user">
      <SeoHead
        title="ABRACORE GLOBAL | Safety Training, Safety Culture & HSE Assurance"
        description="ABRACORE GLOBAL PRIVATE LIMITED empowers industrial organisations through customised HSE training, behaviour-based safety culture transformation, executive leadership workshops, and independent safety audits across India."
        canonicalPath="/"
      />
      <div ref={rootRef} className="min-h-screen overflow-x-clip bg-[#FAF8F5] text-[#181A1F]">
        <ScrollProgressRail />
        <Navbar activeSection={activeHref} onNavigate={handleNavigate} />
        <main>
          <HeroSection onNavigate={handleNavigate} />
          <AboutSection />
          <LeadershipSection />
          <FieldAndKeynoteShowcase />
          <VerticalsSection onNavigate={handleNavigate} />
          <EngagementFormatsSection onNavigate={handleNavigate} />
          <FacilityBlueprint onSelectZoneForInquiry={handlePrefillInquiry} />
          <IndustriesSection />
          <PhilosophyBanner />
          <ApproachSection />
          <PartnershipsSection />
          <WhyAndVisionSection />
          <ContactAndFooter onNavigate={handleNavigate} prefill={inquiryPrefill} sourcePage="/" />
        </main>
      </div>
    </MotionConfig>
  );
}
