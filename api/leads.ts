import { parseJsonBody, type ApiRequest, type ApiResponse } from '../lib/http.js';
import { z } from 'zod';
import { requireAuth } from '../lib/auth/verifyUser.js';
import { sendAndLogLeadEmails } from '../lib/email/mailer.js';
import {
  generateReferenceCodeCandidate,
  normalizeBusinessVertical,
} from '../lib/leads/helpers.js';
import {
  checkDuplicateSubmission,
  checkMemoryRateLimit,
  sendRateLimitResponse,
} from '../lib/rate-limit/limiter.js';
import { assertSameOriginCsrf } from '../lib/security/csrf.js';
import {
  extractClientIp,
  hashIdentifier,
  hashIpAddress,
  verifyTurnstileIfConfigured,
} from '../lib/security/spam.js';
import { getSupabaseAdmin } from '../lib/supabase/admin.js';
import type { LeadRecord } from '../lib/types.js';

const LeadSubmissionSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Please enter your name.').max(120),
    email: z.string().trim().email('Please provide a valid email address.').max(160),
    phone: z
      .string()
      .trim()
      .min(6, 'Please enter a valid contact number.')
      .max(30)
      .regex(/^[+\d\s().-]{6,30}$/, 'Please enter a valid contact number.'),
    companyName: z
      .string()
      .trim()
      .min(2, 'Please provide your company name.')
      .max(160),
    businessVertical: z.string().trim().max(120).optional(),
    industry: z.string().trim().max(120).optional(),
    subject: z.string().trim().max(200).optional(),
    message: z
      .string()
      .trim()
      .max(4000, 'Reason must be under 4000 characters.')
      .optional()
      .default(''),
    sourcePage: z.string().trim().max(120).optional(),
    website_url: z.string().max(200).optional(),
    formStartedAt: z.number().finite().optional(),
    turnstileToken: z.string().optional(),
  })
  .strict();

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  if (!assertSameOriginCsrf(req, res)) {
    return;
  }

  const verifiedUser = await requireAuth(req, res);
  if (!verifiedUser) {
    return;
  }

  const bodyRes = parseJsonBody(req.body);
  if (!bodyRes.ok) {
    return res.status(400).json({ error: bodyRes.error });
  }

  const parsed = LeadSubmissionSchema.safeParse(bodyRes.data);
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
  // Always bind enquiry email to the signed-in user's verified email (prevents email spoofing)
  const normalizedEmail = verifiedUser.email.toLowerCase();

  // Layer 3 (Optional): Cloudflare Turnstile verification if TURNSTILE_SECRET_KEY is configured
  const turnstileCheck = await verifyTurnstileIfConfigured(data.turnstileToken, clientIp);
  if (!turnstileCheck.ok) {
    return res.status(400).json({ error: turnstileCheck.error || 'Challenge failed.' });
  }

  // Layer 4a: Fast in-memory per-IP (5/15m), per-email (2/15m), and duplicate-payload checks
  const windowMs = 15 * 60 * 1000;
  const ipBurst = checkMemoryRateLimit({ key: `leads:ip:${ipHash}`, limit: 5, windowMs });
  if (!ipBurst.allowed) {
    sendRateLimitResponse(
      res,
      ipBurst.retryAfterSec,
      'Too many enquiries submitted from your network. Please try again shortly.',
    );
    return;
  }

  const emailBurst = checkMemoryRateLimit({
    key: `leads:email:${hashIdentifier(normalizedEmail)}`,
    limit: 2,
    windowMs,
  });
  if (!emailBurst.allowed) {
    sendRateLimitResponse(
      res,
      emailBurst.retryAfterSec,
      'Multiple enquiries were recently sent for this email address. Please wait before submitting again.',
    );
    return;
  }

  const dupFingerprint = hashIdentifier(`${normalizedEmail}:${(data.message || '').slice(0, 200)}`);
  const dup = checkDuplicateSubmission({ fingerprint: dupFingerprint, windowMs: 60 * 1000 });
  if (dup.isDuplicate) {
    sendRateLimitResponse(
      res,
      dup.retryAfterSec,
      'Duplicate enquiry detected. Please wait a minute before resubmitting.',
    );
    return;
  }

  try {
    const supabase = getSupabaseAdmin();

    // Layer 4b: Persistent Supabase per-IP and per-email rate limiting across serverless instances
    const fifteenMinutesAgo = new Date(Date.now() - windowMs).toISOString();
    const [ipRateRes, emailRateRes] = await Promise.all([
      supabase
        .from('leads')
        .select('id', { count: 'exact', head: true })
        .eq('ip_hash', ipHash)
        .gte('created_at', fifteenMinutesAgo),
      supabase
        .from('leads')
        .select('id', { count: 'exact', head: true })
        .eq('email', normalizedEmail)
        .gte('created_at', fifteenMinutesAgo),
    ]);

    if (ipRateRes.error || emailRateRes.error) {
      console.error(
        '[POST /api/leads] Rate limit check failed:',
        ipRateRes.error?.message || emailRateRes.error?.message,
      );
      return res.status(500).json({ error: 'Unable to process your enquiry right now.' });
    }

    if ((ipRateRes.count ?? 0) >= 5) {
      sendRateLimitResponse(
        res,
        900,
        'Too many enquiries submitted from your network. Please try again in 15 minutes.',
      );
      return;
    }

    if ((emailRateRes.count ?? 0) >= 2) {
      sendRateLimitResponse(
        res,
        900,
        'An enquiry for this email address was already logged recently. Please check your inbox or wait 15 minutes.',
      );
      return;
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
          email: normalizedEmail,
          phone: data.phone,
          company_name: data.companyName,
          business_vertical: vertical,
          industry: data.industry || null,
          subject: data.subject || `${vertical} Corporate Enquiry`,
          message: data.message || '—',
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
