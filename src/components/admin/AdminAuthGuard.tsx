import { useEffect, useState, type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { Loader2, ShieldCheck } from 'lucide-react';
import {
  isFirebaseClientConfigured,
  logoutAdmin,
  onFirebaseAuthChange,
} from '../../lib/firebase/client';
import { adminFetch } from '../../lib/adminApi';
import type { AdminUserProfile } from '../../types/leads';

interface AdminAuthGuardProps {
  children: (admin: AdminUserProfile) => ReactNode;
}

export function AdminAuthGuard({ children }: AdminAuthGuardProps) {
  const [status, setStatus] = useState<'loading' | 'authorized' | 'unauthorized'>('loading');
  const [admin, setAdmin] = useState<AdminUserProfile | null>(null);

  useEffect(() => {
    let active = true;
    const configured = isFirebaseClientConfigured();

    const verifySession = async () => {
      try {
        const res = await adminFetch<{ admin: AdminUserProfile }>('/api/admin/auth/session');
        if (!active) return;
        setAdmin(res.admin);
        setStatus('authorized');
      } catch {
        if (!active) return;
        setAdmin(null);
        setStatus('unauthorized');
      }
    };

    if (!configured) {
      verifySession();
      return () => {
        active = false;
      };
    }

    const unsubscribe = onFirebaseAuthChange(async (user) => {
      if (!active) return;
      if (!user) {
        // Also verify if a valid HttpOnly session cookie exists
        await verifySession();
        return;
      }
      try {
        const token = await user.getIdToken();
        const res = await adminFetch<{ admin: AdminUserProfile }>('/api/admin/auth/session', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!active) return;
        setAdmin(res.admin);
        setStatus('authorized');
      } catch {
        await logoutAdmin().catch(() => {});
        if (!active) return;
        setAdmin(null);
        setStatus('unauthorized');
      }
    });

    return () => {
      active = false;
      unsubscribe();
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

  if (status === 'unauthorized' || !admin) {
    return <Navigate to="/admin/login" replace />;
  }

  return <>{children(admin)}</>;
}
