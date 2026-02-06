"use client";

type KpiCardProps = {
  label: string;
  value: string;
  subValue?: string;
  subColor?: string;
};

export default function KpiCard({ label, value, subValue, subColor = "#64748b" }: KpiCardProps) {
  return (
    <div className="rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-4">
      <p className="text-xs uppercase tracking-wider text-[#64748b]">{label}</p>
      <p className="mt-1 text-2xl font-bold text-[#0f172a]">{value}</p>
      {subValue && (
        <p className="mt-0.5 text-xs font-medium" style={{ color: subColor }}>
          {subValue}
        </p>
      )}
    </div>
  );
}
