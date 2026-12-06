"use client";

import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";

type DayPeriod = "morning" | "afternoon" | "evening";

const REFRESH_INTERVAL_MS = 60_000;

function subscribeToClock(onChange: () => void) {
  const intervalId = setInterval(onChange, REFRESH_INTERVAL_MS);
  return () => clearInterval(intervalId);
}

function readDayPeriod(): DayPeriod {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) {
    return "morning";
  }
  if (hour >= 12 && hour < 19) {
    return "afternoon";
  }
  return "evening";
}

function readServerDayPeriod(): null {
  return null;
}

export function GreetingText({ name }: { name: string }) {
  const t = useTranslations("auth.greeting");
  const period = useSyncExternalStore(subscribeToClock, readDayPeriod, readServerDayPeriod);

  return (
    <span
      className={`truncate text-sm text-zinc-600 dark:text-zinc-400 ${period ? "" : "invisible"}`}
    >
      {t(period ?? "morning", { name })}
    </span>
  );
}
