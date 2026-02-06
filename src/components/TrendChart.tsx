"use client";

import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import type { TrendPoint } from "@/lib/data";

export default function TrendChart({ data }: { data: TrendPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={340}>
      <ComposedChart data={data} margin={{ top: 10, right: 30, bottom: 0, left: 10 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="week" tick={{ fill: "#64748b", fontSize: 12 }} />
        <YAxis
          yAxisId="rank"
          orientation="left"
          reversed
          domain={[1, "auto"]}
          tick={{ fill: "#2563eb", fontSize: 12 }}
          label={{ value: "SEO Rank", angle: -90, position: "insideLeft", style: { fill: "#2563eb", fontSize: 12 } }}
        />
        <YAxis
          yAxisId="spend"
          orientation="right"
          tick={{ fill: "#dc2626", fontSize: 12 }}
          tickFormatter={(v: number) => `\u00a3${v}`}
          label={{ value: "PPC Cost (\u00a3)", angle: 90, position: "insideRight", style: { fill: "#dc2626", fontSize: 12 } }}
        />
        <Tooltip
          contentStyle={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 8, boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}
          labelStyle={{ color: "#0f172a" }}
        />
        <Legend wrapperStyle={{ color: "#64748b" }} />
        <Bar yAxisId="spend" dataKey="ppcCost" name="PPC Cost (\u00a3)" fill="#dc2626" opacity={0.25} radius={[4, 4, 0, 0]} />
        <Line yAxisId="rank" type="monotone" dataKey="seoRank" name="SEO Rank" stroke="#2563eb" strokeWidth={2} dot={{ r: 4 }} />
        <Line yAxisId="spend" type="monotone" dataKey="seoClicks" name="SEO Clicks" stroke="#16a34a" strokeWidth={2} dot={{ r: 3 }} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
