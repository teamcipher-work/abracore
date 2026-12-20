import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, Loader2 } from 'lucide-react';
import { SeoHead } from '../../components/SeoHead';

export function VerifyGoogleLinkPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';
  const [error, setError] = useState<string | null>(
    token ? null : 'Verification token is missing.',
  );

  useEffect(() => {
    if (!token) return;

    let active = true;
    fetch('/api/auth/verify-google-link', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          error?: string;
        };
        if (!active) return;
        if (!res.ok || !data.ok) {
          setError(data.error || 'This verification link is invalid or expired.');
          return;
        }
        navigate('/auth/complete-profile', { replace: true });
      })
      .catch(() => {
        if (active) setError('Network error while verifying your link.');
      });

    return () => {
      active = false;
    };
  }, [token, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0F233C] px-4 py-10 text-[#FAF8F5]">
      <SeoHead
        title="Verifying Setup Link | ABRACORE GLOBAL"
        description="Validating your Google onboarding verification link."
        canonicalPath="/auth/verify-google-link"
        noIndex
      />

      <main className="w-full max-w-md rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] p-7 text-center text-[#181A1F] shadow-2xl sm:p-9">
        {!error ? (
          <div className="py-6">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-[#C89D3C]" />
            <h1 className="mt-4 font-display text-lg font-bold text-[#0F233C]">
              Confirming Your Email Link…
            </h1>
            <p className="mt-1.5 text-xs text-[#3A3F4B]">
              Redirecting you to complete your profile setup.
            </p>
          </div>
        ) : (
          <div>
            <AlertCircle className="mx-auto h-10 w-10 text-rose-600" />
            <h1 className="mt-4 font-display text-xl font-bold text-[#0F233C]">
              Link Invalid or Expired
            </h1>
            <p className="mt-2 text-sm text-[#3A3F4B]">{error}</p>
            <Link
              to="/login"
              className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center rounded-sm bg-[#0F233C] px-5 py-2.5 text-sm font-semibold text-[#FAF8F5]"
            >
              Return to Login
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
