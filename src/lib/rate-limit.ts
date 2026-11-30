/**
 * Minimal in-memory fixed-window rate limiter for API routes.
 *
 * State lives in the server process, so limits apply per instance — exact
 * enough to stop abuse of cheap public endpoints without adding a Redis
 * dependency. Entries are swept lazily to keep memory bounded.
 */

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();

/** Sweep expired buckets at most once per interval, piggybacked on calls. */
let nextSweepAt = 0;
const SWEEP_INTERVAL_MS = 60_000;

function sweep(now: number) {
  if (now < nextSweepAt) return;
  nextSweepAt = now + SWEEP_INTERVAL_MS;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

export interface RateLimitResult {
  ok: boolean;
  /** Seconds until the window resets; set when blocked. */
  retryAfterSeconds: number;
}

/**
 * Counts a hit against `key` (e.g. "support-chat:1.2.3.4") and reports
 * whether it stays within `limit` hits per `windowMs`.
 */
export function checkRateLimit(
  key: string,
  { limit, windowMs }: { limit: number; windowMs: number },
): RateLimitResult {
  const now = Date.now();
  sweep(now);

  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfterSeconds: 0 };
  }

  bucket.count += 1;
  if (bucket.count > limit) {
    return {
      ok: false,
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    };
  }

  return { ok: true, retryAfterSeconds: 0 };
}

/** Client IP from proxy headers; falls back to a shared bucket. */
export function requestIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  return first || request.headers.get("x-real-ip")?.trim() || "unknown";
}
