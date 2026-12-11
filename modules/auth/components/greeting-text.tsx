"use client";

import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { readDayPeriod, readServerDayPeriod, subscribeToClock } from "@/lib/day-period";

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
