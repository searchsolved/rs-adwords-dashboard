"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import type { AdGroup } from "@/lib/data";

export default function SavingsBar({ data }: { data: AdGroup[] }) {
  const sorted = [...data].sort((a, b) => b.ppcCost - a.ppcCost);

  return (
    <ResponsiveContainer width="100%" height={340}>
      <BarChart data={sorted} margin={{ top: 10, right: 30, bottom: 60, left: 10 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis
          dataKey="adGroupName"
          tick={{ fill: "#64748b", fontSize: 11 }}
          angle={-35}
          textAnchor="end"
          interval={0}
          height={80}
        />
        <YAxis
          tick={{ fill: "#64748b", fontSize: 12 }}
          tickFormatter={(v: number) => `\u00a3${v}`}
        />
        <Tooltip
          contentStyle={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 8, boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          formatter={((value: any) => [`\u00a3${Number(value).toLocaleString()}`, "Potential Weekly Saving"]) as any}
        />
        <Bar dataKey="ppcCost" name="PPC Cost" radius={[4, 4, 0, 0]}>
          {sorted.map((_, i) => (
            <Cell key={i} fill={i < 3 ? "#dc2626" : "#d97706"} opacity={0.6} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
