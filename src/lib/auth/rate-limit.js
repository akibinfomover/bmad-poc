const buckets = new Map();

function nowMs() {
  return Date.now();
}

function ensureBucket(key, windowMs, lockMs) {
  const current = buckets.get(key);
  const now = nowMs();
  if (!current || current.windowStart + windowMs <= now) {
    const fresh = {
      windowStart: now,
      count: 0,
      lockUntil: 0,
      windowMs,
      lockMs,
    };
    buckets.set(key, fresh);
    return fresh;
  }
  return current;
}

export function consumeRateLimit(key, limit, windowMs, lockMs) {
  const bucket = ensureBucket(key, windowMs, lockMs);
  const now = nowMs();

  if (bucket.lockUntil > now) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((bucket.lockUntil - now) / 1000),
    };
  }

  bucket.count += 1;
  if (bucket.count > limit) {
    bucket.lockUntil = now + lockMs;
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil(lockMs / 1000),
    };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function resetRateLimits() {
  buckets.clear();
}
