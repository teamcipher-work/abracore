import crypto from 'node:crypto';
import type { BusinessVertical, LeadPriority, LeadStatus } from '../types.js';

export const BUSINESS_VERTICALS_ENUM: readonly BusinessVertical[] = [
  'HSE',
  'Engineering',
  'Technology',
  'Products',
  'General Enquiry',
] as const;

export const LEAD_STATUSES: readonly LeadStatus[] = [
  'new',
  'contacted',
  'qualified',
  'proposal_sent',
  'won',
  'lost',
  'archived',
] as const;

export const LEAD_PRIORITIES: readonly LeadPriority[] = ['low', 'medium', 'high'] as const;

export function normalizeBusinessVertical(raw: string | undefined): BusinessVertical {
  if (!raw) return 'General Enquiry';
  const val = raw.trim();
  const lower = val.toLowerCase();

  if (val === 'HSE' || lower.includes('hse') || lower.includes('safety consulting')) {
    return 'HSE';
  }
  if (val === 'Engineering' || lower.includes('engineering') || lower.includes('epc')) {
    return 'Engineering';
  }
  if (
    val === 'Technology' ||
    lower.includes('technology') ||
    lower.includes('safety tech') ||
    lower.includes('digital')
  ) {
    return 'Technology';
  }
  if (
    val === 'Products' ||
    lower.includes('product') ||
    lower.includes('oem') ||
    lower.includes('representation')
  ) {
    return 'Products';
  }
  return 'General Enquiry';
}

export function generateReferenceCodeCandidate(): string {
  const year = new Date().getUTCFullYear();
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const bytes = crypto.randomBytes(4);
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }
  return `ABR-${year}-${suffix}`;
}

export interface LeadFilterQuery {
  search?: string;
  status?: string;
  vertical?: string;
  priority?: string;
  dateFrom?: string;
  dateTo?: string;
}

export function parseSingleParam(val: string | string[] | undefined): string {
  if (Array.isArray(val)) return (val[0] || '').trim();
  return (val || '').trim();
}

export function isValidUuid(id: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
}

export function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}

/**
 * Applies shared lead query filters onto a Supabase query builder.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function applyLeadFilters<T extends { ilike: any; eq: any; gte: any; lte: any; or: any }>(
  query: T,
  filters: LeadFilterQuery,
): T {
  let q = query;

  if (filters.status && LEAD_STATUSES.includes(filters.status as LeadStatus)) {
    q = q.eq('status', filters.status);
  }
  if (filters.vertical && BUSINESS_VERTICALS_ENUM.includes(filters.vertical as BusinessVertical)) {
    q = q.eq('business_vertical', filters.vertical);
  }
  if (filters.priority && LEAD_PRIORITIES.includes(filters.priority as LeadPriority)) {
    q = q.eq('priority', filters.priority);
  }
  if (filters.dateFrom) {
    const parsedFrom = new Date(filters.dateFrom);
    if (!Number.isNaN(parsedFrom.getTime())) {
      q = q.gte('created_at', parsedFrom.toISOString());
    }
  }
  if (filters.dateTo) {
    const parsedTo = new Date(filters.dateTo);
    if (!Number.isNaN(parsedTo.getTime())) {
      // Include the entire end date if only YYYY-MM-DD was provided
      if (/^\d{4}-\d{2}-\d{2}$/.test(filters.dateTo)) {
        parsedTo.setUTCHours(23, 59, 59, 999);
      }
      q = q.lte('created_at', parsedTo.toISOString());
    }
  }
  if (filters.search) {
    const clean = filters.search.replace(/[%_,().\\*]/g, ' ').trim();
    if (clean.length > 0) {
      q = q.or(
        [
          `full_name.ilike.%${clean}%`,
          `email.ilike.%${clean}%`,
          `phone.ilike.%${clean}%`,
          `company_name.ilike.%${clean}%`,
          `reference_code.ilike.%${clean}%`,
          `message.ilike.%${clean}%`,
        ].join(','),
      );
    }
  }

  return q;
}
