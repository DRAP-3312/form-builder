import { describe, expect, it } from "vitest";
import { countByDay, countOptions } from "@/modules/analytics/calculations";

describe("countByDay", () => {
  const today = new Date("2026-12-05T15:00:00Z");

  it("returns one entry per day of the window, oldest first", () => {
    const result = countByDay([], today, 3);
    expect(result.map((item) => item.date)).toEqual(["2026-12-03", "2026-12-04", "2026-12-05"]);
    expect(result.every((item) => item.count === 0)).toBe(true);
  });

  it("counts submissions on their day", () => {
    const result = countByDay(
      [
        new Date("2026-12-05T01:00:00Z"),
        new Date("2026-12-05T23:00:00Z"),
        new Date("2026-12-04T10:00:00Z"),
      ],
      today,
      3,
    );
    expect(result.map((item) => item.count)).toEqual([0, 1, 2]);
  });

  it("ignores submissions outside the window", () => {
    const result = countByDay([new Date("2026-01-01T00:00:00Z")], today, 3);
    expect(result.every((item) => item.count === 0)).toBe(true);
  });
});

describe("countOptions", () => {
  it("counts single answers and keeps unanswered options at zero", () => {
    const result = countOptions(["A", "B", "C"], ["A", "A", "B"]);
    expect(result.answered).toBe(3);
    expect(result.options).toEqual([
      { option: "A", count: 2 },
      { option: "B", count: 1 },
      { option: "C", count: 0 },
    ]);
  });

  it("counts every selected option of multiple choice answers", () => {
    const result = countOptions(["A", "B"], [["A", "B"], ["A"]]);
    expect(result.answered).toBe(2);
    expect(result.options).toEqual([
      { option: "A", count: 2 },
      { option: "B", count: 1 },
    ]);
  });

  it("keeps answers whose option no longer exists", () => {
    const result = countOptions(["A"], ["Vieja"]);
    expect(result.options).toEqual([
      { option: "A", count: 0 },
      { option: "Vieja", count: 1 },
    ]);
  });
});
