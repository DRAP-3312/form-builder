import "server-only";
import { headers } from "next/headers";
import { extractClientIp } from "./client-ip";
import { env } from "./env";
import { createRateLimiter, type RateLimitRule } from "./rate-limiter";

export const RATE_LIMITS = {
  register: { max: 10, windowSeconds: 3600 },
  login: { max: 10, windowSeconds: 600 },
  submitPublicForm: { max: 60, windowSeconds: 600 },
  trackPageView: { max: 60, windowSeconds: 600 },
} satisfies Record<string, RateLimitRule>;

const consume = createRateLimiter();

export async function isRateLimited(scope: string, rule: RateLimitRule) {
  if (env.NODE_ENV !== "production") {
    return false;
  }
  const clientIp = extractClientIp(await headers());
  if (!clientIp) {
    return false;
  }
  return !consume(`${scope}:${clientIp}`, rule).allowed;
}
