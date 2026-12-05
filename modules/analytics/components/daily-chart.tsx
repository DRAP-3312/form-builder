"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { DailyCount } from "../types";

const BAR_COLOR = "#4f46e5";

const dayFormatter = new Intl.DateTimeFormat("es", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

function formatDay(date: string) {
  return dayFormatter.format(new Date(`${date}T00:00:00Z`));
}

export function DailyChart({ data }: { data: DailyCount[] }) {
  const total = data.reduce((sum, item) => sum + item.count, 0);

  return (
    <div
      role="img"
      aria-label={`Respuestas por día en los últimos ${data.length} días: ${total} en total`}
      className="h-64 w-full"
    >
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height: 256 }}>
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#a1a1aa" strokeOpacity={0.4} />
          <XAxis dataKey="date" tickFormatter={formatDay} tick={{ fontSize: 12 }} minTickGap={24} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
          <Tooltip
            labelFormatter={(label) => formatDay(String(label))}
            formatter={(value) => [value, "Respuestas"]}
          />
          <Bar dataKey="count" fill={BAR_COLOR} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
