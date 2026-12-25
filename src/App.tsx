import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { SolutionsPage } from './pages/SolutionsPage';
import { IndustriesPage } from './pages/IndustriesPage';
import { TechnologyPage } from './pages/TechnologyPage';
import { PartnershipsPage } from './pages/PartnershipsPage';
import { AchievementsPage } from './pages/AchievementsPage';
import { ContactPage } from './pages/ContactPage';
import { TrackLeadPage } from './pages/TrackLeadPage';
import { ClientDashboardPage } from './pages/ClientDashboardPage';
import { LegalPage } from './pages/LegalPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { CookieConsentBanner } from './components/CookieConsentBanner';

const AdminLoginPage = lazy(() =>
  import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })),
);
const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })),
);
const CheckEmailPage = lazy(() =>
  import('./pages/auth/CheckEmailPage').then((m) => ({ default: m.CheckEmailPage })),
);
const VerifyEmailPage = lazy(() =>
  import('./pages/auth/VerifyEmailPage').then((m) => ({ default: m.VerifyEmailPage })),
);
const VerifyGoogleLinkPage = lazy(() =>
  import('./pages/auth/VerifyGoogleLinkPage').then((m) => ({ default: m.VerifyGoogleLinkPage })),
);
const CompleteProfilePage = lazy(() =>
  import('./pages/auth/CompleteProfilePage').then((m) => ({ default: m.CompleteProfilePage })),
);
const ForbiddenPage = lazy(() =>
  import('./pages/auth/ForbiddenPage').then((m) => ({ default: m.ForbiddenPage })),
);

function AdminLoadingFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0F233C] text-[#FAF8F5]">
      <Loader2 className="h-6 w-6 animate-spin text-[#C89D3C]" aria-label="Loading admin portal" />
    </div>
  );
}

export function App() {
  return (
    <>
      <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/solutions" element={<SolutionsPage />} />
      <Route path="/industries" element={<IndustriesPage />} />
      <Route path="/technology" element={<TechnologyPage />} />
      <Route path="/partnerships" element={<PartnershipsPage />} />
      <Route path="/achievements" element={<AchievementsPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/track" element={<TrackLeadPage />} />
      <Route path="/dashboard" element={<ClientDashboardPage />} />
      <Route
        path="/login"
        element={
          <Suspense fallback={<AdminLoadingFallback />}>
            <AdminLoginPage />
          </Suspense>
        }
      />
      <Route
        path="/auth/check-email"
        element={
          <Suspense fallback={<AdminLoadingFallback />}>
            <CheckEmailPage />
          </Suspense>
        }
      />
      <Route
        path="/auth/verify-email"
        element={
          <Suspense fallback={<AdminLoadingFallback />}>
            <VerifyEmailPage />
          </Suspense>
        }
      />
      <Route
        path="/auth/verify-google-link"
        element={
          <Suspense fallback={<AdminLoadingFallback />}>
            <VerifyGoogleLinkPage />
          </Suspense>
        }
      />
      <Route
        path="/auth/complete-profile"
        element={
          <Suspense fallback={<AdminLoadingFallback />}>
            <CompleteProfilePage />
          </Suspense>
        }
      />
      <Route
        path="/403"
        element={
          <Suspense fallback={<AdminLoadingFallback />}>
            <ForbiddenPage />
          </Suspense>
        }
      />
      <Route path="/privacy-policy" element={<LegalPage kind="privacy" />} />
      <Route path="/terms-and-conditions" element={<LegalPage kind="terms" />} />
      <Route path="/cookie-policy" element={<LegalPage kind="cookies" />} />

      <Route
        path="/admin/login"
        element={
          <Suspense fallback={<AdminLoadingFallback />}>
            <AdminLoginPage />
          </Suspense>
        }
      />
      <Route
        path="/admin"
        element={
          <Suspense fallback={<AdminLoadingFallback />}>
            <AdminDashboardPage />
          </Suspense>
        }
      />
      <Route
        path="/admin/*"
        element={
          <Suspense fallback={<AdminLoadingFallback />}>
            <AdminDashboardPage />
          </Suspense>
        }
      />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
    <CookieConsentBanner />
    </>
  );
}

export default App;
