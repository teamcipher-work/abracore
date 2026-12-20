import { useEffect, useState, type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { Loader2, ShieldCheck } from 'lucide-react';
import { AdminApiError, adminFetch } from '../../lib/adminApi';
import { logoutAdmin } from '../../lib/firebase/client';
import type { AdminUserProfile } from '../../types/leads';

interface AdminAuthGuardProps {
  children: (admin: AdminUserProfile) => ReactNode;
}

export function AdminAuthGuard({ children }: AdminAuthGuardProps) {
  const [status, setStatus] = useState<'loading' | 'authorized' | 'unauthenticated' | 'forbidden'>(
    'loading',
  );
  const [admin, setAdmin] = useState<AdminUserProfile | null>(null);

  useEffect(() => {
    let active = true;

    adminFetch<{ admin: AdminUserProfile }>('/api/admin/auth/session')
      .then((res) => {
        if (!active) return;
        setAdmin(res.admin);
        setStatus('authorized');
      })
      .catch(async (err) => {
        if (!active) return;
        setAdmin(null);
        if (err instanceof AdminApiError && err.status === 403) {
          setStatus('forbidden');
          return;
        }
        await logoutAdmin().catch(() => {});
        if (active) setStatus('unauthenticated');
      });

    return () => {
      active = false;
    };
  }, []);

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#0F233C] px-4 text-[#FAF8F5]">
        <div className="flex items-center gap-3 rounded-sm border border-white/15 bg-[#173152] px-6 py-4 shadow-xl">
          <ShieldCheck className="h-5 w-5 text-[#C89D3C]" aria-hidden="true" />
          <span className="font-display text-sm font-semibold">
            Verifying Abracore Administrator Session
          </span>
          <Loader2 className="h-4 w-4 animate-spin text-[#C89D3C]" aria-hidden="true" />
        </div>
      </div>
    );
  }

  if (status === 'forbidden') {
    return <Navigate to="/403" replace />;
  }

  if (status === 'unauthenticated' || !admin) {
    return <Navigate to="/login?next=%2Fadmin" replace />;
  }

  return <>{children(admin)}</>;
}
