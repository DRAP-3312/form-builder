"use client";

import { useTranslations } from "next-intl";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { OptionCount } from "../types";

const BAR_COLOR = "#4f46e5";

const TOOLTIP_STYLE = {
  backgroundColor: "var(--background)",
  border: "1px solid #a1a1aa",
  borderRadius: 6,
  color: "var(--foreground)",
};

const TOOLTIP_CURSOR = { fill: "currentColor", fillOpacity: 0.08 };
const ROW_HEIGHT = 36;
const AXIS_HEIGHT = 32;

export function ChoiceChart({ options }: { options: OptionCount[] }) {
  const t = useTranslations("analytics");
  const height = options.length * ROW_HEIGHT + AXIS_HEIGHT;
  const summary = options
    .map((item) => `${item.option}: ${item.count}`)
    .join(", ");

  return (
    <div
      role="img"
      aria-label={t("distributionLabel", { summary })}
      style={{ height }}
    >
      <ResponsiveContainer
        width="100%"
        height="100%"
        initialDimension={{ width: 480, height }}
      >
        <BarChart
          data={options}
          layout="vertical"
          margin={{ top: 0, right: 16, bottom: 0, left: 0 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            horizontal={false}
            stroke="#a1a1aa"
            strokeOpacity={0.4}
          />
          <XAxis
            type="number"
            allowDecimals={false}
            tick={{ fontSize: 12, fill: "currentColor" }}
          />
          <YAxis
            type="category"
            dataKey="option"
            width={110}
            tick={{ fontSize: 12, fill: "currentColor" }}
          />
          <Tooltip
            contentStyle={TOOLTIP_STYLE}
            labelStyle={{ color: "var(--foreground)" }}
            itemStyle={{ color: "var(--foreground)" }}
            cursor={TOOLTIP_CURSOR}
            formatter={(value) => [value, t("tooltipSeries")]}
          />
          <Bar dataKey="count" fill={BAR_COLOR} radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
