import { z } from 'zod';
import { parseJsonBody, type ApiRequest, type ApiResponse } from '../../lib/http.js';
import { checkMemoryRateLimit, sendRateLimitResponse } from '../../lib/rate-limit/limiter.js';
import { assertSameOriginCsrf } from '../../lib/security/csrf.js';
import {
  extractClientIp,
  hashIdentifier,
  hashIpAddress,
  verifyTurnstileIfConfigured,
} from '../../lib/security/spam.js';
import { getSupabaseAdmin } from '../../lib/supabase/admin.js';

const TrackLeadSchema = z
  .object({
    email: z.string().trim().email('Please enter a valid corporate email address.').max(160),
    referenceCode: z
      .string()
      .trim()
      .min(4, 'Please enter your enquiry reference code (e.g. ABR-XXXXXX).')
      .max(40),
    turnstileToken: z.string().optional(),
  })
  .strict();

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  if (!assertSameOriginCsrf(req, res)) {
    return;
  }

  const bodyRes = parseJsonBody(req.body);
  if (!bodyRes.ok) {
    return res.status(400).json({ ok: false, error: bodyRes.error });
  }

  const parsed = TrackLeadSchema.safeParse(bodyRes.data);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return res.status(400).json({ ok: false, error: firstIssue?.message || 'Invalid tracking request.' });
  }

  const clientIp = extractClientIp(req);
  const ipHash = hashIpAddress(clientIp);
  const email = parsed.data.email.toLowerCase();
  const referenceCode = parsed.data.referenceCode.toUpperCase();

  const windowMs = 15 * 60 * 1000;
  const ipLimit = checkMemoryRateLimit({ key: `track:ip:${ipHash}`, limit: 15, windowMs });
  if (!ipLimit.allowed) {
    sendRateLimitResponse(
      res,
      ipLimit.retryAfterSec,
      'Too many tracking lookup attempts from your network. Please try again later.',
    );
    return;
  }

  const emailLimit = checkMemoryRateLimit({
    key: `track:email:${hashIdentifier(email)}`,
    limit: 8,
    windowMs,
  });
  if (!emailLimit.allowed) {
    sendRateLimitResponse(
      res,
      emailLimit.retryAfterSec,
      'Too many tracking attempts for this email address. Please wait before retrying.',
    );
    return;
  }

  const turnstileCheck = await verifyTurnstileIfConfigured(parsed.data.turnstileToken, clientIp);
  if (!turnstileCheck.ok) {
    return res.status(400).json({ ok: false, error: turnstileCheck.error || 'Challenge failed.' });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data: lead, error } = await supabase
      .from('leads')
      .select(
        'id, reference_code, full_name, company_name, email, business_vertical, subject, message, status, created_at, updated_at',
      )
      .eq('reference_code', referenceCode)
      .eq('email', email)
      .maybeSingle();

    if (error) {
      throw new Error(`Lead tracking lookup failed: ${error.message}`);
    }

    if (!lead) {
      return res.status(404).json({
        ok: false,
        error: 'No enquiry found matching that email address and reference code.',
      });
    }

    const { data: emailLogs } = await supabase
      .from('email_logs')
      .select('id, email_type, status, created_at')
      .eq('lead_id', lead.id)
      .order('created_at', { ascending: false })
      .limit(10);

    return res.status(200).json({
      ok: true,
      lead: {
        referenceCode: lead.reference_code,
        fullName: lead.full_name,
        companyName: lead.company_name,
        businessVertical: lead.business_vertical,
        subject: lead.subject,
        message: lead.message,
        status: lead.status,
        createdAt: lead.created_at,
        updatedAt: lead.updated_at,
      },
      communications: (emailLogs || []).map((log) => ({
        id: log.id,
        type: log.email_type,
        status: log.status,
        createdAt: log.created_at,
      })),
    });
  } catch (err) {
    console.error('[api/leads/track] Error:', err);
    return res.status(500).json({ ok: false, error: 'Unable to look up enquiry status right now.' });
  }
}
