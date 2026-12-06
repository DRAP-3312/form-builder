import { describe, expect, it } from "vitest";
import { extractClientIp } from "@/lib/client-ip";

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
