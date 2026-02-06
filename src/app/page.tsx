"use client";

import { useState } from "react";
import {
  AlertTriangle,
  TrendingDown,
  TrendingUp,
  Target,
  ShoppingBag,
  ArrowDownRight,
  ArrowUpRight,
  Radio,
  Layers,
  Ban,
  PiggyBank,
  Zap,
  PoundSterling,
  ArrowRight,
  BarChart3,
  CirclePoundSterling,
  Star,
} from "lucide-react";
import KpiCard from "@/components/KpiCard";
import AlertRow from "@/components/AlertRow";
import QuadrantChart from "@/components/QuadrantChart";
import TrendChart from "@/components/TrendChart";
import SavingsBar from "@/components/SavingsBar";
import {
  adGroups,
  keywordRows,
  alerts,
  trendData,
  reallocation,
  getCampaigns,
} from "@/lib/data";

type Tab =
  | "summary"
  | "alerts"
  | "adgroups"
  | "cannibalisation"
  | "gaps"
  | "quadrant"
  | "keywords"
  | "trends";

export default function Dashboard() {
  const [tab, setTab] = useState<Tab>("summary");
  const [selectedKw, setSelectedKw] = useState("Siemens PLCs");
  const [campaignFilter, setCampaignFilter] = useState("All");
  const [showNegatives, setShowNegatives] = useState(true);

  const campaigns = getCampaigns();
  const isAll = campaignFilter === "All";
  const byCampaign = <T extends { campaignName: string }>(arr: T[]) =>
    isAll ? arr : arr.filter((x) => x.campaignName === campaignFilter);

  const filteredAgs = byCampaign(adGroups);
  const cannibalised = filteredAgs.filter((ag) => ag.status === "cannibalised");
  const gaps = filteredAgs.filter((ag) => ag.status === "gap");
  const seoDrops = filteredAgs.filter((ag) => ag.status === "seo_drop");

  const totalWaste = filteredAgs.reduce((s, ag) => s + ag.estimatedWaste, 0);
  const filteredReallocation = byCampaign(reallocation);
  const totalSavings = filteredReallocation.filter((r) => r.direction === "save").reduce((s, r) => s + r.amount, 0);
  const totalInvestment = filteredReallocation.filter((r) => r.direction === "invest").reduce((s, r) => s + r.amount, 0);
  const netSaving = totalSavings - totalInvestment;

  const totalPpcCost = filteredAgs
    .filter((ag) => ag.ppcActive)
    .reduce((s, ag) => s + ag.ppcCost, 0);
  const totalSeoClicks = filteredAgs.reduce((s, ag) => s + ag.seoClicks, 0);
  const totalPpcClicks = filteredAgs.reduce((s, ag) => s + ag.ppcClicks, 0);
  const wastedCost = cannibalised.reduce((s, ag) => s + ag.ppcCost, 0);

  const filteredKeywords = byCampaign(keywordRows).filter((k) => showNegatives || !k.isNegative);

  const filteredAlerts = byCampaign(alerts);
  const sortedAlerts = [...filteredAlerts].sort((a, b) => b.priorityScore - a.priorityScore);
  const top5Alerts = sortedAlerts.slice(0, 5);

  const savingsItems = filteredReallocation.filter((r) => r.direction === "save");
  const investItems = filteredReallocation.filter((r) => r.direction === "invest");

  const statusBorderColor: Record<string, string> = {
    cannibalised: "#16a34a",
    gap: "#d97706",
    seo_drop: "#dc2626",
    balanced: "transparent",
  };

  const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: "summary", label: "Summary", icon: BarChart3 },
    { id: "alerts", label: "Alerts & Actions", icon: AlertTriangle },
    { id: "adgroups", label: "Ad Groups", icon: Layers },
    { id: "cannibalisation", label: "Cannibalisation", icon: TrendingDown },
    { id: "gaps", label: "Coverage Gaps", icon: Radio },
    { id: "quadrant", label: "Ad Group Map", icon: Target },
    { id: "keywords", label: "Keywords & Negatives", icon: Ban },
    { id: "trends", label: "Trends", icon: TrendingUp },
  ];

  return (
    <div className="min-h-screen bg-white text-[#0f172a]">
      {/* Header */}
      <header className="border-b border-[#e2e8f0] px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">
              <ShoppingBag className="mr-1.5 inline-block h-5 w-5 text-[#2563eb]" />
              PPC / SEO Alignment Dashboard
            </h1>
            <p className="mt-0.5 text-sm text-[#64748b]">
              Shopping campaigns — Ad Group level analysis. Drop spend where SEO
              performs, increase where it drops.
            </p>
          </div>
          <div className="flex items-center gap-3 text-sm text-[#64748b]">
            <span className="rounded-full bg-[#2563eb]/10 px-3 py-1 text-xs font-medium text-[#2563eb]">
              Mockup
            </span>
            <span>LDTS: 3 Feb 2026 06:00</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-6 py-6">
        {/* Campaign filter */}
        <div className="mb-4 flex items-center gap-2">
          <span className="text-xs font-medium uppercase text-[#64748b]">
            Campaign:
          </span>
          {["All", ...campaigns].map((c) => (
            <button
              key={c}
              onClick={() => setCampaignFilter(c)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                campaignFilter === c
                  ? "bg-[#2563eb] text-white"
                  : "bg-[#f1f5f9] text-[#64748b] hover:text-[#0f172a]"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* KPI row */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          <KpiCard
            label="Total PPC Cost /wk"
            value={`\u00a3${totalPpcCost.toLocaleString()}`}
          />
          <KpiCard
            label="PPC Clicks /wk"
            value={totalPpcClicks.toLocaleString()}
          />
          <KpiCard
            label="SEO Clicks /wk"
            value={totalSeoClicks.toLocaleString()}
          />
          <KpiCard
            label="Cannibalised"
            value={String(cannibalised.length)}
            subValue={`-\u00a3${wastedCost.toLocaleString()} potential save`}
            subColor="#16a34a"
          />
          <KpiCard
            label="Coverage Gaps"
            value={String(gaps.length)}
            subValue="No PPC + weak SEO"
            subColor="#d97706"
          />
          <KpiCard
            label="Active Alerts"
            value={String(filteredAlerts.length)}
            subValue="Action needed"
            subColor="#dc2626"
          />
        </div>

        {/* Tabs */}
        <div className="mt-6 flex gap-1 overflow-x-auto border-b border-[#e2e8f0]">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-1.5 whitespace-nowrap px-4 py-2.5 text-sm font-medium transition-colors ${
                  tab === t.id
                    ? "border-b-2 border-[#2563eb] text-[#0f172a]"
                    : "text-[#64748b] hover:text-[#334155]"
                }`}
              >
                <Icon size={14} />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Tab content */}
        <div className="mt-6">
          {/* ── SUMMARY (Executive / Money Slide) ──────────── */}
          {tab === "summary" && (
            <div>
              {/* Hero waste number */}
              <div className="mb-6 rounded-xl border border-[#dc2626]/20 bg-[#fef2f2] px-8 py-8 text-center">
                <div className="mb-2 flex items-center justify-center gap-2">
                  <CirclePoundSterling size={28} className="text-[#dc2626]" />
                  <span className="text-sm font-semibold uppercase tracking-wider text-[#dc2626]">
                    Estimated Wasted Spend
                  </span>
                </div>
                <p className="text-5xl font-extrabold text-[#dc2626]">
                  {"\u00a3"}{totalWaste.toLocaleString()}/wk
                </p>
                <p className="mt-2 text-sm text-[#64748b]">
                  Across {filteredAgs.filter((ag) => ag.estimatedWaste > 0).length} ad
                  groups where PPC clicks are non-incremental to SEO
                </p>
              </div>

              {/* Three large action cards */}
              <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                {/* Save */}
                <div className="rounded-xl border border-[#16a34a]/20 bg-[#f0fdf4] p-6 text-center">
                  <div className="mb-2 flex items-center justify-center gap-2">
                    <PiggyBank size={22} className="text-[#16a34a]" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#16a34a]">
                      Reduce / Pause
                    </span>
                  </div>
                  <p className="text-4xl font-extrabold text-[#16a34a]">
                    {"\u00a3"}{totalSavings.toLocaleString()}
                  </p>
                  <p className="mt-1 text-sm text-[#64748b]">
                    /wk from {savingsItems.length} ad groups
                  </p>
                </div>

                {/* Invest */}
                <div className="rounded-xl border border-[#2563eb]/20 bg-[#eff6ff] p-6 text-center">
                  <div className="mb-2 flex items-center justify-center gap-2">
                    <Zap size={22} className="text-[#2563eb]" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#2563eb]">
                      Increase / Activate
                    </span>
                  </div>
                  <p className="text-4xl font-extrabold text-[#2563eb]">
                    {"\u00a3"}{totalInvestment.toLocaleString()}
                  </p>
                  <p className="mt-1 text-sm text-[#64748b]">
                    /wk into {investItems.length} ad groups
                  </p>
                </div>

                {/* Net saving */}
                <div className="rounded-xl border border-[#16a34a]/20 bg-[#f0fdf4] p-6 text-center">
                  <div className="mb-2 flex items-center justify-center gap-2">
                    <PoundSterling size={22} className="text-[#16a34a]" />
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#16a34a]">
                      Net Saving
                    </span>
                  </div>
                  <p className="text-4xl font-extrabold text-[#16a34a]">
                    {"\u00a3"}{netSaving.toLocaleString()}
                  </p>
                  <p className="mt-1 text-sm text-[#64748b]">
                    /wk after reinvestment
                  </p>
                </div>
              </div>

              {/* Budget reallocation table */}
              <div className="mb-6">
                <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-[#0f172a]">
                  <ArrowRight size={18} className="text-[#2563eb]" />
                  Budget Reallocation Plan
                </h2>
                <div className="overflow-x-auto rounded-lg border border-[#e2e8f0]">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-[#e2e8f0] bg-[#f8fafc] text-left text-xs uppercase text-[#64748b]">
                        <th className="px-4 py-3">Direction</th>
                        <th className="px-4 py-3">Ad Group</th>
                        <th className="px-4 py-3">Campaign</th>
                        <th className="px-4 py-3 text-right">Amount /wk</th>
                        <th className="px-4 py-3">Reason</th>
                      </tr>
                    </thead>
                    <tbody>
                      {savingsItems.map((item) => (
                        <tr
                          key={`save-${item.adGroupName}`}
                          className="border-b border-[#e2e8f0]"
                          style={{ backgroundColor: "#f0fdf4" }}
                        >
                          <td className="px-4 py-2.5">
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#16a34a]/10 px-2.5 py-0.5 text-xs font-bold text-[#16a34a]">
                              <ArrowDownRight size={12} />
                              SAVE
                            </span>
                          </td>
                          <td className="px-4 py-2.5 font-medium text-[#0f172a]">
                            {item.adGroupName}
                          </td>
                          <td className="px-4 py-2.5 text-xs text-[#64748b]">
                            {item.campaignName}
                          </td>
                          <td className="px-4 py-2.5 text-right font-bold text-[#16a34a]">
                            {"\u00a3"}{item.amount.toLocaleString()}
                          </td>
                          <td className="px-4 py-2.5 text-xs text-[#64748b]">
                            {item.reason}
                          </td>
                        </tr>
                      ))}
                      {investItems.map((item) => (
                        <tr
                          key={`invest-${item.adGroupName}`}
                          className="border-b border-[#e2e8f0]"
                          style={{ backgroundColor: "#eff6ff" }}
                        >
                          <td className="px-4 py-2.5">
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#2563eb]/10 px-2.5 py-0.5 text-xs font-bold text-[#2563eb]">
                              <ArrowUpRight size={12} />
                              INVEST
                            </span>
                          </td>
                          <td className="px-4 py-2.5 font-medium text-[#0f172a]">
                            {item.adGroupName}
                          </td>
                          <td className="px-4 py-2.5 text-xs text-[#64748b]">
                            {item.campaignName}
                          </td>
                          <td className="px-4 py-2.5 text-right font-bold text-[#2563eb]">
                            {"\u00a3"}{item.amount.toLocaleString()}
                          </td>
                          <td className="px-4 py-2.5 text-xs text-[#64748b]">
                            {item.reason}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="bg-[#f8fafc]">
                        <td className="px-4 py-3 text-xs font-bold uppercase text-[#64748b]" colSpan={3}>
                          Totals
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className="text-sm font-bold text-[#16a34a]">
                            Net {"\u00a3"}{netSaving.toLocaleString()}/wk
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-[#64748b]">
                          Save {"\u00a3"}{totalSavings.toLocaleString()} - Invest{" "}
                          {"\u00a3"}{totalInvestment.toLocaleString()}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>

              {/* Top 5 priority actions */}
              <div>
                <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-[#0f172a]">
                  <Star size={18} className="text-[#d97706]" />
                  Top 5 Priority Actions
                </h2>
                <div className="flex flex-col gap-3">
                  {top5Alerts.map((a, i) => (
                    <div
                      key={`top-${i}`}
                      className="flex items-center gap-4 rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-4"
                    >
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#2563eb]/10 text-sm font-bold text-[#2563eb]">
                        {i + 1}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#0f172a]">
                            {a.adGroupName}
                          </span>
                          <span className="text-xs text-[#64748b]">
                            {a.campaignName}
                          </span>
                          <span
                            className="rounded px-1.5 py-0.5 text-[10px] font-bold uppercase"
                            style={{
                              color:
                                a.severity === "high"
                                  ? "#dc2626"
                                  : a.severity === "medium"
                                  ? "#d97706"
                                  : "#16a34a",
                              backgroundColor:
                                a.severity === "high"
                                  ? "#fef2f2"
                                  : a.severity === "medium"
                                  ? "#fffbeb"
                                  : "#f0fdf4",
                            }}
                          >
                            {a.severity}
                          </span>
                        </div>
                        <p className="mt-0.5 text-sm text-[#64748b]">
                          {a.message}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-lg font-bold text-[#0f172a]">
                          {"\u00a3"}{a.estimatedImpact.toLocaleString()}/wk
                        </p>
                        <p className="text-xs text-[#64748b]">
                          Priority: {a.priorityScore}/100
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── ALERTS ─────────────────────────────────────── */}
          {tab === "alerts" && (
            <div>
              <div className="mb-4 grid grid-cols-3 gap-3">
                <div className="rounded-lg border border-[#dc2626]/20 bg-[#fef2f2] p-3 text-center">
                  <p className="text-2xl font-bold text-[#dc2626]">
                    {filteredAlerts.filter((a) => a.type === "SEO_DROP").length}
                  </p>
                  <p className="text-xs text-[#64748b]">
                    SEO Drops — Increase PPC
                  </p>
                </div>
                <div className="rounded-lg border border-[#16a34a]/20 bg-[#f0fdf4] p-3 text-center">
                  <p className="text-2xl font-bold text-[#16a34a]">
                    {filteredAlerts.filter((a) => a.type === "CANNIBALISATION").length}
                  </p>
                  <p className="text-xs text-[#64748b]">
                    Cannibalisation — Decrease PPC
                  </p>
                </div>
                <div className="rounded-lg border border-[#2563eb]/20 bg-[#eff6ff] p-3 text-center">
                  <p className="text-2xl font-bold text-[#2563eb]">
                    {filteredAlerts.filter((a) => a.type === "COVERAGE_GAP").length}
                  </p>
                  <p className="text-xs text-[#64748b]">
                    Coverage Gaps — Activate PPC
                  </p>
                </div>
              </div>
              <p className="mb-3 text-sm text-[#64748b]">
                These alerts fire automatically when SEO rankings shift. In
                production they route to Slack / email and can auto-adjust bids
                via Google Ads Scripts. Sorted by priority score.
              </p>
              <div className="flex flex-col gap-2">
                {sortedAlerts.map((a, i) => (
                  <div key={i} className="relative">
                    <AlertRow alert={a} />
                    {/* Priority score indicator bar */}
                    <div className="absolute bottom-0 left-0 right-0 flex items-center gap-2 px-4 pb-2">
                      <span className="text-[10px] font-medium text-[#64748b]">
                        Priority
                      </span>
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#e2e8f0]">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${a.priorityScore}%`,
                            backgroundColor:
                              a.priorityScore >= 80
                                ? "#dc2626"
                                : a.priorityScore >= 60
                                ? "#d97706"
                                : "#16a34a",
                          }}
                        />
                      </div>
                      <span className="text-[10px] font-bold text-[#0f172a]">
                        {a.priorityScore}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── AD GROUPS (primary view) ───────────────────── */}
          {tab === "adgroups" && (
            <div>
              <p className="mb-1 text-lg font-semibold">
                Ad Group Performance — Shopping Campaigns
              </p>
              <p className="mb-2 text-sm text-[#64748b]">
                PPC and SEO metrics side by side at ad group level. Cost and
                LDTS from SA360 feed. Rows colour-coded by status.
              </p>
              <div className="mb-4 flex gap-4 text-xs">
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-3 w-0.5 rounded bg-[#16a34a]" />
                  Cannibalised
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-3 w-0.5 rounded bg-[#d97706]" />
                  Gap
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-3 w-0.5 rounded bg-[#dc2626]" />
                  SEO Drop
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-3 w-0.5 rounded bg-[#e2e8f0]" />
                  Balanced
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#e2e8f0] text-left text-xs uppercase text-[#64748b]">
                      <th className="px-2 py-2">Campaign</th>
                      <th className="px-2 py-2">Ad Group</th>
                      <th className="px-2 py-2 text-right">SEO Rank</th>
                      <th className="px-2 py-2 text-right">SEO Clicks</th>
                      <th className="px-2 py-2 text-right">SEO CTR</th>
                      <th className="px-2 py-2 text-center">PPC</th>
                      <th className="px-2 py-2 text-right">PPC Cost</th>
                      <th className="px-2 py-2 text-right">PPC Clicks</th>
                      <th className="px-2 py-2 text-right">Conv</th>
                      <th className="px-2 py-2 text-right">Conv Value</th>
                      <th className="px-2 py-2 text-right">Incr.</th>
                      <th className="px-2 py-2 text-right">Est. Waste</th>
                      <th className="px-2 py-2 text-right">Volume</th>
                      <th className="px-2 py-2 text-right text-[10px]">LDTS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAgs
                      .sort((a, b) => b.ppcCost - a.ppcCost)
                      .map((ag) => {
                        const delta = ag.seoRank - ag.seoRankPrev;
                        return (
                          <tr
                            key={ag.adGroupName}
                            className="border-b border-[#e2e8f0] hover:bg-[#f8fafc]"
                            style={{
                              borderLeft: `3px solid ${statusBorderColor[ag.status]}`,
                            }}
                          >
                            <td className="px-2 py-2 text-xs text-[#64748b]">
                              {ag.campaignName}
                            </td>
                            <td className="px-2 py-2 font-medium">
                              {ag.adGroupName}
                            </td>
                            <td className="px-2 py-2 text-right">
                              <span className="inline-flex items-center gap-1">
                                <span
                                  className={`rounded px-1.5 py-0.5 text-xs ${
                                    ag.seoRank <= 5
                                      ? "bg-[#f0fdf4] text-[#16a34a]"
                                      : ag.seoRank <= 10
                                      ? "bg-[#eff6ff] text-[#2563eb]"
                                      : ag.seoRank <= 20
                                      ? "bg-[#fffbeb] text-[#d97706]"
                                      : "bg-[#fef2f2] text-[#dc2626]"
                                  }`}
                                >
                                  #{ag.seoRank}
                                </span>
                                {delta > 0 ? (
                                  <ArrowDownRight
                                    size={10}
                                    className="text-[#dc2626]"
                                  />
                                ) : delta < 0 ? (
                                  <ArrowUpRight
                                    size={10}
                                    className="text-[#16a34a]"
                                  />
                                ) : null}
                              </span>
                            </td>
                            <td className="px-2 py-2 text-right">
                              {ag.seoClicks.toLocaleString()}
                            </td>
                            <td className="px-2 py-2 text-right">
                              {(ag.seoCtr * 100).toFixed(1)}%
                            </td>
                            <td className="px-2 py-2 text-center">
                              {ag.ppcActive ? (
                                <span className="text-[#16a34a]">Active</span>
                              ) : (
                                <span className="text-[#94a3b8]">Off</span>
                              )}
                            </td>
                            <td className="px-2 py-2 text-right font-medium">
                              {ag.ppcCost > 0
                                ? `\u00a3${ag.ppcCost.toLocaleString()}`
                                : "\u2014"}
                            </td>
                            <td className="px-2 py-2 text-right">
                              {ag.ppcClicks > 0
                                ? ag.ppcClicks.toLocaleString()
                                : "\u2014"}
                            </td>
                            <td className="px-2 py-2 text-right">
                              {ag.ppcConversions || "\u2014"}
                            </td>
                            <td className="px-2 py-2 text-right">
                              {ag.ppcConvValue > 0
                                ? `\u00a3${ag.ppcConvValue.toLocaleString()}`
                                : "\u2014"}
                            </td>
                            <td className="px-2 py-2 text-right">
                              {ag.ppcActive ? (
                                <span
                                  className={`rounded px-1.5 py-0.5 text-xs font-medium ${
                                    ag.incrementalityPct <= 0.2
                                      ? "bg-[#fef2f2] text-[#dc2626]"
                                      : ag.incrementalityPct <= 0.5
                                      ? "bg-[#fffbeb] text-[#d97706]"
                                      : "bg-[#f0fdf4] text-[#16a34a]"
                                  }`}
                                >
                                  {Math.round(ag.incrementalityPct * 100)}% incr.
                                </span>
                              ) : (
                                <span className="text-[#94a3b8]">{"\u2014"}</span>
                              )}
                            </td>
                            <td className="px-2 py-2 text-right">
                              {ag.estimatedWaste > 0 ? (
                                <span className="font-medium text-[#dc2626]">
                                  {"\u00a3"}{ag.estimatedWaste.toLocaleString()}
                                </span>
                              ) : (
                                <span className="text-[#94a3b8]">{"\u2014"}</span>
                              )}
                            </td>
                            <td className="px-2 py-2 text-right text-[#64748b]">
                              {ag.searchVolume.toLocaleString()}
                            </td>
                            <td className="px-2 py-2 text-right text-[10px] text-[#94a3b8]">
                              {new Date(ag.ldts).toLocaleDateString("en-GB", {
                                day: "2-digit",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── CANNIBALISATION ────────────────────────────── */}
          {tab === "cannibalisation" && (
            <div>
              <p className="mb-1 text-lg font-semibold">Drop PPC Spend Here</p>
              <p className="mb-4 text-sm text-[#64748b]">
                Ad groups ranking #5 or better in organic results where Shopping
                ads are still active. Candidates for bid reduction or pausing.
              </p>
              <SavingsBar data={cannibalised} />
              <div className="mt-4 rounded-lg border border-[#16a34a]/20 bg-[#f0fdf4] p-4 text-center">
                <p className="text-sm text-[#64748b]">
                  Total potential weekly saving
                </p>
                <p className="text-3xl font-bold text-[#16a34a]">
                  {"\u00a3"}{wastedCost.toLocaleString()}
                </p>
                <p className="text-sm text-[#64748b]">
                  across {cannibalised.length} ad groups
                </p>
              </div>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#e2e8f0] text-left text-xs uppercase text-[#64748b]">
                      <th className="px-3 py-2">Campaign</th>
                      <th className="px-3 py-2">Ad Group</th>
                      <th className="px-3 py-2 text-right">SEO Rank</th>
                      <th className="px-3 py-2 text-right">SEO Clicks</th>
                      <th className="px-3 py-2 text-right">PPC Clicks</th>
                      <th className="px-3 py-2 text-right">PPC Cost /wk</th>
                      <th className="px-3 py-2 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cannibalised
                      .sort((a, b) => b.ppcCost - a.ppcCost)
                      .map((ag) => (
                        <tr
                          key={ag.adGroupName}
                          className="border-b border-[#e2e8f0] hover:bg-[#f8fafc]"
                        >
                          <td className="px-3 py-2 text-xs text-[#64748b]">
                            {ag.campaignName}
                          </td>
                          <td className="px-3 py-2 font-medium">
                            {ag.adGroupName}
                          </td>
                          <td className="px-3 py-2 text-right">
                            <span className="rounded bg-[#f0fdf4] px-1.5 py-0.5 text-[#16a34a]">
                              #{ag.seoRank}
                            </span>
                          </td>
                          <td className="px-3 py-2 text-right">
                            {ag.seoClicks.toLocaleString()}
                          </td>
                          <td className="px-3 py-2 text-right">
                            {ag.ppcClicks.toLocaleString()}
                          </td>
                          <td className="px-3 py-2 text-right font-medium text-[#dc2626]">
                            {"\u00a3"}{ag.ppcCost.toLocaleString()}
                          </td>
                          <td className="px-3 py-2 text-right">
                            <span className="flex items-center justify-end gap-1 text-xs text-[#16a34a]">
                              <ArrowDownRight size={12} /> Reduce bid
                            </span>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── COVERAGE GAPS ──────────────────────────────── */}
          {tab === "gaps" && (
            <div>
              <p className="mb-1 text-lg font-semibold">
                Increase / Activate PPC Here
              </p>
              <p className="mb-4 text-sm text-[#64748b]">
                Ad groups where SEO rank is weak (&gt;20) and Shopping ads are
                inactive or underfunded. Sorted by search volume.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#e2e8f0] text-left text-xs uppercase text-[#64748b]">
                      <th className="px-3 py-2">Campaign</th>
                      <th className="px-3 py-2">Ad Group</th>
                      <th className="px-3 py-2 text-right">Volume /mo</th>
                      <th className="px-3 py-2 text-right">SEO Rank</th>
                      <th className="px-3 py-2 text-right">Rank Change</th>
                      <th className="px-3 py-2 text-center">PPC Active</th>
                      <th className="px-3 py-2 text-right">PPC Cost /wk</th>
                      <th className="px-3 py-2 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAgs
                      .filter((ag) => ag.seoRank > 20)
                      .sort((a, b) => b.searchVolume - a.searchVolume)
                      .map((ag) => {
                        const delta = ag.seoRank - ag.seoRankPrev;
                        return (
                          <tr
                            key={ag.adGroupName}
                            className="border-b border-[#e2e8f0] hover:bg-[#f8fafc]"
                          >
                            <td className="px-3 py-2 text-xs text-[#64748b]">
                              {ag.campaignName}
                            </td>
                            <td className="px-3 py-2 font-medium">
                              {ag.adGroupName}
                            </td>
                            <td className="px-3 py-2 text-right">
                              {ag.searchVolume.toLocaleString()}
                            </td>
                            <td className="px-3 py-2 text-right">
                              <span className="rounded bg-[#fef2f2] px-1.5 py-0.5 text-[#dc2626]">
                                #{ag.seoRank}
                              </span>
                            </td>
                            <td className="px-3 py-2 text-right">
                              {delta > 0 ? (
                                <span className="flex items-center justify-end gap-0.5 text-[#dc2626]">
                                  <ArrowDownRight size={12} />+{delta}
                                </span>
                              ) : delta < 0 ? (
                                <span className="flex items-center justify-end gap-0.5 text-[#16a34a]">
                                  <ArrowUpRight size={12} />
                                  {delta}
                                </span>
                              ) : (
                                <span className="text-[#94a3b8]">{"\u2014"}</span>
                              )}
                            </td>
                            <td className="px-3 py-2 text-center">
                              {ag.ppcActive ? (
                                <span className="text-[#16a34a]">Yes</span>
                              ) : (
                                <span className="text-[#dc2626]">No</span>
                              )}
                            </td>
                            <td className="px-3 py-2 text-right">
                              {ag.ppcCost > 0
                                ? `\u00a3${ag.ppcCost.toLocaleString()}`
                                : "\u2014"}
                            </td>
                            <td className="px-3 py-2 text-right">
                              {!ag.ppcActive ? (
                                <span className="text-xs font-medium text-[#2563eb]">
                                  Activate PPC
                                </span>
                              ) : (
                                <span className="text-xs font-medium text-[#d97706]">
                                  Increase bid
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── QUADRANT MAP ───────────────────────────────── */}
          {tab === "quadrant" && (
            <div>
              <p className="mb-1 text-lg font-semibold">
                Ad Group Quadrant Map
              </p>
              <p className="mb-2 text-sm text-[#64748b]">
                Each dot = one ad group. X = SEO rank (right is better), Y = PPC
                cost, size = search volume.
              </p>
              <div className="mb-3 flex gap-4 text-xs">
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-3 w-3 rounded-full bg-[#dc2626]" />
                  Cannibalised (good rank + high spend)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-3 w-3 rounded-full bg-[#d97706]" />
                  Gap (bad rank + no spend)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-3 w-3 rounded-full bg-[#16a34a]" />
                  Balanced
                </span>
              </div>
              <QuadrantChart data={filteredAgs} />
            </div>
          )}

          {/* ── KEYWORDS & NEGATIVES ───────────────────────── */}
          {tab === "keywords" && (
            <div>
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-lg font-semibold">
                    Keywords & Negatives — SA360 Feed
                  </p>
                  <p className="text-sm text-[#64748b]">
                    Keyword-level data from CTS_SA360_KEYWORD. Includes cost,
                    match type, and LDTS.
                  </p>
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={showNegatives}
                    onChange={(e) => setShowNegatives(e.target.checked)}
                    className="rounded border-[#cbd5e1]"
                  />
                  Show negatives
                </label>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#e2e8f0] text-left text-xs uppercase text-[#64748b]">
                      <th className="px-2 py-2">Date</th>
                      <th className="px-2 py-2">Account</th>
                      <th className="px-2 py-2">Campaign</th>
                      <th className="px-2 py-2">Ad Group</th>
                      <th className="px-2 py-2">Keyword</th>
                      <th className="px-2 py-2">Match Type</th>
                      <th className="px-2 py-2 text-right">Clicks</th>
                      <th className="px-2 py-2 text-right">Cost</th>
                      <th className="px-2 py-2 text-right text-[10px]">LDTS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredKeywords.map((k, i) => (
                      <tr
                        key={i}
                        className={`border-b border-[#e2e8f0] hover:bg-[#f8fafc] ${
                          k.isNegative ? "bg-[#fef2f2]/50" : ""
                        }`}
                      >
                        <td className="px-2 py-2 text-xs text-[#64748b]">
                          {k.date}
                        </td>
                        <td className="px-2 py-2 text-xs text-[#64748b]">
                          {k.accountName}
                        </td>
                        <td className="px-2 py-2 text-xs">{k.campaignName}</td>
                        <td className="px-2 py-2 text-xs">{k.adGroupName}</td>
                        <td className="px-2 py-2 font-medium">
                          {k.isNegative && (
                            <Ban
                              size={12}
                              className="mr-1 inline text-[#dc2626]"
                            />
                          )}
                          {k.keyword}
                        </td>
                        <td className="px-2 py-2">
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                              k.isNegative
                                ? "bg-[#fef2f2] text-[#dc2626]"
                                : "bg-[#f1f5f9] text-[#475569]"
                            }`}
                          >
                            {k.matchType}
                          </span>
                        </td>
                        <td className="px-2 py-2 text-right">
                          {k.clicks > 0 ? k.clicks.toLocaleString() : "\u2014"}
                        </td>
                        <td className="px-2 py-2 text-right">
                          {k.cost > 0
                            ? `\u00a3${k.cost.toLocaleString()}`
                            : "\u2014"}
                        </td>
                        <td className="px-2 py-2 text-right text-[10px] text-[#94a3b8]">
                          {new Date(k.ldts).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── TRENDS ─────────────────────────────────────── */}
          {tab === "trends" && (
            <div>
              <p className="mb-1 text-lg font-semibold">
                Weekly Trend — Ad Group Deep-Dive
              </p>
              <p className="mb-4 text-sm text-[#64748b]">
                See how SEO rank and PPC cost move together over 12 weeks. When
                rank drops, PPC should compensate — and vice versa.
              </p>
              <div className="mb-4 flex gap-2">
                {Object.keys(trendData).map((ag) => (
                  <button
                    key={ag}
                    onClick={() => setSelectedKw(ag)}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                      selectedKw === ag
                        ? "bg-[#2563eb] text-white"
                        : "bg-[#f1f5f9] text-[#64748b] hover:text-[#0f172a]"
                    }`}
                  >
                    {ag}
                  </button>
                ))}
              </div>
              {trendData[selectedKw] ? (
                <TrendChart data={trendData[selectedKw]} />
              ) : (
                <p className="text-sm text-[#64748b]">
                  Trend data not available for this ad group in the demo.
                </p>
              )}
              {trendData[selectedKw] && (
                <div className="mt-4 grid grid-cols-4 gap-3">
                  <KpiCard
                    label="Current SEO Rank"
                    value={`#${trendData[selectedKw].at(-1)!.seoRank}`}
                  />
                  <KpiCard
                    label="Rank Change (WoW)"
                    value={String(
                      trendData[selectedKw].at(-1)!.seoRank -
                        trendData[selectedKw].at(-2)!.seoRank
                    )}
                    subColor={
                      trendData[selectedKw].at(-1)!.seoRank <=
                      trendData[selectedKw].at(-2)!.seoRank
                        ? "#16a34a"
                        : "#dc2626"
                    }
                  />
                  <KpiCard
                    label="Latest PPC Cost"
                    value={`\u00a3${trendData[selectedKw].at(-1)!.ppcCost}`}
                  />
                  <KpiCard
                    label="Latest SEO Clicks"
                    value={trendData[selectedKw]
                      .at(-1)!
                      .seoClicks.toLocaleString()}
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-10 border-t border-[#e2e8f0] pt-4 text-xs text-[#64748b]">
          <p className="font-medium text-[#475569]">
            Production implementation:
          </p>
          <ol className="mt-1 list-inside list-decimal space-y-0.5">
            <li>
              Connect SA360 / Google Ads API (ad group stats, cost, keywords) +
              GSC / Ahrefs API (organic ranks, clicks)
            </li>
            <li>
              Wire alerts to Slack / email via webhooks with configurable
              thresholds per campaign
            </li>
            <li>
              Use Google Ads Scripts or API mutate calls to auto-adjust bids
              based on alert rules
            </li>
            <li>
              Schedule backend refresh aligned with SA360 LDTS cadence
            </li>
          </ol>
        </div>
      </main>
    </div>
  );
}
