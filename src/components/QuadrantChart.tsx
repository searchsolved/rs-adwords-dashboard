"use client";

import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  ReferenceArea,
  Cell,
  Label,
} from "recharts";
import type { AdGroup } from "@/lib/data";

function classify(ag: AdGroup): "cannibalised" | "gap" | "balanced" {
  if (ag.seoRank <= 5 && ag.ppcActive) return "cannibalised";
  if (ag.seoRank > 20 && !ag.ppcActive) return "gap";
  return "balanced";
}

const colors = {
  cannibalised: "#dc2626",
  gap: "#d97706",
  balanced: "#16a34a",
};

type Datum = AdGroup & { category: string; z: number };

export default function QuadrantChart({ data }: { data: AdGroup[] }) {
  const points: Datum[] = data.map((ag) => ({
    ...ag,
    category: classify(ag),
    z: Math.sqrt(ag.searchVolume) * 2,
  }));

  return (
    <ResponsiveContainer width="100%" height={420}>
      <ScatterChart margin={{ top: 20, right: 30, bottom: 20, left: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />

        <ReferenceArea x1={1} x2={5} fill="#dc2626" fillOpacity={0.04} />
        <ReferenceArea x1={20} x2={60} y1={0} y2={100} fill="#d97706" fillOpacity={0.04} />

        <XAxis
          type="number"
          dataKey="seoRank"
          name="SEO Rank"
          domain={[1, 55]}
          tick={{ fill: "#64748b", fontSize: 12 }}
          reversed
        >
          <Label value="SEO Rank (lower is better) →" position="bottom" offset={0} style={{ fill: "#64748b", fontSize: 12 }} />
        </XAxis>
        <YAxis
          type="number"
          dataKey="ppcCost"
          name="PPC Cost"
          tick={{ fill: "#64748b", fontSize: 12 }}
          tickFormatter={(v: number) => `\u00a3${v}`}
        >
          <Label value="Weekly PPC Cost (\u00a3)" angle={-90} position="insideLeft" style={{ fill: "#64748b", fontSize: 12 }} />
        </YAxis>

        <ReferenceLine x={5} stroke="#dc2626" strokeDasharray="4 4" strokeOpacity={0.4} />
        <ReferenceLine x={20} stroke="#d97706" strokeDasharray="4 4" strokeOpacity={0.4} />

        <Tooltip
          contentStyle={{ backgroundColor: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 8, boxShadow: "0 1px 3px rgba(0,0,0,0.1)" }}
          labelStyle={{ color: "#0f172a" }}
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          formatter={((value: any, name: any) => {
            if (name === "PPC Cost") return [`\u00a3${value}`, name];
            return [value, name];
          }) as any}
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          labelFormatter={((_: any, payload: any) => {
            return payload?.[0]?.payload?.adGroupName ?? "";
          }) as any}
        />

        <Scatter data={points} fill="#16a34a">
          {points.map((entry, i) => (
            <Cell
              key={i}
              fill={colors[entry.category as keyof typeof colors]}
              fillOpacity={0.8}
              r={Math.max(6, entry.z / 8)}
            />
          ))}
        </Scatter>
      </ScatterChart>
    </ResponsiveContainer>
  );
}
