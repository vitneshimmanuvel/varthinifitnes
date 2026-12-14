"use client";

import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, Skeleton } from "@/components/ui/card";
import { cn, formatInr } from "@/lib/utils";

interface AnalyticsPayload {
  range: string;
  kpis: {
    totalUsers: number;
    newRegistrations: number;
    activePaidMembers: number;
    mrrInr: number;
    totalRevenueInr: number;
    conversionRate: number;
    workoutCompletions: number;
    eventRegistrations: number;
  };
  chartSeries: { date: string; completions: number; signups: number }[];
}

const RANGES = [
  { key: "7d", label: "7 Days" },
  { key: "30d", label: "30 Days" },
  { key: "90d", label: "90 Days" },
  { key: "all", label: "All Time" },
];

export function AdminAnalyticsView() {
  const [range, setRange] = useState("30d");
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`/api/admin/analytics?range=${range}`)
      .then((r) => r.json())
      .then((json: AnalyticsPayload) => {
        if (active) setData(json);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [range]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-[#123D2C] sm:text-3xl">
          Business Analytics
        </h1>
        <div className="inline-flex rounded-xl border border-[#DDE5DF] bg-white p-1">
          {RANGES.map((r) => (
            <button
              key={r.key}
              type="button"
              onClick={() => setRange(r.key)}
              className={cn(
                "rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors",
                range === r.key
                  ? "bg-[#123D2C] text-white"
                  : "text-[#4E5C54] hover:text-[#123D2C]"
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {loading || !data ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: "Total Users", value: String(data.kpis.totalUsers) },
              { label: "New Registrations", value: String(data.kpis.newRegistrations) },
              { label: "Active Paid Members", value: String(data.kpis.activePaidMembers) },
              { label: "Monthly Recurring Revenue", value: formatInr(data.kpis.mrrInr) },
              { label: "Verified Revenue", value: formatInr(data.kpis.totalRevenueInr) },
              { label: "Conversion Rate", value: `${data.kpis.conversionRate}%` },
              { label: "Workout Completions", value: String(data.kpis.workoutCompletions) },
              { label: "Event Participation", value: String(data.kpis.eventRegistrations) },
            ].map((kpi) => (
              <Card key={kpi.label} className="p-5">
                <p className="text-xs font-semibold text-[#5A675F]">{kpi.label}</p>
                <p className="mt-2 font-display text-2xl font-extrabold text-[#123D2C]">
                  {kpi.value}
                </p>
              </Card>
            ))}
          </div>

          <Card className="p-6">
            <h2 className="mb-4 font-display text-lg font-bold text-[#123D2C]">
              7-Day Activity & Registrations
            </h2>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.chartSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6ECE7" vertical={false} />
                  <XAxis dataKey="date" tick={{ fontSize: 12, fill: "#5A675F" }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#5A675F" }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid #DDE5DF",
                      fontSize: 12,
                    }}
                  />
                  <Legend />
                  <Bar
                    dataKey="completions"
                    name="Workout Completions"
                    fill="#123D2C"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="signups"
                    name="New Users"
                    fill="#9CE047"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
