import type { AnswerValue } from "@/modules/fields/types";

export function formatAnswerValue(value: AnswerValue) {
  return Array.isArray(value) ? value.join(", ") : String(value);
}
