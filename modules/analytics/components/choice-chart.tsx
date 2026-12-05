"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { OptionCount } from "../types";

const BAR_COLOR = "#4f46e5";
const ROW_HEIGHT = 36;
const AXIS_HEIGHT = 32;

export function ChoiceChart({ options }: { options: OptionCount[] }) {
  const height = options.length * ROW_HEIGHT + AXIS_HEIGHT;
  const summary = options.map((item) => `${item.option}: ${item.count}`).join(", ");

  return (
    <div role="img" aria-label={`Distribución de respuestas. ${summary}`} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 480, height }}>
        <BarChart data={options} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#a1a1aa" strokeOpacity={0.4} />
          <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
          <YAxis type="category" dataKey="option" width={110} tick={{ fontSize: 12 }} />
          <Tooltip formatter={(value) => [value, "Respuestas"]} />
          <Bar dataKey="count" fill={BAR_COLOR} radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
