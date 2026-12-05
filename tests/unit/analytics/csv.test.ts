import { describe, expect, it } from "vitest";
import {
  buildCsv,
  escapeCsvCell,
  formatCsvValue,
  neutralizeFormula,
} from "@/modules/analytics/csv";

describe("neutralizeFormula", () => {
  it.each(["=SUM(A1)", "+1", "-1", "@cmd", "\tx", "\rx"])("prefixes %j", (text) => {
    expect(neutralizeFormula(text)).toBe(`'${text}`);
  });

  it("leaves normal text untouched", () => {
    expect(neutralizeFormula("Ana Torres")).toBe("Ana Torres");
    expect(neutralizeFormula("a=b")).toBe("a=b");
  });
});

describe("escapeCsvCell", () => {
  it("quotes cells with commas, quotes and line breaks", () => {
    expect(escapeCsvCell("a,b")).toBe('"a,b"');
    expect(escapeCsvCell('di "hola"')).toBe('"di ""hola"""');
    expect(escapeCsvCell("a\nb")).toBe('"a\nb"');
  });

  it("leaves plain cells untouched", () => {
    expect(escapeCsvCell("plain")).toBe("plain");
  });
});

describe("formatCsvValue", () => {
  it("returns an empty cell for missing values", () => {
    expect(formatCsvValue(undefined)).toBe("");
  });

  it("keeps negative numbers as numbers", () => {
    expect(formatCsvValue(-5)).toBe("-5");
  });

  it("neutralizes formulas in text answers", () => {
    expect(formatCsvValue("=HYPERLINK(\"x\")")).toBe('"\'=HYPERLINK(""x"")"');
  });

  it("joins multiple choices", () => {
    expect(formatCsvValue(["A", "B"])).toBe('"A, B"');
  });
});

describe("buildCsv", () => {
  it("adds a byte order mark and CRLF line breaks", () => {
    const csv = buildCsv(["ID", "Nombre"], [["1", "Ana"]]);
    expect(csv).toBe("﻿ID,Nombre\r\n1,Ana\r\n");
  });

  it("neutralizes formulas in headers", () => {
    expect(buildCsv(["=x"], [])).toContain("'=x");
  });
});
