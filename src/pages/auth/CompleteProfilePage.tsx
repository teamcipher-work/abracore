import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Loader2, Lock, User as UserIcon } from 'lucide-react';
import { validateStrongPassword } from '../../../lib/security/passwordPolicy';
import { SeoHead } from '../../components/SeoHead';
import { PasswordStrengthMeter } from '../../components/auth/PasswordStrengthMeter';
import { loginWithCustomToken } from '../../lib/firebase/client';

export function CompleteProfilePage() {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/complete-profile', { credentials: 'include' })
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          email?: string;
          displayName?: string;
          onboardingComplete?: boolean;
        };
        if (!active) return;
        if (!res.ok || !data.ok) {
          navigate('/login', { replace: true });
          return;
        }
        if (data.onboardingComplete) {
          navigate('/dashboard', { replace: true });
          return;
        }
        setEmail(data.email || '');
        setFullName(data.displayName || '');
        setChecking(false);
      })
      .catch(() => {
        if (active) navigate('/login', { replace: true });
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }

    const pwCheck = validateStrongPassword(password);
    if (!pwCheck.valid) {
      setError(pwCheck.error || 'Please choose a stronger password.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/complete-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          fullName: fullName.trim(),
          password,
          confirmPassword,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        customToken?: string;
        redirectTo?: string;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.customToken) {
        setError(data.error || 'Failed to complete your profile.');
        return;
      }

      // Sign in cleanly via Firebase custom token and exchange for full HttpOnly session cookie
      const cred = await loginWithCustomToken(data.customToken);
      const idToken = await cred.user.getIdToken(true);
      await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ idToken }),
      });

      navigate(data.redirectTo || '/dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSubmitting(false);
    }
  };

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0F233C] text-[#FAF8F5]">
        <Loader2 className="h-6 w-6 animate-spin text-[#C89D3C]" aria-label="Loading setup" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0F233C] px-4 py-10 text-[#FAF8F5]">
      <SeoHead
        title="Complete Your Profile | ABRACORE GLOBAL"
        description="Set your name and password to complete your account setup."
        canonicalPath="/auth/complete-profile"
        noIndex
      />

      <main className="w-full max-w-md rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] p-7 text-[#181A1F] shadow-2xl sm:p-9">
        <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#C89D3C]">
          <span>Step 3 of 3</span>
          <span className="text-[#3A3F4B]">Account Security Setup</span>
        </div>

        <h1 className="mt-2 font-display text-xl font-bold text-[#0F233C]">
          Set Your Name &amp; Password
        </h1>
        <p className="mt-1.5 text-xs text-[#3A3F4B]">
          Verified email: <strong className="text-[#0F233C]">{email}</strong>. Setting a password
          lets you sign in with either Google or Email &amp; Password.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-sm border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-medium text-rose-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <div>
            <label htmlFor="complete-name" className="block text-xs font-semibold text-[#0F233C]">
              Full Name
            </label>
            <div className="relative mt-1.5">
              <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#3A3F4B]/60" />
              <input
                id="complete-name"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="min-h-[44px] w-full rounded-sm border border-[#E5E2DC] bg-white py-2.5 pl-9 pr-3.5 text-sm text-[#181A1F] focus:border-[#0F233C] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="complete-password" className="block text-xs font-semibold text-[#0F233C]">
              Create Password
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#3A3F4B]/60" />
              <input
                id="complete-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 10 characters"
                className="min-h-[44px] w-full rounded-sm border border-[#E5E2DC] bg-white py-2.5 pl-9 pr-12 text-sm text-[#181A1F] focus:border-[#0F233C] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-1 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center text-[#3A3F4B] hover:text-[#0F233C]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <PasswordStrengthMeter password={password} />
          </div>

          <div>
            <label htmlFor="complete-confirm" className="block text-xs font-semibold text-[#0F233C]">
              Confirm Password
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#3A3F4B]/60" />
              <input
                id="complete-confirm"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="min-h-[44px] w-full rounded-sm border border-[#E5E2DC] bg-white py-2.5 pl-9 pr-3.5 text-sm text-[#181A1F] focus:border-[#0F233C] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-gold-sheen mt-2 inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-sm px-5 py-3 text-sm font-semibold text-[#0F233C] disabled:opacity-70"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Finishing Setup…</span>
              </>
            ) : (
              <span>Complete Setup &amp; Continue</span>
            )}
          </button>
        </form>
      </main>
    </div>
  );
}
