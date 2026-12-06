export type RateLimitRule = {
  max: number;
  windowSeconds: number;
};

export type RateLimitDecision = {
  allowed: boolean;
  retryAfterSeconds: number;
};

type Bucket = {
  count: number;
  resetAt: number;
};

const MAX_TRACKED_KEYS = 10_000;
const KEYS_TO_DROP_WHEN_FULL = 1_000;

export function createRateLimiter(now: () => number = Date.now) {
  const buckets = new Map<string, Bucket>();

  function makeRoom(current: number) {
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= current) {
        buckets.delete(key);
      }
    }
    if (buckets.size < MAX_TRACKED_KEYS) {
      return;
    }
    let dropped = 0;
    for (const key of buckets.keys()) {
      buckets.delete(key);
      dropped += 1;
      if (dropped >= KEYS_TO_DROP_WHEN_FULL) {
        break;
      }
    }
  }

  return function consume(key: string, rule: RateLimitRule): RateLimitDecision {
    const current = now();
    const bucket = buckets.get(key);

    if (!bucket || bucket.resetAt <= current) {
      if (buckets.size >= MAX_TRACKED_KEYS) {
        makeRoom(current);
      }
      buckets.set(key, { count: 1, resetAt: current + rule.windowSeconds * 1000 });
      return { allowed: true, retryAfterSeconds: 0 };
    }

    if (bucket.count >= rule.max) {
      return {
        allowed: false,
        retryAfterSeconds: Math.ceil((bucket.resetAt - current) / 1000),
      };
    }

    bucket.count += 1;
    return { allowed: true, retryAfterSeconds: 0 };
  };
}
