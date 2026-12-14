"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface DailyProgressPoint {
  day: string;
  minutes: number;
  sessions: number;
}

export function WeeklyProgressChart({ data }: { data: DailyProgressPoint[] }) {
  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E6ECE7" vertical={false} />
          <XAxis
            dataKey="day"
            tick={{ fontSize: 12, fill: "#5A675F" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 12, fill: "#5A675F" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: "#F2F7F4" }}
            contentStyle={{
              borderRadius: 12,
              border: "1px solid #DDE5DF",
              fontSize: 12,
            }}
          />
          <Bar
            dataKey="minutes"
            name="Workout Minutes"
            fill="#123D2C"
            radius={[8, 8, 0, 0]}
            maxBarSize={36}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
