"use client";

import { AlertTriangle, TrendingDown, TrendingUp, Radio } from "lucide-react";
import type { Alert } from "@/lib/data";

const iconMap = {
  SEO_DROP: TrendingDown,
  CANNIBALISATION: TrendingUp,
  COVERAGE_GAP: Radio,
};

const severityColor = {
  high: "#dc2626",
  medium: "#d97706",
  low: "#16a34a",
};

const actionLabel: Record<Alert["action"], { text: string; color: string }> = {
  INCREASE_BID: { text: "Increase Bid", color: "#dc2626" },
  DECREASE_BID: { text: "Decrease Bid", color: "#16a34a" },
  ACTIVATE_PPC: { text: "Activate PPC", color: "#2563eb" },
  PAUSE_PPC: { text: "Pause PPC", color: "#16a34a" },
};

export default function AlertRow({ alert }: { alert: Alert }) {
  const Icon = iconMap[alert.type] || AlertTriangle;
  const a = actionLabel[alert.action];

  return (
    <div className="flex items-start gap-4 rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-4">
      <div
        className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
        style={{ backgroundColor: `${severityColor[alert.severity]}15` }}
      >
        <Icon size={18} color={severityColor[alert.severity]} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-[#0f172a]">{alert.adGroupName}</span>
          <span className="text-xs text-[#64748b]">{alert.campaignName}</span>
          <span
            className="rounded px-1.5 py-0.5 text-[10px] font-bold uppercase"
            style={{
              color: severityColor[alert.severity],
              backgroundColor: `${severityColor[alert.severity]}12`,
            }}
          >
            {alert.severity}
          </span>
        </div>
        <p className="mt-0.5 text-sm text-[#64748b]">{alert.message}</p>
      </div>

      <div className="shrink-0 text-right">
        <span
          className="inline-block rounded-full px-3 py-1 text-xs font-bold"
          style={{ color: a.color, backgroundColor: `${a.color}12` }}
        >
          {a.text}
        </span>
        {alert.estimatedImpact > 0 && (
          <p className="mt-1 text-xs font-semibold text-[#0f172a]">
            &pound;{alert.estimatedImpact.toLocaleString()}/wk impact
          </p>
        )}
      </div>
    </div>
  );
}
