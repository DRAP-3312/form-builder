import { describe, expect, it } from "vitest";
import { parseUserListQuery, totalPagesFor, USERS_PAGE_SIZE } from "@/modules/admin/query";

describe("parseUserListQuery", () => {
  it("uses defaults when nothing is provided", () => {
    expect(parseUserListQuery({})).toEqual({ query: "", page: 1 });
  });

  it("trims the search text and reads the page", () => {
    expect(parseUserListQuery({ q: "  ana  ", page: "3" })).toEqual({ query: "ana", page: 3 });
  });

  it("uses the first value when a parameter is repeated", () => {
    expect(parseUserListQuery({ q: ["ana", "luis"], page: ["2", "5"] })).toEqual({
      query: "ana",
      page: 2,
    });
  });

  it("falls back to page 1 for invalid pages", () => {
    expect(parseUserListQuery({ page: "0" }).page).toBe(1);
    expect(parseUserListQuery({ page: "-4" }).page).toBe(1);
    expect(parseUserListQuery({ page: "abc" }).page).toBe(1);
  });

  it("limits the search text length", () => {
    expect(parseUserListQuery({ q: "x".repeat(500) }).query).toHaveLength(100);
  });
});

describe("totalPagesFor", () => {
  it("always returns at least one page", () => {
    expect(totalPagesFor(0)).toBe(1);
  });

  it("rounds up", () => {
    expect(totalPagesFor(USERS_PAGE_SIZE)).toBe(1);
    expect(totalPagesFor(USERS_PAGE_SIZE + 1)).toBe(2);
  });
});
