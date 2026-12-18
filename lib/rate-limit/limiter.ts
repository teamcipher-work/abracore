import type { ApiResponse } from '../http.js';

interface RateLimitBucket {
  timestamps: number[];
}

const buckets = new Map<string, RateLimitBucket>();
const duplicateFingerprints = new Map<string, number>();

export function checkMemoryRateLimit(options: {
  key: string;
  limit: number;
  windowMs: number;
  nowMs?: number;
}): { allowed: boolean; retryAfterSec: number; remaining: number } {
  const now = options.nowMs ?? Date.now();
  const cutoff = now - options.windowMs;
  const existing = buckets.get(options.key);
  const recent = existing ? existing.timestamps.filter((ts) => ts > cutoff) : [];

  if (recent.length >= options.limit) {
    const oldest = recent[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + options.windowMs - now) / 1000));
    buckets.set(options.key, { timestamps: recent });
    return { allowed: false, retryAfterSec, remaining: 0 };
  }

  recent.push(now);
  buckets.set(options.key, { timestamps: recent });
  if (buckets.size > 5000) {
    for (const [k, b] of buckets.entries()) {
      if (b.timestamps.every((ts) => ts <= cutoff)) {
        buckets.delete(k);
      }
    }
  }

  return {
    allowed: true,
    retryAfterSec: 0,
    remaining: Math.max(0, options.limit - recent.length),
  };
}

export function checkDuplicateSubmission(options: {
  fingerprint: string;
  windowMs: number;
  nowMs?: number;
}): { isDuplicate: boolean; retryAfterSec: number } {
  const now = options.nowMs ?? Date.now();
  const prevTs = duplicateFingerprints.get(options.fingerprint);

  if (prevTs && now - prevTs < options.windowMs) {
    const retryAfterSec = Math.max(1, Math.ceil((prevTs + options.windowMs - now) / 1000));
    return { isDuplicate: true, retryAfterSec };
  }

  duplicateFingerprints.set(options.fingerprint, now);
  if (duplicateFingerprints.size > 5000) {
    for (const [k, ts] of duplicateFingerprints.entries()) {
      if (now - ts >= options.windowMs) {
        duplicateFingerprints.delete(k);
      }
    }
  }

  return { isDuplicate: false, retryAfterSec: 0 };
}

export function sendRateLimitResponse(
  res: ApiResponse,
  retryAfterSec: number,
  message: string,
): void {
  res.setHeader('Retry-After', String(Math.max(1, Math.ceil(retryAfterSec))));
  res.status(429).json({
    ok: false,
    error: message,
    retryAfterSeconds: Math.max(1, Math.ceil(retryAfterSec)),
  });
}

export function resetRateLimiterForTests(): void {
  buckets.clear();
  duplicateFingerprints.clear();
}
