import { Link } from 'react-router-dom';
import { ArrowLeft, Compass, Send } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { COMPANY } from '../data/abracoreContent';

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#0F233C] px-6 py-12 text-[#FAF8F5]">
      <SeoHead
        title="404 — Page Not Found | ABRACORE GLOBAL"
        description="The requested page could not be found on the ABRACORE GLOBAL PRIVATE LIMITED portal."
        canonicalPath="/404"
        noIndex
      />

      <div className="mx-auto w-full max-w-[1440px]">
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 rounded-sm border border-white/15 bg-[#173152] px-4 py-2 text-sm font-semibold text-[#FAF8F5] transition-colors hover:border-[#C89D3C]"
        >
          <svg width="20" height="20" viewBox="0 0 36 36" fill="none" aria-hidden="true">
            <polygon
              points="18,2 32,10 32,26 18,34 4,26 4,10"
              stroke="#C89D3C"
              strokeWidth="2.2"
              fill="none"
            />
            <polygon points="18,9 26,24 10,24" stroke="#FAF8F5" strokeWidth="1.8" fill="none" />
          </svg>
          <span>{COMPANY.shortName}</span>
        </Link>
      </div>

      <main className="mx-auto my-auto max-w-2xl py-16 text-center">
        <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-sm border border-[#C89D3C]/40 bg-[#173152] text-[#C89D3C]">
          <Compass className="h-7 w-7" aria-hidden="true" />
        </div>
        <p className="mt-6 font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#C89D3C]">
          Error 404 — Route Not Found
        </p>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#FAF8F5] sm:text-5xl">
          This Blueprint Coordinate Does Not Exist
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#D1D9E6]">
          The page you requested may have been relocated or the URL may contain a typo. Return to
          the main Abracore Global portal or contact our technical team directly.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/"
            className="btn-gold-sheen inline-flex min-h-[44px] items-center gap-2 rounded-sm px-6 py-3 text-sm font-semibold text-[#0F233C]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
          <Link
            to="/contact"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-white/25 bg-[#173152] px-6 py-3 text-sm font-semibold text-[#FAF8F5] transition-colors hover:border-[#C89D3C]"
          >
            <Send className="h-4 w-4 text-[#C89D3C]" aria-hidden="true" />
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
