// A small in-process rate limiter for the auth actions.
//
// It is deliberately simple: a fixed window per key, kept in a Map. On a
// multi-instance deployment each instance keeps its own counts, and a restart
// clears them — enough to stop password guessing and form spam from a single
// browser without adding Redis to this project.

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

// Keep the Map from growing without bound on a long-lived server.
function prune(now: number) {
  if (buckets.size < 500) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

export type RateLimitResult = {
  allowed: boolean;
  retryAfterSeconds: number;
};

export function checkRateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  prune(now);

  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  bucket.count += 1;
  if (bucket.count > limit) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

/** Used after a successful login so a farmer is not punished for earlier typos. */
export function resetRateLimit(key: string) {
  buckets.delete(key);
}
