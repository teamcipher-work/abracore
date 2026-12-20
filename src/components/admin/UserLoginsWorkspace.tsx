import { Clock, Loader2, RefreshCw, Search, ShieldCheck, Users } from 'lucide-react';
import type { AdminUsersResponse } from '../../types/leads';
import { formatLeadAge } from './adminFormatters';

interface UserLoginsWorkspaceProps {
  data: AdminUsersResponse | null;
  loading: boolean;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onRefresh: () => void;
}

function formatProviders(providers: string[]): string[] {
  return providers.map((p) => {
    if (p === 'google.com') return 'Google';
    if (p === 'password') return 'Email & Password';
    return p;
  });
}

export function UserLoginsWorkspace({
  data,
  loading,
  searchQuery,
  onSearchChange,
  onRefresh,
}: UserLoginsWorkspaceProps) {
  const users = data?.users || [];
  const filteredUsers = searchQuery.trim()
    ? users.filter((u) => {
        const q = searchQuery.trim().toLowerCase();
        return (
          (u.email || '').toLowerCase().includes(q) ||
          (u.displayName || '').toLowerCase().includes(q)
        );
      })
    : users;

  return (
    <div className="space-y-5">
      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-sm border border-[#E5E2DC] bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#3A3F4B]">
            <span>Total Signed-Up Users</span>
            <Users className="h-4 w-4 text-[#C89D3C]" aria-hidden="true" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-[#0F233C]">
            {data?.totalUsers ?? '—'}
          </div>
        </div>

        <div className="rounded-sm border border-[#E5E2DC] bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#3A3F4B]">
            <span>Logged In (Last 24h)</span>
            <Clock className="h-4 w-4 text-emerald-700" aria-hidden="true" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-emerald-800">
            {data?.activeTodayCount ?? '—'}
          </div>
        </div>

        <div className="rounded-sm border border-[#E5E2DC] bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#3A3F4B]">
            <span>Active (Last 7 Days)</span>
            <ShieldCheck className="h-4 w-4 text-[#0F233C]" aria-hidden="true" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-[#0F233C]">
            {data?.activeLast7DaysCount ?? '—'}
          </div>
        </div>
      </div>

      {/* Search & Refresh Bar */}
      <div className="flex flex-col gap-3 rounded-sm border border-[#E5E2DC] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-base font-semibold text-[#0F233C]">
            Website Accounts &amp; Last Login
          </h2>
          <p className="mt-0.5 text-xs text-[#3A3F4B]">
            Everyone who created an account or signed in via Email or Google.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1 sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#3A3F4B]/60"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search name or email..."
              className="min-h-[42px] w-full rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] py-2 pl-9 pr-3 text-xs text-[#181A1F] focus:border-[#0F233C] focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={onRefresh}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-3.5 py-2 text-xs font-semibold text-[#0F233C] transition-colors hover:border-[#C89D3C] disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-[#C89D3C] ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Users List */}
      <div className="overflow-hidden rounded-sm border border-[#E5E2DC] bg-white">
        {/* Mobile Cards */}
        <div className="divide-y divide-[#E5E2DC] md:hidden">
          {loading && !data ? (
            <div className="px-4 py-10 text-center text-xs text-[#3A3F4B]">
              <Loader2 className="mr-2 inline-block h-4 w-4 animate-spin text-[#C89D3C]" />
              Loading registered users...
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="px-4 py-10 text-center text-xs text-[#3A3F4B]">
              No users match your search.
            </div>
          ) : (
            filteredUsers.map((u) => (
              <div key={u.uid} className="space-y-2 p-4 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-[#0F233C]">
                      {u.displayName || 'No Name Set'}
                    </div>
                    <div className="truncate text-[#3A3F4B]">{u.email || '—'}</div>
                  </div>
                  <span className="shrink-0 rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-2 py-0.5 text-[10px] font-semibold text-[#0F233C]">
                    {u.lastSignInAt ? formatLeadAge(u.lastSignInAt) : 'Never'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {formatProviders(u.providers).map((label) => (
                    <span
                      key={label}
                      className="rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-2 py-0.5 text-[11px] font-medium text-[#181A1F]"
                    >
                      {label}
                    </span>
                  ))}
                </div>
                <div className="text-[11px] text-[#3A3F4B]">
                  Last login:{' '}
                  {u.lastSignInAt ? new Date(u.lastSignInAt).toLocaleString() : 'Not recorded'}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#E5E2DC] bg-[#FAF8F5] text-[11px] uppercase tracking-wider text-[#3A3F4B]">
                <th className="px-4 py-3 font-semibold">User</th>
                <th className="px-4 py-3 font-semibold">Sign-In Method</th>
                <th className="px-4 py-3 font-semibold">Joined</th>
                <th className="px-4 py-3 font-semibold">Last Login</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E2DC]">
              {loading && !data ? (
                <tr>
                  <td colSpan={4} className="px-4 py-12 text-center text-[#3A3F4B]">
                    <Loader2 className="mr-2 inline-block h-4 w-4 animate-spin text-[#C89D3C]" />
                    Loading registered users...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-12 text-center text-[#3A3F4B]">
                    No users match your search.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => (
                  <tr key={u.uid} className="hover:bg-[#FAF8F5]">
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-[#0F233C]">
                        {u.displayName || 'No Name Set'}
                      </div>
                      <div className="text-[11px] text-[#3A3F4B]">{u.email || '—'}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        {formatProviders(u.providers).map((label) => (
                          <span
                            key={label}
                            className="rounded-sm border border-[#E5E2DC] bg-[#FAF8F5] px-2 py-0.5 text-[11px] font-medium text-[#0F233C]"
                          >
                            {label}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-[#3A3F4B]">
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      {u.lastSignInAt ? (
                        <div>
                          <div className="font-medium text-[#181A1F]">
                            {new Date(u.lastSignInAt).toLocaleString()}
                          </div>
                          <div className="text-[11px] text-[#3A3F4B]">
                            {formatLeadAge(u.lastSignInAt)}
                          </div>
                        </div>
                      ) : (
                        <span className="text-[#3A3F4B]">Never</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
