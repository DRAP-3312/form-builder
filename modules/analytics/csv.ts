import type { AnswerValue } from "@/modules/fields/types";

const FORMULA_TRIGGERS = ["=", "+", "-", "@", "\t", "\r"];
const BYTE_ORDER_MARK = "﻿";
const LINE_BREAK = "\r\n";

export function neutralizeFormula(text: string) {
  return FORMULA_TRIGGERS.some((trigger) => text.startsWith(trigger)) ? `'${text}` : text;
}

export function escapeCsvCell(text: string) {
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function formatCsvValue(value: AnswerValue | undefined) {
  if (value === undefined) {
    return "";
  }
  if (typeof value === "number") {
    return escapeCsvCell(String(value));
  }
  const text = Array.isArray(value) ? value.join(", ") : value;
  return escapeCsvCell(neutralizeFormula(text));
}

export function buildCsv(headers: string[], rows: string[][]) {
  const headerRow = headers.map((header) => escapeCsvCell(neutralizeFormula(header)));
  const lines = [headerRow, ...rows].map((row) => row.join(","));
  return BYTE_ORDER_MARK + lines.join(LINE_BREAK) + LINE_BREAK;
}
