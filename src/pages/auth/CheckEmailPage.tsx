import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Loader2, MailCheck, RefreshCw } from 'lucide-react';
import { SeoHead } from '../../components/SeoHead';

export function CheckEmailPage() {
  const [searchParams] = useSearchParams();
  const mode = searchParams.get('mode') === 'google' ? 'google' : 'email';
  const email = searchParams.get('email') || '';

  const [cooldown, setCooldown] = useState(60);
  const [resending, setResending] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleResend = async () => {
    if (!email || cooldown > 0 || resending) return;
    setResending(true);
    setError(null);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email,
          kind: mode === 'google' ? 'google_onboarding' : 'verify_email',
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        message?: string;
        error?: string;
        retryAfterSeconds?: number;
      };
      if (!res.ok) {
        if (data.retryAfterSeconds) {
          setCooldown(data.retryAfterSeconds);
        }
        setError(data.error || 'Unable to resend link right now.');
      } else {
        setStatusMessage(data.message || 'Verification link sent. Please check your inbox.');
        setCooldown(60);
      }
    } catch {
      setError('Network error while resending verification link.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#0F233C] px-4 py-8 text-[#FAF8F5] sm:px-6">
      <SeoHead
        title="Verify Your Email | ABRACORE GLOBAL"
        description="Check your inbox to verify your email address."
        canonicalPath="/auth/check-email"
        noIndex
      />

      <div className="mx-auto w-full max-w-5xl">
        <Link
          to="/login"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#D1D9E6] transition-colors hover:text-[#C89D3C]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Login</span>
        </Link>
      </div>

      <main className="mx-auto my-10 w-full max-w-md rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] p-7 text-[#181A1F] shadow-2xl sm:p-9">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0F233C] text-[#C89D3C]">
          <MailCheck className="h-6 w-6" aria-hidden="true" />
        </div>

        <h1 className="mt-5 font-display text-xl font-bold text-[#0F233C]">
          {mode === 'google'
            ? 'Confirm Your Email to Finish Setup'
            : 'Verify Your Email Address'}
        </h1>

        <p className="mt-2.5 text-sm leading-relaxed text-[#3A3F4B]">
          {mode === 'google' ? (
            <>
              We sent a single-use 15-minute verification link to{' '}
              <strong className="text-[#0F233C]">{email || 'your Gmail address'}</strong>. Open
              that link to verify ownership and set your name &amp; password.
            </>
          ) : (
            <>
              We sent an activation link to{' '}
              <strong className="text-[#0F233C]">{email || 'your email address'}</strong>. Click
              the link in your inbox before signing in.
            </>
          )}
        </p>

        {statusMessage && (
          <div className="mt-4 flex items-start gap-2 rounded-sm border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
            <span>{statusMessage}</span>
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-sm border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-900">
            {error}
          </div>
        )}

        {email && (
          <button
            type="button"
            disabled={cooldown > 0 || resending}
            onClick={handleResend}
            className="mt-6 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-sm bg-[#0F233C] px-4 py-2.5 text-xs font-semibold text-[#FAF8F5] transition-colors hover:bg-[#173152] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {resending ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#C89D3C]" />
            ) : (
              <RefreshCw className="h-4 w-4 text-[#C89D3C]" />
            )}
            <span>
              {cooldown > 0
                ? `Resend Link in ${cooldown}s`
                : 'Resend Verification Link'}
            </span>
          </button>
        )}

        <div className="mt-5 border-t border-[#E5E2DC] pt-4 text-center text-xs text-[#3A3F4B]">
          Already verified?{' '}
          <Link to="/login" className="font-semibold text-[#0F233C] underline decoration-[#C89D3C]">
            Go to Login
          </Link>
        </div>
      </main>

      <div />
    </div>
  );
}
