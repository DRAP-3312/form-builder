import { describe, expect, it } from "vitest";
import {
  buildRespondentHash,
  extractClientIp,
  respondedCookieName,
} from "@/modules/submissions/respondent-hash";

function headersOf(values: Record<string, string>) {
  return { get: (name: string) => values[name] ?? null };
}

describe("extractClientIp", () => {
  it("prefers x-real-ip", () => {
    expect(
      extractClientIp(
        headersOf({ "x-real-ip": "198.51.100.4", "x-forwarded-for": "1.2.3.4, 203.0.113.7" }),
      ),
    ).toBe("198.51.100.4");
  });

  it("uses the last x-forwarded-for entry, which the nearest proxy added", () => {
    expect(extractClientIp(headersOf({ "x-forwarded-for": "1.2.3.4, 203.0.113.7" }))).toBe(
      "203.0.113.7",
    );
    expect(extractClientIp(headersOf({ "x-forwarded-for": "203.0.113.7" }))).toBe("203.0.113.7");
  });

  it("returns null when there is no address", () => {
    expect(extractClientIp(headersOf({}))).toBeNull();
    expect(extractClientIp(headersOf({ "x-forwarded-for": " " }))).toBeNull();
  });
});

describe("buildRespondentHash", () => {
  const secret = "s".repeat(32);

  it("is stable for the same visitor and form", () => {
    expect(buildRespondentHash(secret, "form-1", "203.0.113.7", "Chrome")).toBe(
      buildRespondentHash(secret, "form-1", "203.0.113.7", "Chrome"),
    );
  });

  it("changes with the form, the address, the browser or the secret", () => {
    const base = buildRespondentHash(secret, "form-1", "203.0.113.7", "Chrome");
    expect(buildRespondentHash(secret, "form-2", "203.0.113.7", "Chrome")).not.toBe(base);
    expect(buildRespondentHash(secret, "form-1", "203.0.113.8", "Chrome")).not.toBe(base);
    expect(buildRespondentHash(secret, "form-1", "203.0.113.7", "Firefox")).not.toBe(base);
    expect(buildRespondentHash("t".repeat(32), "form-1", "203.0.113.7", "Chrome")).not.toBe(base);
  });

  it("does not expose the address", () => {
    expect(buildRespondentHash(secret, "form-1", "203.0.113.7", "Chrome")).not.toContain(
      "203.0.113.7",
    );
  });
});

describe("respondedCookieName", () => {
  it("is different for each form", () => {
    expect(respondedCookieName("a")).not.toBe(respondedCookieName("b"));
  });
});
