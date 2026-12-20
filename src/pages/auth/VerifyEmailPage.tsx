import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { applyActionCode } from 'firebase/auth';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { SeoHead } from '../../components/SeoHead';
import { getFirebaseAuth, isFirebaseClientConfigured } from '../../lib/firebase/client';

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const oobCode = searchParams.get('oobCode');
  const verifiedFlag = searchParams.get('verified') === '1';

  const [state, setState] = useState<'loading' | 'success' | 'error'>(
    verifiedFlag && !oobCode ? 'success' : 'loading',
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (verifiedFlag && !oobCode) {
      setState('success');
      return;
    }

    if (!oobCode || !isFirebaseClientConfigured()) {
      setState('error');
      setError('Invalid or missing email verification code.');
      return;
    }

    let active = true;
    applyActionCode(getFirebaseAuth(), oobCode)
      .then(() => {
        if (active) setState('success');
      })
      .catch(() => {
        if (active) {
          setState('error');
          setError('This verification link is invalid or has already expired.');
        }
      });

    return () => {
      active = false;
    };
  }, [oobCode, verifiedFlag]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0F233C] px-4 py-10 text-[#FAF8F5]">
      <SeoHead
        title="Email Verification | ABRACORE GLOBAL"
        description="Confirming your ABRACORE GLOBAL email address."
        canonicalPath="/auth/verify-email"
        noIndex
      />

      <main className="w-full max-w-md rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] p-7 text-center text-[#181A1F] shadow-2xl sm:p-9">
        {state === 'loading' && (
          <div className="py-6">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-[#C89D3C]" />
            <h1 className="mt-4 font-display text-lg font-bold text-[#0F233C]">
              Verifying your email…
            </h1>
          </div>
        )}

        {state === 'success' && (
          <div>
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
            <h1 className="mt-4 font-display text-xl font-bold text-[#0F233C]">
              Email Verified Successfully
            </h1>
            <p className="mt-2 text-sm text-[#3A3F4B]">
              Your email address is now confirmed. You can sign in to access your portal.
            </p>
            <Link
              to="/login"
              className="btn-gold-sheen mt-6 inline-flex min-h-[44px] w-full items-center justify-center rounded-sm px-5 py-2.5 text-sm font-semibold text-[#0F233C]"
            >
              Continue to Login
            </Link>
          </div>
        )}

        {state === 'error' && (
          <div>
            <AlertCircle className="mx-auto h-10 w-10 text-rose-600" />
            <h1 className="mt-4 font-display text-xl font-bold text-[#0F233C]">
              Verification Failed
            </h1>
            <p className="mt-2 text-sm text-[#3A3F4B]">{error}</p>
            <Link
              to="/login"
              className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center rounded-sm bg-[#0F233C] px-5 py-2.5 text-sm font-semibold text-[#FAF8F5]"
            >
              Back to Login
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
