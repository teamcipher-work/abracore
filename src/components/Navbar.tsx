"use client";

import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { COMPANY } from '../data/abracoreContent';
import { PerimeterFillButton } from './PerimeterFillButton';

const NAV_LINKS = [
  { label: 'About', href: '/about', homeAnchor: '#about' },
  { label: 'Solutions', href: '/solutions', homeAnchor: '#solutions' },
  { label: 'Industries', href: '/industries', homeAnchor: '#industries' },
  { label: 'Technology', href: '/technology', homeAnchor: '#facility-blueprint' },
  { label: 'Partnerships', href: '/partnerships', homeAnchor: '#partnerships' },
  { label: 'Contact Us', href: '/contact', homeAnchor: '#contact' },
];

const DESKTOP_NAV_ITEM_SIZE =
  'h-10 w-[124px] px-3 text-sm font-semibold whitespace-nowrap';

interface NavbarProps {
  activeSection: string | null;
  onNavigate: (href: string) => void;
}

export function Navbar({ activeSection, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();
  const { pathname } = useLocation();
  const isHome = pathname === '/';

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const next = latest > 24;
    if (next !== scrolled) setScrolled(next);
  });

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: { href: string; homeAnchor: string },
  ) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigate(isHome ? item.homeAnchor : item.href);
  };

  const isItemActive = (item: { href: string; homeAnchor: string }) => {
    if (isHome) {
      return activeSection === item.homeAnchor || activeSection === item.href;
    }
    return pathname === item.href || activeSection === item.href;
  };

  return (
    <header
      data-intro-nav
      className={`fixed left-0 right-0 top-0 z-50 h-[65px] border-b transition-[background-color,box-shadow,border-color] duration-300 ${
        scrolled
          ? 'border-[#0F233C]/10 bg-[#FAF8F5]/85 shadow-[0_8px_30px_-12px_rgba(10,25,47,0.18)] backdrop-blur-md'
          : 'border-[#E5E2DC] bg-[#FAF8F5]/95 backdrop-blur-sm'
      }`}
    >
      <div className="flex h-full w-full items-center justify-between px-6 lg:px-10">
        {/* Left-Edge Brand Mark */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, { href: '/', homeAnchor: '#home' })}
          className="flex h-10 shrink-0 items-center gap-2.5 rounded-sm border border-[#E5A93B]/30 bg-gradient-to-r from-[#0A192F] to-[#0F233C] px-3.5 text-[#FAF8F5] shadow-[0_4px_14px_-4px_rgba(15,35,60,0.45)] transition-all duration-200 hover:border-[#F5C451]/60"
          aria-label={COMPANY.name}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 36 36"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <polygon
              points="18,2 32,10 32,26 18,34 4,26 4,10"
              stroke="#C89D3C"
              strokeWidth="2.2"
              fill="none"
            />
            <polygon points="18,9 26,24 10,24" stroke="#FAF8F5" strokeWidth="1.8" fill="none" />
          </svg>
          <span className="font-display text-sm font-bold tracking-tight text-[#FAF8F5]">
            Abracore Global
          </span>
        </a>

        {/* Right-Aligned Editorial Navigation Links with Scroll-Spy Border-Draw & Fill */}
        <nav
          className="ml-auto hidden items-center gap-2 lg:flex xl:gap-3.5"
          aria-label="Primary navigation"
        >
          {NAV_LINKS.map((item) => {
            const active = isItemActive(item);
            return (
              <PerimeterFillButton
                key={item.href}
                as="a"
                href={item.href}
                active={active}
                ariaCurrent={active ? 'location' : undefined}
                onClick={(e) => handleLinkClick(e as React.MouseEvent<HTMLAnchorElement>, item)}
                radius={4}
                inactiveUnderline
                className={`${DESKTOP_NAV_ITEM_SIZE} justify-center`}
                inactiveClassName="text-[#181A1F] hover:text-[#0F233C]"
              >
                <span className="flex w-full items-center justify-center">{item.label}</span>
              </PerimeterFillButton>
            );
          })}
        </nav>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-sm border border-[#E5E2DC] bg-white text-[#0F233C] transition-colors hover:border-[#C89D3C] lg:hidden"
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-[#E5E2DC] bg-[#FAF8F5] lg:hidden"
          >
            <nav className="flex flex-col gap-2 px-6 py-4" aria-label="Mobile navigation">
              {NAV_LINKS.map((item, idx) => {
                const isActive = isItemActive(item);
                return (
                  <motion.a
                    key={item.href}
                    href={item.href}
                    onClick={(e) => handleLinkClick(e, item)}
                    aria-current={isActive ? 'location' : undefined}
                    initial={{ x: -12, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ duration: 0.24, delay: idx * 0.035, ease: [0.22, 1, 0.36, 1] }}
                    className={`flex min-h-[44px] items-center rounded-[4px] px-3.5 text-sm font-medium transition-colors duration-200 ${
                      isActive
                        ? 'bg-[#0F233C] text-[#FAF8F5]'
                        : 'text-[#181A1F] hover:bg-white hover:text-[#0F233C]'
                    }`}
                  >
                    {item.label}
                  </motion.a>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
