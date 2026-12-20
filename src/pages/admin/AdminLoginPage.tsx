import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import type { User } from 'firebase/auth';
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
  User as UserIcon,
  X,
} from 'lucide-react';
import { SeoHead } from '../../components/SeoHead';
import { COMPANY } from '../../data/abracoreContent';
import { AdminApiError, adminFetch } from '../../lib/adminApi';
import {
  completeGoogleSignupProfile,
  isFirebaseClientConfigured,
  loginWithEmail,
  loginWithGoogle,
  logoutAdmin,
  onFirebaseAuthChange,
  registerWithEmail,
  resolveGoogleRedirect,
  sendAdminPasswordReset,
} from '../../lib/firebase/client';
import type { AdminUserProfile } from '../../types/leads';
import { sanitizeInternalPath } from '../../utils/navigation';

function formatAuthError(err: unknown): string {
  if (err && typeof err === 'object' && 'code' in err) {
    const code = String((err as { code: string }).code);
    switch (code) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Invalid email address or password.';
      case 'auth/too-many-requests':
        return 'Too many failed login attempts. Please wait a few minutes and try again.';
      case 'auth/user-disabled':
        return 'This Firebase account has been disabled.';
      case 'auth/invalid-email':
        return 'Please enter a valid email address.';
      case 'auth/email-already-in-use':
        return 'An account with this email already exists. Please sign in instead.';
      case 'auth/weak-password':
        return 'Password must be at least 6 characters long.';
      case 'auth/popup-closed-by-user':
        return 'Google sign-in popup was closed before completing.';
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
  const safeReturnTo = sanitizeInternalPath((location.state as { from?: string } | null)?.from);
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [googlePendingUser, setGooglePendingUser] = useState<User | null>(null);
  const googleSignupPendingRef = useRef(false);

  // Forgot password modal state & focus management
  const [resetOpen, setResetOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetBusy, setResetBusy] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const [resetError, setResetError] = useState<string | null>(null);
  const resetTriggerRef = useRef<HTMLButtonElement>(null);
  const resetModalRef = useRef<HTMLDivElement>(null);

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
        return;
      }
      if (e.key === 'Tab' && resetModalRef.current) {
        const focusables = Array.from(
          resetModalRef.current.querySelectorAll<HTMLElement>(
            'button:not(:disabled), input:not(:disabled), a[href]',
          ),
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [resetOpen]);

  const firebaseReady = isFirebaseClientConfigured();

  useEffect(() => {
    let active = true;

    if (!firebaseReady) {
      setCheckingAuth(false);
      return;
    }

    resolveGoogleRedirect().catch(() => null);

    const unsubscribe = onFirebaseAuthChange(async (user) => {
      if (!active) return;
      if (!user || googleSignupPendingRef.current) {
        setCheckingAuth(false);
        return;
      }

      try {
        const idToken = await user.getIdToken();
        await adminFetch<{ admin: AdminUserProfile }>('/api/admin/auth/session', {
          method: 'POST',
          body: JSON.stringify({ idToken }),
        });
        if (active) {
          navigate('/admin', { replace: true });
        }
      } catch (err) {
        if (active) {
          if (err instanceof AdminApiError && err.status === 403) {
            navigate(safeReturnTo || '/dashboard', { replace: true });
            return;
          }
          setCheckingAuth(false);
          if (err instanceof AdminApiError && err.status !== 401) {
            setError(err.message);
          }
        }
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [firebaseReady, navigate, safeReturnTo]);

  const routeAuthenticatedUser = async (idToken: string) => {
    try {
      await adminFetch<{ admin: AdminUserProfile }>('/api/admin/auth/session', {
        method: 'POST',
        body: JSON.stringify({ idToken }),
      });
      navigate('/admin', { replace: true });
    } catch (err) {
      if (err instanceof AdminApiError && err.status === 403) {
        navigate(safeReturnTo || '/dashboard', { replace: true });
        return;
      }
      throw err;
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!firebaseReady) {
      setError(
        'Firebase Web configuration (NEXT_PUBLIC_FIREBASE_*) is not configured in this environment.',
      );
      return;
    }
    if (mode === 'signup' && !fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }
    if (mode === 'signup' && password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      const credential =
        mode === 'signup'
          ? await registerWithEmail(email, password, fullName)
          : await loginWithEmail(email, password);
      const idToken = await credential.user.getIdToken(true);
      await routeAuthenticatedUser(idToken);
    } catch (err) {
      if (err instanceof AdminApiError) {
        setError(err.message);
      } else {
        await logoutAdmin().catch(() => {});
        setError(formatAuthError(err));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    if (!firebaseReady) {
      setError(
        'Firebase Web configuration (NEXT_PUBLIC_FIREBASE_*) is not configured in this environment.',
      );
      return;
    }
    setSubmitting(true);
    if (mode === 'signup') {
      googleSignupPendingRef.current = true;
    }
    try {
      const credential = await loginWithGoogle();
      if (!credential) return; // Redirect flow initiated

      if (mode === 'signup') {
        const hasPassword = credential.user.providerData.some((p) => p.providerId === 'password');
        if (!hasPassword) {
          setFullName(credential.user.displayName || '');
          setEmail(credential.user.email || '');
          setPassword('');
          setGooglePendingUser(credential.user);
          return;
        }
      }

      googleSignupPendingRef.current = false;
      const idToken = await credential.user.getIdToken(true);
      await routeAuthenticatedUser(idToken);
    } catch (err) {
      googleSignupPendingRef.current = false;
      if (err instanceof AdminApiError) {
        setError(err.message);
      } else {
        setError(formatAuthError(err));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteGoogleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!googlePendingUser) return;
    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (password.length < 6) {
      setError('Please create a password (at least 6 characters).');
      return;
    }

    setSubmitting(true);
    try {
      await completeGoogleSignupProfile(googlePendingUser, fullName, password);
      googleSignupPendingRef.current = false;
      const idToken = await googlePendingUser.getIdToken(true);
      setGooglePendingUser(null);
      await routeAuthenticatedUser(idToken);
    } catch (err) {
      if (err instanceof AdminApiError) {
        setError(err.message);
      } else {
        setError(formatAuthError(err));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelGoogleSignup = async () => {
    googleSignupPendingRef.current = false;
    setGooglePendingUser(null);
    setPassword('');
    setError(null);
    await logoutAdmin().catch(() => {});
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetError(null);
    setResetMessage(null);
    if (!resetEmail.trim()) {
      setResetError('Enter your administrator email address.');
      return;
    }
    setResetBusy(true);
    try {
      await sendAdminPasswordReset(resetEmail);
      setResetMessage(
        'If an account exists for that email, a password reset link has been sent.',
      );
    } catch (err) {
      setResetError(formatAuthError(err));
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
        title="Admin Sign In | ABRACORE GLOBAL"
        description="Restricted administrative portal for ABRACORE GLOBAL PRIVATE LIMITED."
        canonicalPath="/admin/login"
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
        <span className="font-mono text-xs text-[#C89D3C]">RESTRICTED ADMIN PORTAL</span>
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
                  ? 'Login with Email & Password or Google'
                  : 'Register with your Name, Email & Password'}
              </p>
            </div>
          </div>

          {!googlePendingUser && (
            <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-sm border border-[#E5E2DC] bg-white p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setError(null);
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
          )}

          {!firebaseReady && (
            <div className="mt-5 rounded-sm border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900">
              Firebase client environment variables (<code>NEXT_PUBLIC_FIREBASE_*</code>) are not
              configured yet. See <code>BACKEND_SETUP.md</code>.
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-sm border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs font-medium text-rose-900"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
              <span>{error}</span>
            </div>
          )}

          {googlePendingUser ? (
            <form onSubmit={handleCompleteGoogleSignup} className="mt-6 space-y-4" noValidate>
              <div className="rounded-sm border border-[#C89D3C]/40 bg-white px-3.5 py-2.5 text-xs text-[#3A3F4B]">
                Google verified: <strong className="text-[#0F233C]">{googlePendingUser.email}</strong>
                <br />
                Set your name and password so you can also login with Email &amp; Password.
              </div>

              <div>
                <label
                  htmlFor="google-signup-name"
                  className="block text-xs font-semibold text-[#0F233C]"
                >
                  Full Name
                </label>
                <div className="relative mt-1.5">
                  <UserIcon
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#3A3F4B]/60"
                    aria-hidden="true"
                  />
                  <input
                    id="google-signup-name"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="min-h-[44px] w-full rounded-sm border border-[#E5E2DC] bg-white py-2.5 pl-9 pr-3.5 text-base text-[#181A1F] focus:border-[#0F233C] focus:outline-none sm:text-sm"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="google-signup-password"
                  className="block text-xs font-semibold text-[#0F233C]"
                >
                  Create Password
                </label>
                <div className="relative mt-1.5">
                  <Lock
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#3A3F4B]/60"
                    aria-hidden="true"
                  />
                  <input
                    id="google-signup-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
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
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-gold-sheen mt-2 inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-sm px-5 py-3 text-sm font-semibold text-[#0F233C] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Saving Account...</span>
                  </>
                ) : (
                  <span>Complete Account &amp; Continue</span>
                )}
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={handleCancelGoogleSignup}
                className="inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center text-xs font-medium text-[#3A3F4B] underline hover:text-[#0F233C]"
              >
                Cancel &amp; use a different account
              </button>
            </form>
          ) : (
          <form onSubmit={handleLogin} className="mt-6 space-y-4" noValidate>
            {mode === 'signup' && (
              <div>
                <label
                  htmlFor="signup-name"
                  className="block text-xs font-semibold text-[#0F233C]"
                >
                  Full Name
                </label>
                <div className="relative mt-1.5">
                  <UserIcon
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#3A3F4B]/60"
                    aria-hidden="true"
                  />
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
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold text-[#0F233C]"
              >
                Email Address
              </label>
              <div className="relative mt-1.5">
                <Mail
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#3A3F4B]/60"
                  aria-hidden="true"
                />
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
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
                    className="inline-flex min-h-[44px] cursor-pointer items-center text-xs font-medium text-[#0F233C] underline decoration-[#C89D3C] hover:text-[#B0862B]"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative mt-1">
                <Lock
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#3A3F4B]/60"
                  aria-hidden="true"
                />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'signup' ? 'At least 6 characters' : 'Enter password'}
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
            </div>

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
                <span>{mode === 'signup' ? 'Create Account & Continue' : 'Login with Email'}</span>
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
          )}
        </div>
      </main>

      <footer className="mx-auto w-full max-w-6xl text-center text-xs text-[#D1D9E6]">
        {COMPANY.copyright}
      </footer>

      {/* Forgot Password Modal */}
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
                  Reset Administrator Password
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setResetOpen(false);
                  resetTriggerRef.current?.focus();
                }}
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-sm text-[#3A3F4B] hover:text-[#0F233C]"
                aria-label="Close password reset dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handlePasswordReset} className="mt-4 space-y-4">
              <p className="text-xs leading-relaxed text-[#3A3F4B]">
                Enter your registered administrator email address to receive a Firebase password
                reset link.
              </p>

              {resetError && (
                <div className="rounded-sm border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-900">
                  {resetError}
                </div>
              )}

              {resetMessage && (
                <div className="flex items-start gap-2 rounded-sm border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{resetMessage}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="reset-email"
                  className="block text-xs font-semibold text-[#0F233C]"
                >
                  Administrator Email
                </label>
                <input
                  id="reset-email"
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="admin@abracoreglobal.com"
                  className="mt-1.5 min-h-[44px] w-full rounded-sm border border-[#E5E2DC] bg-white px-3.5 py-2.5 text-base text-[#181A1F] focus:border-[#0F233C] focus:outline-none sm:text-sm"
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setResetOpen(false);
                    resetTriggerRef.current?.focus();
                  }}
                  className="min-h-[44px] cursor-pointer rounded-sm border border-[#E5E2DC] bg-white px-4 py-2 text-xs font-semibold text-[#3A3F4B] hover:border-[#0F233C]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resetBusy}
                  className="btn-gold-sheen inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-sm px-4 py-2 text-xs font-semibold text-[#0F233C] disabled:opacity-70"
                >
                  {resetBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Send Reset Link</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
