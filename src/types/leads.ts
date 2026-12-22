export type BusinessVertical =
  | 'HSE'
  | 'Engineering'
  | 'Technology'
  | 'Products'
  | 'General Enquiry';

export type LeadStatus =
  | 'new'
  | 'contacted'
  | 'qualified'
  | 'proposal_sent'
  | 'won'
  | 'lost'
  | 'archived';

export type LeadPriority = 'low' | 'medium' | 'high';

export type EmailType = 'client_auto_reply' | 'admin_alert';

export interface LeadRecord {
  id: string;
  reference_code: string;
  full_name: string;
  email: string;
  phone: string | null;
  company_name: string | null;
  business_vertical: BusinessVertical;
  industry: string | null;
  subject: string | null;
  message: string;
  status: LeadStatus;
  priority: LeadPriority;
  source_page: string;
  created_at: string;
  updated_at: string;
}

export interface LeadNoteRecord {
  id: string;
  lead_id: string;
  author_uid: string;
  author_email: string;
  note: string;
  created_at: string;
}

export interface EmailLogRecord {
  id: string;
  lead_id: string | null;
  email_type: EmailType;
  recipient_email: string;
  subject: string;
  provider: 'smtp' | 'resend';
  status: 'sent' | 'failed';
  provider_message_id: string | null;
  error_message: string | null;
  created_at: string;
  leads?: {
    reference_code: string;
    full_name: string;
    company_name: string | null;
  } | null;
}

export interface AuditLogRecord {
  id: string;
  actor_uid: string | null;
  actor_email: string | null;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface AdminUserProfile {
  id: string;
  firebaseUid: string;
  email: string;
  displayName: string | null;
  role: 'super_admin' | 'admin' | 'viewer';
}

export interface AdminStatsResponse {
  totalLeads: number;
  statusCounts: Record<LeadStatus, number>;
  verticalCounts: Record<BusinessVertical, number>;
  conversionRate: number;
  recentTrend: Array<{ date: string; label: string; count: number }>;
  failedEmailsCount: number;
}

export interface WebsiteUserRecord {
  uid: string;
  email: string | null;
  displayName: string | null;
  providers: string[];
  createdAt: string | null;
  lastSignInAt: string | null;
  emailVerified: boolean;
  disabled: boolean;
}

export interface AdminUsersResponse {
  totalUsers: number;
  activeTodayCount: number;
  activeLast7DaysCount: number;
  users: WebsiteUserRecord[];
}

export const SIMPLE_LEAD_STATUSES: readonly LeadStatus[] = ['new', 'contacted'] as const;

export const LEAD_STATUS_META: Record<
  LeadStatus,
  { label: string; badgeClass: string }
> = {
  new: {
    label: 'Not Replied',
    badgeClass: 'bg-amber-50 text-amber-900 border-amber-300',
  },
  contacted: {
    label: 'Replied',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  qualified: {
    label: 'Replied',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  proposal_sent: {
    label: 'Replied',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  won: {
    label: 'Replied',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  lost: {
    label: 'Replied',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  archived: {
    label: 'Archived',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
};

export const LEAD_PRIORITY_META: Record<
  LeadPriority,
  { label: string; badgeClass: string }
> = {
  low: {
    label: 'Low',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  medium: {
    label: 'Medium',
    badgeClass: 'bg-amber-50 text-amber-900 border-amber-200',
  },
  high: {
    label: 'High',
    badgeClass: 'bg-rose-50 text-rose-900 border-rose-200',
  },
};

export const BUSINESS_VERTICAL_OPTIONS: BusinessVertical[] = [
  'HSE',
  'Engineering',
  'Technology',
  'Products',
  'General Enquiry',
];
