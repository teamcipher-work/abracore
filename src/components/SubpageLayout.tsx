import { useEffect, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { Navbar } from './Navbar';
import { ContactAndFooter } from './ContactAndFooter';
import { SeoHead } from './SeoHead';
import type { InquiryPrefill } from '../data/abracoreContent';

interface SubpageLayoutProps {
  title: string;
  description: string;
  canonicalPath: string;
  activeNav: string;
  eyebrow: string;
  heading: string;
  subtitle: string;
  showContactSection?: boolean;
  prefill?: InquiryPrefill | null;
  children: ReactNode;
}

export function SubpageLayout({
  title,
  description,
  canonicalPath,
  activeNav,
  eyebrow,
  heading,
  subtitle,
  showContactSection = false,
  prefill,
  children,
}: SubpageLayoutProps) {
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [canonicalPath]);

  const handleNavigate = (href: string) => {
    if (href.startsWith('/')) {
      navigate(href);
      return;
    }
    if (href.startsWith('#')) {
      const map: Record<string, string> = {
        '#home': '/',
        '#about': '/about',
        '#solutions': '/solutions',
        '#facility-blueprint': '/technology',
        '#industries': '/industries',
        '#approach': '/about',
        '#partnerships': '/partnerships',
        '#configurator': '/technology',
        '#contact': '/contact',
      };
      navigate(map[href] || '/');
    }
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-[#FAF8F5] text-[#181A1F]">
      <SeoHead title={title} description={description} canonicalPath={canonicalPath} />
      <Navbar activeSection={activeNav} onNavigate={handleNavigate} />

      <main className="pt-[65px]">
        {/* Atmospheric Deep-Navy Subpage Header */}
        <section className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-[#0A192F] via-[#0F233C] to-[#132C4B] py-14 text-[#FAF8F5] sm:py-20">
          <div className="bg-blueprint-dots pointer-events-none absolute inset-0 opacity-40" />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(560px circle at 85% 25%, rgba(14, 165, 233, 0.16), transparent 65%), radial-gradient(480px circle at 10% 85%, rgba(245, 196, 81, 0.1), transparent 65%)',
            }}
          />
          <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
            <nav
              aria-label="Breadcrumb"
              className="mb-5 flex items-center gap-1.5 text-xs font-medium text-[#D1D9E6]"
            >
              <Link to="/" className="transition-colors hover:text-[#F5C451]">
                Home
              </Link>
              <ChevronRight className="h-3.5 w-3.5 text-[#F5C451]" aria-hidden="true" />
              <span className="text-[#FAF8F5]">{eyebrow}</span>
            </nav>

            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#F5C451]">
              {eyebrow}
            </span>
            <h1 className="mt-2 max-w-4xl font-display text-3xl font-semibold tracking-tight text-[#FAF8F5] sm:text-4xl lg:text-5xl">
              {heading}
            </h1>
            <div className="mt-4 h-[2px] w-16 bg-gradient-to-r from-[#F5C451] to-[#06B6D4]" />
            <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#D1D9E6] sm:text-lg">
              {subtitle}
            </p>
          </div>
        </section>

        {children}

        {!showContactSection && (
          <section className="border-t border-[#E5E2DC] bg-white py-14">
            <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-10">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#0F233C]">
                  Ready to Discuss Your Facility or Project Scope?
                </h2>
                <p className="mt-1.5 text-sm text-[#3A3F4B]">
                  Connect with our HSE, EPC engineering, digitalisation, and OEM representation specialists.
                </p>
              </div>
              <Link
                to="/contact"
                className="btn-gold-sheen inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-sm px-6 py-3 text-sm font-semibold text-[#0F233C]"
              >
                <span>Submit Corporate Enquiry</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </section>
        )}

        <ContactAndFooter
          onNavigate={handleNavigate}
          prefill={prefill}
          showContactSection={showContactSection}
          sourcePage={canonicalPath}
        />
      </main>
    </div>
  );
}
