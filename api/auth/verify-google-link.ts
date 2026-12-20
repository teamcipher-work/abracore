import crypto from 'node:crypto';
import { z } from 'zod';
import {
  buildSecureCookieHeader,
  ONBOARDING_COOKIE,
  signOnboardingToken,
} from '../../lib/cookies/sessionCookie.js';
import { parseJsonBody, type ApiRequest, type ApiResponse } from '../../lib/http.js';
import { checkMemoryRateLimit, sendRateLimitResponse } from '../../lib/rate-limit/limiter.js';
import { assertSameOriginCsrf } from '../../lib/security/csrf.js';
import { extractClientIp, hashIpAddress } from '../../lib/security/spam.js';
import { getSupabaseAdmin } from '../../lib/supabase/admin.js';
import type { UserProfileRecord } from '../../lib/types.js';

const VerifyLinkSchema = z
  .object({
    token: z.string().trim().min(32).max(256),
  })
  .strict();

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  if (!assertSameOriginCsrf(req, res)) return;

  const ipHash = hashIpAddress(extractClientIp(req));
  const ipLimit = checkMemoryRateLimit({
    key: `auth:verify-google-link:ip:${ipHash}`,
    limit: 15,
    windowMs: 15 * 60 * 1000,
  });
  if (!ipLimit.allowed) {
    return sendRateLimitResponse(
      res,
      ipLimit.retryAfterSec,
      'Too many verification attempts. Please wait a few minutes.',
    );
  }

  const bodyRes = parseJsonBody(req.body);
  if (!bodyRes.ok) {
    return res.status(400).json({ ok: false, error: bodyRes.error });
  }

  const parsed = VerifyLinkSchema.safeParse(bodyRes.data);
  if (!parsed.success) {
    return res.status(400).json({ ok: false, error: 'Invalid verification token.' });
  }

  try {
    const tokenHash = crypto.createHash('sha256').update(parsed.data.token).digest('hex');
    const supabase = getSupabaseAdmin();
    const nowIso = new Date().toISOString();

    // Atomic single-use claim: only update if consumed_at IS NULL and not expired
    const { data: claimed, error: claimErr } = await supabase
      .from('auth_action_tokens')
      .update({ consumed_at: nowIso })
      .eq('token_hash', tokenHash)
      .eq('purpose', 'google_onboarding_link')
      .is('consumed_at', null)
      .gt('expires_at', nowIso)
      .select('firebase_uid, email')
      .maybeSingle<{ firebase_uid: string; email: string }>();

    if (claimErr) {
      throw new Error(`Token lookup failed: ${claimErr.message}`);
    }

    if (!claimed) {
      return res.status(400).json({
        ok: false,
        error: 'This verification link is invalid, expired, or has already been used.',
      });
    }

    const { data: profile, error: profErr } = await supabase
      .from('user_profiles')
      .update({ email_link_verified: true })
      .eq('firebase_uid', claimed.firebase_uid)
      .select('display_name, email')
      .single<Pick<UserProfileRecord, 'display_name' | 'email'>>();

    if (profErr) {
      throw new Error(`Profile update failed: ${profErr.message}`);
    }

    // Issue restricted 30-minute onboarding-only HttpOnly cookie
    const onboardingToken = signOnboardingToken({
      uid: claimed.firebase_uid,
      email: claimed.email,
      exp: Date.now() + 30 * 60 * 1000,
    });

    res.setHeader(
      'Set-Cookie',
      buildSecureCookieHeader({
        name: ONBOARDING_COOKIE,
        value: onboardingToken,
        maxAgeSeconds: 30 * 60,
        req,
      }),
    );

    return res.status(200).json({
      ok: true,
      email: profile.email,
      displayName: profile.display_name || '',
    });
  } catch (err) {
    console.error('[POST /api/auth/verify-google-link] Error:', err);
    return res.status(500).json({ ok: false, error: 'Unable to verify your link right now.' });
  }
}
