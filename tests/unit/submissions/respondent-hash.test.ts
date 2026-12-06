import { describe, expect, it } from "vitest";
import { buildRespondentHash, respondedCookieName } from "@/modules/submissions/respondent-hash";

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
