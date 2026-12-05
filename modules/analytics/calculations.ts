import type { AnswerValue } from "@/modules/fields/types";
import type { DailyCount, OptionCount } from "./types";

export const DAILY_WINDOW_DAYS = 30;

function toDayKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function countByDay(
  submittedAt: Date[],
  today: Date,
  windowDays: number = DAILY_WINDOW_DAYS,
): DailyCount[] {
  const counts = new Map<string, number>();
  for (let offset = windowDays - 1; offset >= 0; offset--) {
    const day = new Date(today);
    day.setUTCDate(day.getUTCDate() - offset);
    counts.set(toDayKey(day), 0);
  }

  for (const date of submittedAt) {
    const key = toDayKey(date);
    const current = counts.get(key);
    if (current !== undefined) {
      counts.set(key, current + 1);
    }
  }

  return [...counts.entries()].map(([date, count]) => ({ date, count }));
}

export function countOptions(
  options: string[],
  values: AnswerValue[],
): { answered: number; options: OptionCount[] } {
  const counts = new Map(options.map((option) => [option, 0]));

  for (const value of values) {
    const selected = Array.isArray(value) ? value : [String(value)];
    for (const option of selected) {
      counts.set(option, (counts.get(option) ?? 0) + 1);
    }
  }

  return {
    answered: values.length,
    options: [...counts.entries()].map(([option, count]) => ({ option, count })),
  };
}
