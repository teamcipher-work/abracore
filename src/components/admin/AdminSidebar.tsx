import { Link } from 'react-router-dom';
import {
  ExternalLink,
  History,
  Inbox,
  LogOut,
  MailCheck,
  Megaphone,
  Users,
} from 'lucide-react';
import type { AdminUserProfile } from '../../types/leads';
import type { AdminTab } from './adminFormatters';

interface AdminSidebarProps {
  admin: AdminUserProfile;
  activeTab: AdminTab;
  failedEmailsCount: number;
  onSelectTab: (tab: AdminTab) => void;
  onLogout: () => void;
}

const NAV_ITEMS: Array<{
  id: AdminTab;
  label: string;
  icon: typeof Inbox;
}> = [
  { id: 'leads', label: 'Enquiries', icon: Inbox },
  { id: 'users', label: 'User Logins', icon: Users },
  { id: 'broadcast', label: 'Send Update', icon: Megaphone },
  { id: 'email-logs', label: 'Email Delivery', icon: MailCheck },
  { id: 'audit-logs', label: 'Activity Log', icon: History },
];

export function AdminSidebar({
  admin,
  activeTab,
  failedEmailsCount,
  onSelectTab,
  onLogout,
}: AdminSidebarProps) {
  return (
    <aside className="flex w-full shrink-0 flex-col justify-between border-b border-white/10 bg-[#0F233C] text-[#FAF8F5] lg:w-64 lg:border-b-0 lg:border-r">
      <div>
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo.jpg"
              alt="ABRACORE GLOBAL PRIVATE LIMITED"
              width={36}
              height={36}
              className="h-9 w-9 shrink-0 rounded-full bg-white object-cover ring-1 ring-[#F5C451]/60"
            />
            <div>
              <div className="font-display text-sm font-bold tracking-tight">Abracore Admin</div>
              <div className="text-[11px] text-[#D1D9E6]">Enquiry Workspace</div>
            </div>
          </div>
        </div>

        <nav className="flex gap-1.5 overflow-x-auto p-3 lg:flex-col" aria-label="Admin sections">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex min-h-[44px] cursor-pointer items-center justify-between gap-2.5 whitespace-nowrap rounded-sm px-3.5 py-2.5 text-sm font-medium transition-colors duration-150 ${
                  isActive
                    ? 'bg-[#C89D3C] font-semibold text-[#0F233C]'
                    : 'text-[#D1D9E6] hover:bg-[#173152] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                {item.id === 'email-logs' && failedEmailsCount > 0 && (
                  <span className="rounded-sm bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {failedEmailsCount}
                  </span>
                )}
              </button>
            );
          })}

          <Link
            to="/"
            target="_blank"
            rel="noreferrer"
            className="flex min-h-[44px] items-center gap-2.5 whitespace-nowrap rounded-sm px-3.5 py-2.5 text-sm font-medium text-[#D1D9E6] transition-colors duration-150 hover:bg-[#173152] hover:text-white"
          >
            <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Public Website</span>
          </Link>
        </nav>
      </div>

      <div className="border-t border-white/10 p-4">
        <div className="rounded-sm border border-white/10 bg-[#173152] p-3">
          <div className="truncate text-xs font-semibold text-[#FAF8F5]">
            {admin.displayName || admin.email}
          </div>
          {admin.displayName && (
            <div className="truncate text-[11px] text-[#D1D9E6]">{admin.email}</div>
          )}
          <div className="mt-1 text-[10px] uppercase tracking-wider text-[#C89D3C]">
            {admin.role.replace('_', ' ')}
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="mt-3 flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-sm border border-white/20 px-3 py-2 text-xs font-semibold text-[#FAF8F5] transition-colors duration-150 hover:border-[#C89D3C] hover:bg-[#173152]"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
