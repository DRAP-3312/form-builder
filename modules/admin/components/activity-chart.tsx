"use client";

import { useLocale, useTranslations } from "next-intl";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { DailyActivity } from "../types";

const BAR_COLOR = "#4f46e5";

type ActivityChartProps = {
  title: string;
  data: DailyActivity[];
};

export function ActivityChart({ title, data }: ActivityChartProps) {
  const t = useTranslations("admin.charts");
  const locale = useLocale();
  const dayFormatter = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
  const formatDay = (date: string) => dayFormatter.format(new Date(`${date}T00:00:00Z`));
  const total = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-sm font-medium">{title}</h3>
      <div
        role="img"
        aria-label={t("label", { title, days: data.length, total })}
        className="h-48 w-full"
      >
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 480, height: 192 }}>
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#a1a1aa" strokeOpacity={0.4} />
            <XAxis dataKey="date" tickFormatter={formatDay} tick={{ fontSize: 12, fill: "currentColor" }} minTickGap={24} />
            <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "currentColor" }} />
            <Tooltip
              labelFormatter={(label) => formatDay(String(label))}
              formatter={(value) => [value, t("series")]}
            />
            <Bar dataKey="count" fill={BAR_COLOR} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
