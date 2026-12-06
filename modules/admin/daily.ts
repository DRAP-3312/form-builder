import type { DailyActivity } from "./types";

export const ACTIVITY_WINDOW_DAYS = 30;

type DayRow = {
  day: string;
  count: number;
};

function toDayKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function windowStart(today: Date, windowDays: number = ACTIVITY_WINDOW_DAYS) {
  const start = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  start.setUTCDate(start.getUTCDate() - (windowDays - 1));
  return start;
}

export function fillDailyActivity(
  rows: DayRow[],
  today: Date,
  windowDays: number = ACTIVITY_WINDOW_DAYS,
): DailyActivity[] {
  const counts = new Map<string, number>();
  const start = windowStart(today, windowDays);
  for (let offset = 0; offset < windowDays; offset++) {
    const day = new Date(start);
    day.setUTCDate(day.getUTCDate() + offset);
    counts.set(toDayKey(day), 0);
  }

  for (const row of rows) {
    if (counts.has(row.day)) {
      counts.set(row.day, Number(row.count));
    }
  }

  return [...counts.entries()].map(([date, count]) => ({ date, count }));
}
