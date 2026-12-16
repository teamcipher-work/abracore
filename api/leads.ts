import type { VercelRequest, VercelResponse } from '@vercel/node';
import { z } from 'zod';
import { sendAndLogLeadEmails } from '../lib/email/mailer.js';
import {
  generateReferenceCodeCandidate,
  normalizeBusinessVertical,
} from '../lib/leads/helpers.js';
import {
  extractClientIp,
  hashIpAddress,
  verifyTurnstileIfConfigured,
} from '../lib/security/spam.js';
import { getSupabaseAdmin } from '../lib/supabase/admin.js';
import type { LeadRecord } from '../lib/types.js';

const LeadSubmissionSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name.').max(120),
  email: z.string().trim().email('Please provide a valid corporate email address.').max(160),
  phone: z
    .string()
    .trim()
    .max(40)
    .optional()
    .refine(
      (val) => !val || /^[+\d\s().-]{6,30}$/.test(val),
      'Please provide a valid phone number.',
    ),
  companyName: z
    .string()
    .trim()
    .min(2, 'Please provide your company or PSU name.')
    .max(160)
    .optional(),
  businessVertical: z.string().trim().max(120).optional(),
  industry: z.string().trim().max(120).optional(),
  subject: z.string().trim().max(200).optional(),
  message: z
    .string()
    .trim()
    .min(10, 'Please outline your requirements (at least 10 characters).')
    .max(4000, 'Enquiry message must be under 4000 characters.'),
  sourcePage: z.string().trim().max(120).optional(),
  website_url: z.string().max(200).optional(),
  formStartedAt: z.number().finite().optional(),
  turnstileToken: z.string().optional(),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  let body: unknown = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Invalid JSON request body.' });
    }
  }

  const parsed = LeadSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] || 'form');
      if (!fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Please check the highlighted form fields.',
      fieldErrors,
    });
  }

  const data = parsed.data;

  // Layer 1: Honeypot trap — silent success without saving or emailing
  if (data.website_url && data.website_url.trim().length > 0) {
    return res.status(200).json({
      ok: true,
      referenceCode: `ABR-${new Date().getUTCFullYear()}-0000`,
    });
  }

  // Layer 2: Minimum human fill duration check (2000ms)
  if (typeof data.formStartedAt === 'number') {
    const elapsedMs = Date.now() - data.formStartedAt;
    if (elapsedMs >= 0 && elapsedMs < 2000) {
      return res.status(400).json({
        error: 'Submission was received too quickly. Please review your details and try again.',
      });
    }
  }

  const clientIp = extractClientIp(req);
  const ipHash = hashIpAddress(clientIp);

  // Layer 3 (Optional): Cloudflare Turnstile verification if TURNSTILE_SECRET_KEY is configured
  const turnstileCheck = await verifyTurnstileIfConfigured(data.turnstileToken, clientIp);
  if (!turnstileCheck.ok) {
    return res.status(400).json({ error: turnstileCheck.error || 'Challenge failed.' });
  }

  try {
    const supabase = getSupabaseAdmin();

    // Layer 4: Server-side privacy-safe IP rate limiting (max 5 submissions per 15 minutes)
    const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000).toISOString();
    const { count: recentCount, error: rateErr } = await supabase
      .from('leads')
      .select('id', { count: 'exact', head: true })
      .eq('ip_hash', ipHash)
      .gte('created_at', fifteenMinutesAgo);

    if (rateErr) {
      console.error('[POST /api/leads] Rate limit check failed:', rateErr.message);
      return res.status(500).json({ error: 'Unable to process your enquiry right now.' });
    }

    if ((recentCount ?? 0) >= 5) {
      return res.status(429).json({
        error: 'Too many enquiries submitted from your network. Please try again in 15 minutes.',
      });
    }

    const vertical = normalizeBusinessVertical(data.businessVertical);
    const userAgent =
      typeof req.headers['user-agent'] === 'string'
        ? req.headers['user-agent'].slice(0, 300)
        : null;

    // Save lead to Supabase FIRST with collision-safe reference_code
    let insertedLead: LeadRecord | null = null;
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const referenceCode = generateReferenceCodeCandidate();
      const { data: created, error: insertErr } = await supabase
        .from('leads')
        .insert({
          reference_code: referenceCode,
          full_name: data.fullName,
          email: data.email.toLowerCase(),
          phone: data.phone || null,
          company_name: data.companyName || null,
          business_vertical: vertical,
          industry: data.industry || null,
          subject: data.subject || `${vertical} Corporate Enquiry`,
          message: data.message,
          status: 'new',
          priority: 'medium',
          source_page: data.sourcePage || '/contact',
          ip_hash: ipHash,
          user_agent: userAgent,
        })
        .select('*')
        .single<LeadRecord>();

      if (!insertErr && created) {
        insertedLead = created;
        break;
      }

      // Retry only on unique constraint violation for reference_code
      if (insertErr?.code !== '23505') {
        console.error('[POST /api/leads] Insert failed:', insertErr?.message);
        return res.status(500).json({ error: 'Failed to save your enquiry. Please try again.' });
      }
    }

    if (!insertedLead) {
      return res.status(500).json({ error: 'Could not assign a reference code. Please retry.' });
    }

    // Dispatch Client Auto-Reply + Admin Alert emails & record exact status in email_logs.
    // Never fail the lead submission if email delivery fails.
    await sendAndLogLeadEmails(insertedLead, ['client_auto_reply', 'admin_alert']);

    return res.status(201).json({
      ok: true,
      id: insertedLead.id,
      referenceCode: insertedLead.reference_code,
      businessVertical: insertedLead.business_vertical,
    });
  } catch (err) {
    console.error('[POST /api/leads] Unexpected error:', err);
    return res.status(500).json({ error: 'An unexpected server error occurred.' });
  }
}
