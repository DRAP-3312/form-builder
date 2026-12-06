import { describe, expect, it } from "vitest";
import { createRateLimiter } from "@/lib/rate-limiter";

describe("createRateLimiter", () => {
  const rule = { max: 3, windowSeconds: 60 };

  it("allows requests up to the maximum", () => {
    const consume = createRateLimiter(() => 0);
    expect(consume("a", rule).allowed).toBe(true);
    expect(consume("a", rule).allowed).toBe(true);
    expect(consume("a", rule).allowed).toBe(true);
  });

  it("blocks the next request and reports when to retry", () => {
    let current = 0;
    const consume = createRateLimiter(() => current);
    for (let attempt = 0; attempt < 3; attempt++) {
      consume("a", rule);
    }
    current = 20_000;
    expect(consume("a", rule)).toEqual({ allowed: false, retryAfterSeconds: 40 });
  });

  it("starts a new window after it expires", () => {
    let current = 0;
    const consume = createRateLimiter(() => current);
    for (let attempt = 0; attempt < 4; attempt++) {
      consume("a", rule);
    }
    current = 60_000;
    expect(consume("a", rule).allowed).toBe(true);
  });

  it("tracks each key separately", () => {
    const consume = createRateLimiter(() => 0);
    for (let attempt = 0; attempt < 4; attempt++) {
      consume("a", rule);
    }
    expect(consume("b", rule).allowed).toBe(true);
  });
});
