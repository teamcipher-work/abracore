import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  RefreshCw,
  User as UserIcon,
  X,
} from 'lucide-react';
import { validateStrongPassword } from '../../../lib/security/passwordPolicy';
import { SeoHead } from '../../components/SeoHead';
import { PasswordStrengthMeter } from '../../components/auth/PasswordStrengthMeter';
import { COMPANY } from '../../data/abracoreContent';
import {
  isFirebaseClientConfigured,
  loginWithEmail,
  loginWithGoogle,
  logoutAdmin,
  resolveGoogleRedirect,
} from '../../lib/firebase/client';
import { sanitizeInternalPath } from '../../utils/navigation';

function formatAuthError(err: unknown): string {
  if (err && typeof err === 'object' && 'code' in err) {
    const code = String((err as { code: string }).code);
    switch (code) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
      case 'auth/invalid-email':
        return 'Invalid email address or password.';
      case 'auth/too-many-requests':
        return 'Too many failed login attempts. Please wait a few minutes and try again.';
      case 'auth/user-disabled':
        return 'This account has been disabled.';
      case 'auth/popup-closed-by-user':
        return 'Google sign-in popup was closed before completing.';
      case 'auth/account-exists-with-different-credential':
        return 'An account already exists with this email using a different sign-in method. Please sign in with your original method.';
      default:
        break;
    }
  }
  if (err instanceof Error) return err.message;
  return 'Authentication failed. Please try again.';
}

export function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const safeReturnTo =
    sanitizeInternalPath(searchParams.get('next')) ||
    sanitizeInternalPath((location.state as { from?: string } | null)?.from);

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unverifiedKind, setUnverifiedKind] = useState<'verify_email' | 'google_onboarding' | null>(
    null,
  );
  const [resendCooldown, setResendCooldown] = useState(0);
  const [resending, setResending] = useState(false);

  // Forgot password modal
  const [resetOpen, setResetOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetBusy, setResetBusy] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const [resetError, setResetError] = useState<string | null>(null);
  const resetTriggerRef = useRef<HTMLButtonElement>(null);
  const resetModalRef = useRef<HTMLDivElement>(null);

  const firebaseReady = isFirebaseClientConfigured();

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = window.setInterval(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [resendCooldown]);

  useEffect(() => {
    if (!resetOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      const firstInput = resetModalRef.current?.querySelector<HTMLElement>('input, button');
      firstInput?.focus();
    }, 20);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setResetOpen(false);
        resetTriggerRef.current?.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [resetOpen]);

  // Check if user already has a valid HttpOnly session cookie or pending Google redirect
  useEffect(() => {
    let active = true;

    const initAuth = async () => {
      try {
        const redirectCred = await resolveGoogleRedirect().catch(() => null);
        if (active && redirectCred?.user) {
          const idToken = await redirectCred.user.getIdToken(true);
          const res = await fetch('/api/auth/google-init', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ idToken }),
          });
          const data = (await res.json().catch(() => ({}))) as {
            ok?: boolean;
            status?: 'authenticated' | 'verification_required';
            email?: string;
            role?: 'admin' | 'user';
            redirectTo?: string;
            error?: string;
          };
          if (!active) return;
          if (!res.ok || !data.ok) {
            await logoutAdmin().catch(() => {});
            setError(data.error || 'Google sign-in failed.');
            return;
          }
          if (data.status === 'verification_required') {
            await logoutAdmin().catch(() => {});
            navigate(
              `/auth/check-email?mode=google&email=${encodeURIComponent(data.email || redirectCred.user.email || '')}`,
              { replace: true },
            );
            return;
          }
          const target =
            safeReturnTo && (safeReturnTo.startsWith('/admin') ? data.role === 'admin' : true)
              ? safeReturnTo
              : data.redirectTo || '/dashboard';
          navigate(target, { replace: true });
          return;
        }

        const res = await fetch('/api/auth/session', { credentials: 'include' });
        if (!active || !res.ok) return;
        const data = (await res.json().catch(() => ({}))) as {
          authenticated?: boolean;
          onboardingPending?: boolean;
          role?: 'admin' | 'user';
        };
        if (!active) return;
        if (data.onboardingPending) {
          navigate('/auth/complete-profile', { replace: true });
          return;
        }
        if (data.authenticated) {
          const fallback = data.role === 'admin' ? '/admin' : '/dashboard';
          navigate(safeReturnTo || fallback, { replace: true });
        }
      } catch {
        // ignore network errors during initial check
      } finally {
        if (active) setCheckingAuth(false);
      }
    };

    initAuth();

    return () => {
      active = false;
    };
  }, [navigate, safeReturnTo]);

  const establishServerSession = async (idToken: string) => {
    const res = await fetch('/api/auth/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ idToken }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      code?: string;
      email?: string;
      role?: 'admin' | 'user';
      redirectTo?: string;
      error?: string;
    };

    if (!res.ok || !data.ok) {
      await logoutAdmin().catch(() => {});
      if (data.code === 'EMAIL_NOT_VERIFIED') {
        setUnverifiedKind('verify_email');
      } else if (data.code === 'ONBOARDING_INCOMPLETE') {
        setUnverifiedKind('google_onboarding');
      }
      throw new Error(data.error || 'Unable to sign in.');
    }

    const target =
      safeReturnTo && (safeReturnTo.startsWith('/admin') ? data.role === 'admin' : true)
        ? safeReturnTo
        : data.redirectTo || '/dashboard';

    navigate(target, { replace: true });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setUnverifiedKind(null);

    if (!firebaseReady) {
      setError('Firebase Web configuration is not set in this environment.');
      return;
    }

    if (mode === 'signup') {
      if (fullName.trim().length < 2) {
        setError('Please enter your full name.');
        return;
      }
      if (!email.trim()) {
        setError('Please enter your email address.');
        return;
      }
      const pwCheck = validateStrongPassword(password);
      if (!pwCheck.valid) {
        setError(pwCheck.error || 'Please enter a stronger password.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }

      setSubmitting(true);
      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            fullName: fullName.trim(),
            email: email.trim().toLowerCase(),
            password,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          email?: string;
          error?: string;
        };
        if (!res.ok || !data.ok) {
          setError(data.error || 'Registration failed.');
          return;
        }
        await logoutAdmin().catch(() => {});
        navigate(
          `/auth/check-email?mode=email&email=${encodeURIComponent(data.email || email.trim())}`,
          { replace: true },
        );
      } catch (err) {
        setError(formatAuthError(err));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Login mode
    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      const credential = await loginWithEmail(email.trim(), password);
      if (!credential.user.emailVerified) {
        await logoutAdmin().catch(() => {});
        setUnverifiedKind('verify_email');
        setError('Your email address is not verified yet. Please check your inbox.');
        return;
      }
      const idToken = await credential.user.getIdToken(true);
      await establishServerSession(idToken);
    } catch (err) {
      await logoutAdmin().catch(() => {});
      setError(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setUnverifiedKind(null);
    if (!firebaseReady) {
      setError('Firebase Web configuration is not set in this environment.');
      return;
    }

    setSubmitting(true);
    try {
      const credential = await loginWithGoogle();
      if (!credential) return;
      const idToken = await credential.user.getIdToken(true);

      const res = await fetch('/api/auth/google-init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ idToken }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        status?: 'authenticated' | 'verification_required';
        email?: string;
        role?: 'admin' | 'user';
        redirectTo?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        await logoutAdmin().catch(() => {});
        setError(data.error || 'Google sign-in failed.');
        return;
      }

      if (data.status === 'verification_required') {
        await logoutAdmin().catch(() => {});
        navigate(
          `/auth/check-email?mode=google&email=${encodeURIComponent(data.email || credential.user.email || '')}`,
          { replace: true },
        );
        return;
      }

      const target =
        safeReturnTo && (safeReturnTo.startsWith('/admin') ? data.role === 'admin' : true)
          ? safeReturnTo
          : data.redirectTo || '/dashboard';
      navigate(target, { replace: true });
    } catch (err) {
      await logoutAdmin().catch(() => {});
      setError(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    if (!email.trim() || !unverifiedKind || resendCooldown > 0 || resending) return;
    setResending(true);
    try {
      const res = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: email.trim(), kind: unverifiedKind }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        message?: string;
        error?: string;
        retryAfterSeconds?: number;
      };
      if (!res.ok) {
        if (data.retryAfterSeconds) setResendCooldown(data.retryAfterSeconds);
        setError(data.error || 'Unable to resend link.');
      } else {
        setResendCooldown(60);
        setError(null);
        navigate(
          `/auth/check-email?mode=${unverifiedKind === 'google_onboarding' ? 'google' : 'email'}&email=${encodeURIComponent(email.trim())}`,
        );
      }
    } finally {
      setResending(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);
    setResetMessage(null);
    if (!resetEmail.trim()) {
      setResetError('Enter your email address.');
      return;
    }
    setResetBusy(true);
    try {
      const res = await fetch('/api/auth/password-reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: resetEmail.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      if (!res.ok) {
        setResetError(data.error || 'Unable to send reset email.');
      } else {
        setResetMessage(
          data.message || 'If an account exists for that email, a password reset link has been sent.',
        );
      }
    } catch {
      setResetError('Network error while requesting password reset.');
    } finally {
      setResetBusy(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0F233C] text-[#FAF8F5]">
        <Loader2 className="h-6 w-6 animate-spin text-[#C89D3C]" aria-label="Checking session" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#0F233C] px-4 py-8 text-[#FAF8F5] sm:px-6 lg:px-10">
      <SeoHead
        title="Portal Sign In | ABRACORE GLOBAL"
        description="Secure client and administrator authentication for ABRACORE GLOBAL PRIVATE LIMITED."
        canonicalPath="/login"
        noIndex
      />

      <div className="mx-auto flex w-full max-w-6xl items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#D1D9E6] transition-colors hover:text-[#C89D3C]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Corporate Website</span>
        </Link>
        <span className="font-mono text-xs text-[#C89D3C]">VERIFIED ACCESS PORTAL</span>
      </div>

      <main className="mx-auto my-10 w-full max-w-md">
        <div className="rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] p-7 text-[#181A1F] shadow-2xl sm:p-9">
          <div className="flex items-center gap-3 border-b border-[#E5E2DC] pb-5">
            <img
              src="/images/logo.jpg"
              alt={COMPANY.name}
              width={40}
              height={40}
              className="h-10 w-10 shrink-0 rounded-full bg-white object-cover ring-2 ring-[#C89D3C]/60"
            />
            <div>
              <h1 className="font-display text-xl font-bold text-[#0F233C]">
                {mode === 'signin' ? 'Abracore Portal Login' : 'Create Abracore Account'}
              </h1>
              <p className="text-xs text-[#3A3F4B]">
                {mode === 'signin'
                  ? 'Login with verified Email & Password or Google'
                  : 'Verified email required before portal access'}
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-sm border border-[#E5E2DC] bg-white p-1">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setError(null);
                setUnverifiedKind(null);
              }}
              className={`min-h-[40px] cursor-pointer rounded-sm text-xs font-semibold transition-colors ${
                mode === 'signin'
                  ? 'bg-[#0F233C] text-[#FAF8F5]'
                  : 'text-[#3A3F4B] hover:text-[#0F233C]'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError(null);
                setUnverifiedKind(null);
              }}
              className={`min-h-[40px] cursor-pointer rounded-sm text-xs font-semibold transition-colors ${
                mode === 'signup'
                  ? 'bg-[#0F233C] text-[#FAF8F5]'
                  : 'text-[#3A3F4B] hover:text-[#0F233C]'
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-5 space-y-2 rounded-sm border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-medium text-rose-900"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
                <span>{error}</span>
              </div>
              {unverifiedKind && email.trim() && (
                <button
                  type="button"
                  disabled={resendCooldown > 0 || resending}
                  onClick={handleResendVerification}
                  className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-sm border border-rose-300 bg-white px-3 py-1 text-[11px] font-semibold text-rose-900 hover:bg-rose-100 disabled:opacity-60"
                >
                  {resending ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <RefreshCw className="h-3 w-3" />
                  )}
                  <span>
                    {resendCooldown > 0
                      ? `Resend in ${resendCooldown}s`
                      : 'Resend Verification Link'}
                  </span>
                </button>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {mode === 'signup' && (
              <div>
                <label htmlFor="signup-name" className="block text-xs font-semibold text-[#0F233C]">
                  Full Name
                </label>
                <div className="relative mt-1.5">
                  <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#3A3F4B]/60" />
                  <input
                    id="signup-name"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="min-h-[44px] w-full rounded-sm border border-[#E5E2DC] bg-white py-2.5 pl-9 pr-3.5 text-base text-[#181A1F] focus:border-[#0F233C] focus:outline-none sm:text-sm"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-[#0F233C]">
                Email Address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#3A3F4B]/60" />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="min-h-[44px] w-full rounded-sm border border-[#E5E2DC] bg-white py-2.5 pl-9 pr-3.5 text-base text-[#181A1F] focus:border-[#0F233C] focus:outline-none sm:text-sm"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold text-[#0F233C]"
                >
                  Password
                </label>
                {mode === 'signin' && (
                  <button
                    ref={resetTriggerRef}
                    type="button"
                    onClick={() => {
                      setResetEmail(email);
                      setResetMessage(null);
                      setResetError(null);
                      setResetOpen(true);
                    }}
                    className="inline-flex min-h-[40px] cursor-pointer items-center text-xs font-medium text-[#0F233C] underline decoration-[#C89D3C] hover:text-[#B0862B]"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative mt-1">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#3A3F4B]/60" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'signup' ? 'Minimum 10 characters' : 'Enter password'}
                  className="min-h-[44px] w-full rounded-sm border border-[#E5E2DC] bg-white py-2.5 pl-9 pr-12 text-base text-[#181A1F] focus:border-[#0F233C] focus:outline-none sm:text-sm"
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
              {mode === 'signup' && <PasswordStrengthMeter password={password} />}
            </div>

            {mode === 'signup' && (
              <div>
                <label
                  htmlFor="signup-confirm-password"
                  className="block text-xs font-semibold text-[#0F233C]"
                >
                  Confirm Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#3A3F4B]/60" />
                  <input
                    id="signup-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="min-h-[44px] w-full rounded-sm border border-[#E5E2DC] bg-white py-2.5 pl-9 pr-3.5 text-base text-[#181A1F] focus:border-[#0F233C] focus:outline-none sm:text-sm"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-gold-sheen mt-2 inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-sm px-5 py-3 text-sm font-semibold text-[#0F233C] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{mode === 'signup' ? 'Creating Account...' : 'Logging In...'}</span>
                </>
              ) : (
                <span>{mode === 'signup' ? 'Create Account & Verify Email' : 'Login with Email'}</span>
              )}
            </button>

            <div className="relative my-3 flex items-center">
              <div className="flex-grow border-t border-[#E5E2DC]" />
              <span className="mx-3 shrink-0 text-[11px] font-medium uppercase tracking-wider text-[#3A3F4B]">
                or
              </span>
              <div className="flex-grow border-t border-[#E5E2DC]" />
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={handleGoogleLogin}
              className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-sm border border-[#E5E2DC] bg-white px-5 py-3 text-sm font-semibold text-[#181A1F] transition-colors hover:border-[#0F233C]/40 hover:bg-[#FAF8F5] disabled:cursor-not-allowed disabled:opacity-70"
            >
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                />
              </svg>
              <span>{mode === 'signup' ? 'Sign up with Google' : 'Continue with Google'}</span>
            </button>
          </form>
        </div>
      </main>

      <footer className="mx-auto w-full max-w-6xl text-center text-xs text-[#D1D9E6]">
        {COMPANY.copyright}
      </footer>

      {resetOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0F233C]/80 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-pw-title"
          onClick={() => {
            setResetOpen(false);
            resetTriggerRef.current?.focus();
          }}
        >
          <div
            ref={resetModalRef}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] p-6 text-[#181A1F] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E5E2DC] pb-3">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-[#C89D3C]" aria-hidden="true" />
                <h2 id="reset-pw-title" className="font-display text-base font-semibold text-[#0F233C]">
                  Reset Account Password
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setResetOpen(false);
                  resetTriggerRef.current?.focus();
                }}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-sm text-[#3A3F4B] hover:text-[#0F233C]"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handlePasswordReset} className="mt-4 space-y-4">
              {resetMessage && (
                <div className="flex items-start gap-2 rounded-sm border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <span>{resetMessage}</span>
                </div>
              )}
              {resetError && (
                <div className="rounded-sm border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900">
                  {resetError}
                </div>
              )}
              <div>
                <label htmlFor="reset-email" className="block text-xs font-semibold text-[#0F233C]">
                  Email Address
                </label>
                <input
                  id="reset-email"
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="mt-1.5 min-h-[44px] w-full rounded-sm border border-[#E5E2DC] bg-white px-3.5 py-2 text-sm text-[#181A1F] focus:border-[#0F233C] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={resetBusy}
                className="btn-gold-sheen inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-sm px-4 py-2 text-xs font-semibold text-[#0F233C] disabled:opacity-60"
              >
                {resetBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Send Reset Link</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
