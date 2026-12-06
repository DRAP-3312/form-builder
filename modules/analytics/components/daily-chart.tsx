"use client";

import { useLocale, useTranslations } from "next-intl";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DailyCount } from "../types";

const BAR_COLOR = "#4f46e5";

const TOOLTIP_STYLE = {
  backgroundColor: "var(--background)",
  border: "1px solid #a1a1aa",
  borderRadius: 6,
  color: "var(--foreground)",
};

const TOOLTIP_CURSOR = { fill: "currentColor", fillOpacity: 0.08 };

export function DailyChart({ data }: { data: DailyCount[] }) {
  const t = useTranslations("analytics");
  const locale = useLocale();
  const dayFormatter = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
  const formatDay = (date: string) =>
    dayFormatter.format(new Date(`${date}T00:00:00Z`));
  const total = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <div
      role="img"
      aria-label={t("dailyLabel", { days: data.length, total })}
      className="h-64 w-full"
    >
      <ResponsiveContainer
        width="100%"
        height="100%"
        initialDimension={{ width: 640, height: 256 }}
      >
        <BarChart
          data={data}
          margin={{ top: 8, right: 8, bottom: 0, left: -16 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#a1a1aa"
            strokeOpacity={0.4}
          />
          <XAxis
            dataKey="date"
            tickFormatter={formatDay}
            tick={{ fontSize: 12, fill: "currentColor" }}
            minTickGap={24}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 12, fill: "currentColor" }}
          />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            labelStyle={{ color: "var(--foreground)" }}
            itemStyle={{ color: "var(--foreground)" }}
            cursor={TOOLTIP_CURSOR}
            labelFormatter={(label) => formatDay(String(label))}
            formatter={(value) => [value, t("tooltipSeries")]}
          />
          <Bar dataKey="count" fill={BAR_COLOR} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
