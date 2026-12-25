"use client";

import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { COMPANY } from '../data/abracoreContent';
import { checkAdminSession } from '../lib/adminApi';
import {
  isFirebaseClientConfigured,
  logoutAdmin,
  onFirebaseAuthChange,
} from '../lib/firebase/client';
import { PerimeterFillButton } from './PerimeterFillButton';

const NAV_LINKS = [
  { label: 'About Us', href: '/about', homeAnchor: '#about' },
  { label: 'Our Solutions', href: '/solutions', homeAnchor: '#solutions' },
  { label: 'Industries', href: '/industries', homeAnchor: '#industries' },
  { label: 'Technology & Innovation', href: '/technology', homeAnchor: '#facility-blueprint' },
  { label: 'Global Partnerships', href: '/partnerships', homeAnchor: '#partnerships' },
  { label: 'Contact Us', href: '/contact', homeAnchor: '#contact' },
];

const DESKTOP_NAV_ITEM_SIZE =
  'h-9 px-1.5 xl:px-2.5 2xl:px-3.5 text-[12px] xl:text-[13px] 2xl:text-sm font-semibold whitespace-nowrap';

interface NavbarProps {
  activeSection: string | null;
  onNavigate: (href: string) => void;
}

export function Navbar({ activeSection, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [authEmail, setAuthEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { scrollY } = useScroll();
  const { pathname } = useLocation();
  const isHome = pathname === '/';

  useEffect(() => {
    if (!isFirebaseClientConfigured()) return;
    let active = true;
    return onFirebaseAuthChange(async (user) => {
      if (!active) return;
      const nextEmail = user?.email ?? null;
      setAuthEmail(nextEmail);
      if (!user) {
        setIsAdmin(false);
        return;
      }
      const token = await user.getIdToken().catch(() => null);
      const adminOk = await checkAdminSession(token);
      if (active) setIsAdmin(adminOk);
    });
  }, []);

  const portalHref = authEmail ? (isAdmin ? '/admin' : '/dashboard') : '/login';
  const portalLabel = authEmail ? (isAdmin ? 'Admin' : 'My Enquiries') : 'Sign In';

  const handleSignOut = async () => {
    setMobileOpen(false);
    await logoutAdmin().catch(() => {});
    setAuthEmail(null);
    setIsAdmin(false);
    if (pathname.startsWith('/admin') || pathname.startsWith('/dashboard')) {
      onNavigate('/');
    }
  };

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const next = latest > 24;
    if (next !== scrolled) setScrolled(next);
  });

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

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
          ? 'border-[#0F233C]/10 bg-[#FAF8F5]/90 shadow-[0_8px_30px_-12px_rgba(10,25,47,0.18)] backdrop-blur-md'
          : 'border-[#E5E2DC] bg-[#FAF8F5]/95 backdrop-blur-sm'
      }`}
    >
      <div className="flex h-full w-full items-center justify-between gap-2 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:pl-[max(1.5rem,env(safe-area-inset-left))] sm:pr-[max(1.5rem,env(safe-area-inset-right))] lg:pl-[max(1.5rem,env(safe-area-inset-left))] lg:pr-[max(1.5rem,env(safe-area-inset-right))] xl:pl-[max(2rem,env(safe-area-inset-left))] xl:pr-[max(2rem,env(safe-area-inset-right))]">
        {/* Left-Edge Brand Mark */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, { href: '/', homeAnchor: '#home' })}
          className="group flex h-11 shrink-0 items-center gap-2 rounded-sm px-1 text-[#0F233C] transition-opacity duration-200 hover:opacity-85 xl:gap-2.5"
          aria-label={COMPANY.name}
        >
          <img
            src="/images/logo.jpg"
            alt={COMPANY.name}
            width={34}
            height={34}
            className="h-8 w-8 shrink-0 rounded-full bg-white object-cover ring-1 ring-[#0F233C]/15 transition-transform duration-200 group-hover:scale-[1.03]"
          />
          <div className="flex flex-col leading-none">
            <span className="font-display text-sm font-bold tracking-tight text-[#0F233C] whitespace-nowrap">
              Abracore Global
            </span>
            <span className="hidden text-[9px] font-semibold uppercase tracking-[0.12em] text-[#3A3F4B] sm:block lg:hidden xl:block">
              Safety Culture &amp; HSE Advisory
            </span>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-0.5 xl:gap-1 2xl:gap-1.5 lg:flex" aria-label="Primary navigation">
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
          <a
            href={portalHref}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(portalHref);
            }}
            className="ml-1 inline-flex h-9 shrink-0 items-center justify-center rounded-sm border border-[#0F233C]/20 bg-[#0F233C] px-2.5 xl:px-3.5 text-xs font-semibold whitespace-nowrap text-[#FAF8F5] transition-colors hover:border-[#E5A93B] hover:bg-[#173152]"
          >
            {portalLabel}
          </a>
          {authEmail && (
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-[#E5E2DC] bg-white px-2.5 text-xs font-semibold whitespace-nowrap text-[#3A3F4B] transition-colors hover:border-[#C89D3C] hover:text-[#0F233C]"
            >
              Sign Out
            </button>
          )}
        </nav>

        {/* Mobile Menu Trigger (44x44px touch target) */}
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-[#E5E2DC] bg-white text-[#0F233C] transition-colors hover:border-[#C89D3C] lg:hidden"
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Backdrop Tap-to-Close Overlay + Scrollable Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              key="mobile-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
              className="fixed inset-0 top-[65px] z-40 bg-[#0A192F]/55 backdrop-blur-xs lg:hidden"
            />
            <motion.div
              id="mobile-nav-drawer"
              key="mobile-drawer"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-50 max-h-[calc(100dvh-65px)] overflow-y-auto overscroll-contain border-t border-[#E5E2DC] bg-[#FAF8F5] shadow-2xl lg:hidden"
            >
              <nav
                className="mx-auto flex max-w-2xl flex-col gap-1.5 px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6"
                aria-label="Mobile navigation"
              >
                {NAV_LINKS.map((item, idx) => {
                  const isActive = isItemActive(item);
                  return (
                    <motion.a
                      key={item.href}
                      href={item.href}
                      onClick={(e) => handleLinkClick(e, item)}
                      aria-current={isActive ? 'location' : undefined}
                      initial={{ x: -10, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ duration: 0.22, delay: idx * 0.03, ease: [0.22, 1, 0.36, 1] }}
                      className={`flex min-h-[46px] items-center justify-between rounded-[4px] px-4 text-base font-medium transition-colors duration-200 ${
                        isActive
                          ? 'bg-[#0F233C] text-[#FAF8F5]'
                          : 'text-[#181A1F] hover:bg-white hover:text-[#0F233C]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 rounded-full ${
                          isActive ? 'bg-[#F5C451]' : 'bg-[#E5E2DC]'
                        }`}
                      />
                    </motion.a>
                  );
                })}
                <a
                  href={portalHref}
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileOpen(false);
                    onNavigate(portalHref);
                  }}
                  className="mt-2 flex min-h-[46px] items-center justify-center rounded-[4px] bg-[#0F233C] px-4 text-base font-semibold text-[#FAF8F5] transition-colors hover:bg-[#173152]"
                >
                  {authEmail ? `${portalLabel} (${authEmail})` : 'Sign In / Portal'}
                </a>
                {authEmail && (
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="flex min-h-[46px] cursor-pointer items-center justify-center rounded-[4px] border border-[#E5E2DC] bg-white px-4 text-base font-semibold text-[#0F233C]"
                  >
                    Sign Out
                  </button>
                )}
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
