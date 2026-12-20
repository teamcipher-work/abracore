import dns from 'node:dns';

const RFC_EMAIL_REGEX =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

const DISPOSABLE_EXACT_DOMAINS = new Set<string>([
  'mailinator.com',
  'mailinator.net',
  'mailinator.org',
  'yopmail.com',
  'yopmail.fr',
  'yopmail.net',
  'sharklasers.com',
  'guerrillamail.com',
  'guerrillamail.net',
  'guerrillamail.org',
  'guerrillamail.biz',
  'guerrillamailblock.com',
  'grr.la',
  'pokemail.net',
  'spam4.me',
  '10minutemail.com',
  '10minutemail.net',
  '10minutemail.org',
  '10minemail.com',
  'tempmail.com',
  'tempmail.net',
  'tempmail.org',
  'temp-mail.org',
  'temp-mail.io',
  'tmpmail.org',
  'tmpmail.net',
  'throwawaymail.com',
  'trashmail.com',
  'trashmail.net',
  'trashmail.me',
  'getnada.com',
  'nada.email',
  'dispostable.com',
  'maildrop.cc',
  'fakeinbox.com',
  'mohmal.com',
  'mintemail.com',
  'emailondeck.com',
  'mailnesia.com',
  'discard.email',
  'burnermail.io',
  'mytemp.email',
  'harakirimail.com',
  'inboxkitten.com',
  'jetable.org',
  'spamgourmet.com',
  'mailcatch.com',
  'mail-temp.com',
  'moakt.com',
  'wegwerfmail.de',
]);

const DISPOSABLE_PREFIX_PATTERNS = [
  /^tempmail\./i,
  /^temp-mail\./i,
  /^10minutemail\./i,
  /^guerrillamail\./i,
  /^trashmail\./i,
  /^throwawaymail\./i,
  /^fakeinbox\./i,
  /^yopmail\./i,
  /^mailinator\./i,
];

export function normalizeEmailAddress(raw: string): string {
  return String(raw || '').trim().toLowerCase();
}

export function isValidEmailSyntax(email: string): boolean {
  if (!email || email.length > 254) return false;
  const parts = email.split('@');
  if (parts.length !== 2) return false;
  const [local, domain] = parts;
  if (!local || local.length > 64 || !domain || domain.length > 253) return false;
  if (local.startsWith('.') || local.endsWith('.') || local.includes('..')) return false;
  return RFC_EMAIL_REGEX.test(email);
}

export function isDisposableEmailDomain(domain: string): boolean {
  const clean = domain.trim().toLowerCase();
  if (DISPOSABLE_EXACT_DOMAINS.has(clean)) return true;
  // Also catch subdomains like sub.mailinator.com
  for (const blocked of DISPOSABLE_EXACT_DOMAINS) {
    if (clean.endsWith(`.${blocked}`)) return true;
  }
  return DISPOSABLE_PREFIX_PATTERNS.some((pattern) => pattern.test(clean));
}

async function resolveMxWithTimeout(domain: string, timeoutMs = 4000): Promise<dns.MxRecord[]> {
  return Promise.race([
    dns.promises.resolveMx(domain),
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('DNS_MX_TIMEOUT')), timeoutMs),
    ),
  ]);
}

async function resolveAWithTimeout(domain: string, timeoutMs = 1500): Promise<string[]> {
  return Promise.race([
    dns.promises.resolve4(domain),
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('DNS_A_TIMEOUT')), timeoutMs),
    ),
  ]);
}

export async function validateSignupEmailServer(
  rawEmail: string,
): Promise<{ ok: true; email: string; domain: string } | { ok: false; error: string }> {
  const email = normalizeEmailAddress(rawEmail);
  if (!isValidEmailSyntax(email)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }

  const domain = email.split('@')[1];
  if (isDisposableEmailDomain(domain)) {
    return {
      ok: false,
      error: 'Temporary or disposable email addresses are not permitted. Please use a permanent email.',
    };
  }

  try {
    const mxRecords = await resolveMxWithTimeout(domain, 4000);
    const hasValidExchange = mxRecords.some((rec) => rec.exchange && rec.exchange.trim().length > 0);
    if (!hasValidExchange) {
      return {
        ok: false,
        error: 'This email domain cannot receive mail. Please check for typos and try again.',
      };
    }
    return { ok: true, email, domain };
  } catch (err) {
    const code = (err as { code?: string })?.code;
    const message = err instanceof Error ? err.message : '';
    if (message === 'DNS_MX_TIMEOUT') {
      try {
        const aRecords = await resolveAWithTimeout(domain, 1500);
        if (aRecords.length > 0) {
          return { ok: true, email, domain };
        }
      } catch {
        // Fail closed below if A-record fallback also fails or times out
      }
      return {
        ok: false,
        error: 'Unable to verify email domain right now. Please try again.',
      };
    }
    if (code === 'ENOTFOUND' || code === 'ENODATA' || code === 'ESERVFAIL' || code === 'EREFUSED') {
      return {
        ok: false,
        error: 'The email domain does not exist or has no mail server (MX) configured.',
      };
    }
    return {
      ok: false,
      error: 'Unable to verify email domain mail records. Please use a valid email address.',
    };
  }
}
