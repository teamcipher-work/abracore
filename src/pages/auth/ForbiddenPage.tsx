import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { SeoHead } from '../../components/SeoHead';

export function ForbiddenPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0F233C] px-4 py-10 text-[#FAF8F5]">
      <SeoHead
        title="403 Access Denied | ABRACORE GLOBAL"
        description="You do not have permission to view this page."
        canonicalPath="/403"
        noIndex
      />

      <main className="w-full max-w-md rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] p-8 text-center text-[#181A1F] shadow-2xl">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-700">
          <ShieldAlert className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="mt-4 font-mono text-xs font-bold uppercase tracking-widest text-rose-700">
          403 Forbidden
        </div>
        <h1 className="mt-1 font-display text-xl font-bold text-[#0F233C]">
          Administrator Access Required
        </h1>
        <p className="mt-2 text-sm text-[#3A3F4B]">
          Your account is signed in as a standard user and does not have permission to access the
          administrator portal.
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <Link
            to="/dashboard"
            className="btn-gold-sheen inline-flex min-h-[44px] flex-1 items-center justify-center rounded-sm px-4 py-2 text-xs font-semibold text-[#0F233C]"
          >
            Go to My Dashboard
          </Link>
          <Link
            to="/"
            className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-sm border border-[#E5E2DC] bg-white px-4 py-2 text-xs font-semibold text-[#0F233C] hover:border-[#0F233C]"
          >
            Corporate Home
          </Link>
        </div>
      </main>
    </div>
  );
}
