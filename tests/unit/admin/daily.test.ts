import { describe, expect, it } from "vitest";
import { fillDailyActivity, windowStart } from "@/modules/admin/daily";

const TODAY = new Date("2026-12-06T15:30:00Z");

describe("windowStart", () => {
  it("returns the first day of the window at midnight UTC", () => {
    expect(windowStart(TODAY, 7).toISOString()).toBe("2026-11-30T00:00:00.000Z");
  });
});

describe("fillDailyActivity", () => {
  it("returns one entry per day, oldest first, filled with zeros", () => {
    const result = fillDailyActivity([], TODAY, 3);
    expect(result).toEqual([
      { date: "2026-12-04", count: 0 },
      { date: "2026-12-05", count: 0 },
      { date: "2026-12-06", count: 0 },
    ]);
  });

  it("places counts on their day and ignores days outside the window", () => {
    const result = fillDailyActivity(
      [
        { day: "2026-12-05", count: 4 },
        { day: "2026-12-06", count: 2 },
        { day: "2026-01-01", count: 99 },
      ],
      TODAY,
      3,
    );
    expect(result.map((entry) => entry.count)).toEqual([0, 4, 2]);
  });
});
