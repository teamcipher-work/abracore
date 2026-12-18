import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';

const CONSENT_COOKIE_NAME = 'abracore_cookie_consent';
const CONSENT_MAX_AGE_SECONDS = 180 * 24 * 60 * 60; // 180 days

type ConsentChoice = 'essential' | 'all';

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const parts = document.cookie.split(';');
  for (const part of parts) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    if (k === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return null;
}

function writeConsentCookie(choice: ConsentChoice): void {
  if (typeof document === 'undefined') return;
  const parts = [
    `${CONSENT_COOKIE_NAME}=${encodeURIComponent(choice)}`,
    'Path=/',
    'SameSite=Lax',
    `Max-Age=${CONSENT_MAX_AGE_SECONDS}`,
  ];
  if (window.location.protocol === 'https:') {
    parts.push('Secure');
  }
  document.cookie = parts.join('; ');
}

export function CookieConsentBanner() {
  const { pathname } = useLocation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const saved = readCookie(CONSENT_COOKIE_NAME);
    if (saved !== 'essential' && saved !== 'all') {
      setVisible(true);
    }
  }, []);

  if (!visible || pathname.startsWith('/admin')) {
    return null;
  }

  const handleChoice = (choice: ConsentChoice) => {
    writeConsentCookie(choice);
    setVisible(false);
  };

  return (
    <aside
      aria-label="Cookie preferences"
      className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-3xl rounded-sm border border-[#C89D3C]/45 bg-[#0F233C]/95 p-4 text-[#FAF8F5] shadow-[0_20px_50px_-15px_rgba(10,25,47,0.7)] backdrop-blur-md sm:p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#C89D3C]" aria-hidden="true" />
          <div className="text-xs leading-relaxed text-[#D1D9E6]">
            <p className="font-semibold text-[#FAF8F5]">Cookie &amp; Security Preferences</p>
            <p className="mt-1">
              Strictly necessary security and session cookies remain active to protect enquiries and
              authenticated access. Choose whether to allow optional preference storage.{' '}
              <Link
                to="/cookie-policy"
                className="font-semibold text-[#F5C451] underline underline-offset-2 hover:text-white"
              >
                Cookie Policy
              </Link>
              .
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleChoice('essential')}
            className="min-h-[38px] cursor-pointer rounded-sm border border-white/25 bg-[#173152] px-3.5 py-1.5 text-xs font-semibold text-[#FAF8F5] transition-colors hover:border-[#C89D3C]"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => handleChoice('all')}
            className="min-h-[38px] cursor-pointer rounded-sm bg-[#C89D3C] px-3.5 py-1.5 text-xs font-semibold text-[#0F233C] transition-colors hover:bg-[#B0862B]"
          >
            Accept All
          </button>
        </div>
      </div>
    </aside>
  );
}
