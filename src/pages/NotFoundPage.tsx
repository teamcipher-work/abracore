import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, Send } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { COMPANY, QUICK_LINKS } from '../data/abracoreContent';

export function NotFoundPage() {
  return (
    <div className="flex min-h-[100dvh] flex-col justify-between bg-[#0F233C] py-8 pl-[max(var(--space-container),env(safe-area-inset-left))] pr-[max(var(--space-container),env(safe-area-inset-right))] pb-[max(2rem,env(safe-area-inset-bottom))] text-[#FAF8F5]">
      <SeoHead
        title="404 — Page Not Found | ABRACORE GLOBAL"
        description="The requested page could not be found on the ABRACORE GLOBAL PRIVATE LIMITED portal."
        canonicalPath="/404"
        noIndex
      />

      <header className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center gap-2.5 rounded-sm border border-[#E5A93B]/35 bg-[#0A192F] px-3.5 py-2 text-sm font-semibold text-[#FAF8F5] transition-colors hover:border-[#F5C451]"
        >
          <img
            src="/images/logo.jpg"
            alt={COMPANY.name}
            width={28}
            height={28}
            className="h-7 w-7 rounded-full bg-white object-cover ring-1 ring-[#F5C451]/60"
          />
          <span>{COMPANY.shortName}</span>
        </Link>

        <nav className="hidden flex-wrap items-center gap-5 text-sm font-medium text-[#D1D9E6] md:flex" aria-label="Recovery navigation">
          {QUICK_LINKS.slice(0, 5).map((link) => (
            <Link key={link.href} to={link.href} className="transition-colors hover:text-[#F5C451]">
              {link.label}
            </Link>
          ))}
        </nav>
      </header>

      <main className="mx-auto my-auto max-w-2xl py-12 text-center sm:py-16">
        <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-sm border border-[#C89D3C]/40 bg-[#173152] text-[#C89D3C]">
          <Compass className="h-7 w-7" aria-hidden="true" />
        </div>
        <p className="mt-6 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#F5C451]">
          Error 404 — Route Not Found
        </p>
        <h1 className="fluid-h2 mt-3 font-display font-bold text-[#FAF8F5]">
          This Blueprint Coordinate Does Not Exist
        </h1>
        <p className="prose-measure mx-auto mt-4 text-sm leading-relaxed text-[#D1D9E6] sm:text-base">
          The page you requested may have been relocated or the URL may contain a typo. Return to
          the main Abracore Global portal or explore our core services below.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
          <Link
            to="/"
            className="btn-gold-sheen inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-sm px-6 py-3 text-sm font-semibold text-[#0F233C] sm:w-auto"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
          <Link
            to="/contact"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-sm border border-white/25 bg-[#173152] px-6 py-3 text-sm font-semibold text-[#FAF8F5] transition-colors hover:border-[#C89D3C] sm:w-auto"
          >
            <Send className="h-4 w-4 text-[#F5C451]" aria-hidden="true" />
            <span>Contact Us</span>
          </Link>
        </div>
      </main>

      <footer className="mx-auto w-full max-w-[1440px] border-t border-white/10 pt-6 text-center text-xs text-[#D1D9E6]">
        {COMPANY.copyright}
      </footer>
    </div>
  );
}
