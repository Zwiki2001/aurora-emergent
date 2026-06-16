import React from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

export default function KpiCard({ label, value, change, hint, icon: Icon, accent = false, testid }) {
  const positive = (change ?? 0) >= 0;
  return (
    <div
      data-testid={testid}
      className={`relative rounded-2xl p-5 border transition-all hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(2,48,32,0.08)] ${
        accent
          ? "bg-[#023020] border-[#023020] text-white"
          : "bg-white border-[#E5E7E2] text-[#023020]"
      }`}
    >
      <div className="flex items-start justify-between">
        <p className={`text-[10px] tracking-[0.22em] uppercase font-bold ${accent ? "text-[#D4A373]" : "text-[#023020]/55"}`}>
          {label}
        </p>
        {Icon && (
          <span className={`w-8 h-8 rounded-lg grid place-items-center ${
            accent ? "bg-white/10" : "bg-[#FBFBF9] border border-[#E5E7E2]"
          }`}>
            <Icon className={`w-4 h-4 ${accent ? "text-[#D4A373]" : "text-[#023020]/70"}`} strokeWidth={1.75} />
          </span>
        )}
      </div>
      <div className={`font-display mt-4 text-3xl lg:text-[2rem] font-medium tabular-nums tracking-tight ${accent ? "text-white" : "text-[#023020]"}`}>
        {value}
      </div>
      <div className="mt-2 flex items-center gap-3 text-xs">
        {change !== undefined && change !== null && (
          <span className={`inline-flex items-center gap-1 font-medium ${
            positive ? (accent ? "text-[#D4A373]" : "text-emerald-700") : "text-rose-500"
          }`}>
            {positive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {positive ? "+" : ""}{change.toFixed(1)}%
          </span>
        )}
        {hint && <span className={accent ? "text-white/55" : "text-[#023020]/55"}>{hint}</span>}
      </div>
    </div>
  );
}
