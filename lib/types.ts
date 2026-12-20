export type AdminRole = 'super_admin' | 'admin' | 'viewer';
export type UserClaimRole = 'user' | 'admin';

export interface UserProfileRecord {
  id: string;
  firebase_uid: string;
  email: string;
  display_name: string | null;
  role: UserClaimRole;
  onboarding_complete: boolean;
  email_link_verified: boolean;
  password_set: boolean;
  auth_provider: string;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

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

export type EmailProvider = 'smtp' | 'resend';

export type EmailType = 'client_auto_reply' | 'admin_alert';

export interface AdminUserRecord {
  id: string;
  firebase_uid: string;
  email: string;
  display_name: string | null;
  role: AdminRole;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
}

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
  ip_hash: string | null;
  user_agent: string | null;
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
  provider: EmailProvider;
  status: 'sent' | 'failed';
  provider_message_id: string | null;
  error_message: string | null;
  created_at: string;
}

export interface AuditLogRecord {
  id: string;
  actor_uid: string | null;
  actor_email: string | null;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  ip_hash: string | null;
  created_at: string;
}
