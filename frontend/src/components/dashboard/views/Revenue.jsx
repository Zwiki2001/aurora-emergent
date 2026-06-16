import React, { useEffect, useState, useMemo } from "react";
import Topbar from "@/components/dashboard/Topbar";
import KpiCard from "@/components/dashboard/KpiCard";
import { api, fmtMoney } from "@/components/dashboard/utils";
import { DollarSign, Wallet, AlertTriangle } from "lucide-react";
import {
  BarChart, Bar, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, LabelList, Cell,
} from "recharts";

export default function Revenue() {
  const [trend, setTrend] = useState([]);
  const [aging, setAging] = useState(null);

  useEffect(() => {
    api.get("/dashboard/revenue-trend?days=30").then((r) => setTrend(r.data));
    api.get("/dashboard/aging").then((r) => setAging(r.data));
  }, []);

  const totals = useMemo(() => {
    const billed = trend.reduce((s, d) => s + d.billed, 0);
    const collected = trend.reduce((s, d) => s + d.collected, 0);
    return { billed, collected, ratio: billed ? collected / billed : 0 };
  }, [trend]);

  const bucketColors = ["#023020", "#D4A373", "#9C7240", "#7c1d2d"];

  return (
    <>
      <Topbar title="Revenue & collections" subtitle="Real-time clarity across billed, collected and overdue." />
      <div className="px-6 lg:px-10 py-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <KpiCard testid="kpi-billed" label="Billed · 30 days" value={fmtMoney(totals.billed)} hint="Total production" icon={DollarSign} accent />
          <KpiCard testid="kpi-collected" label="Collected · 30 days" value={fmtMoney(totals.collected)} hint={`${(totals.ratio * 100).toFixed(1)}% collection rate`} icon={Wallet} />
          <KpiCard testid="kpi-overdue" label="Total overdue" value={aging ? fmtMoney(aging.overdue_total) : "—"} hint="31 days and older" icon={AlertTriangle} />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div data-testid="billed-collected-chart" className="lg:col-span-2 bg-white rounded-2xl border border-[#E5E7E2] p-6">
            <p className="text-[10px] tracking-[0.22em] uppercase font-bold text-[#023020]/55">Daily flow</p>
            <h3 className="font-display text-xl font-medium text-[#023020] mt-1">Billed vs collected · last 30 days</h3>
            <div className="h-72 mt-4">
              <ResponsiveContainer>
                <BarChart data={trend} barGap={3}>
                  <CartesianGrid stroke="#E5E7E2" strokeDasharray="2 4" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#02302080" }} tickLine={false} axisLine={false} interval={2} />
                  <YAxis tick={{ fontSize: 11, fill: "#02302080" }} tickLine={false} axisLine={false} width={50}
                         tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
                  <Tooltip cursor={{ fill: "#02302008" }}
                           contentStyle={{ background: "white", border: "1px solid #E5E7E2", borderRadius: 12, fontSize: 12 }}
                           formatter={(v) => fmtMoney(v)} />
                  <Bar dataKey="billed" fill="#023020" radius={[6, 6, 0, 0]} maxBarSize={14} />
                  <Bar dataKey="collected" fill="#D4A373" radius={[6, 6, 0, 0]} maxBarSize={14} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div data-testid="aging-card" className="bg-white rounded-2xl border border-[#E5E7E2] p-6 flex flex-col">
            <p className="text-[10px] tracking-[0.22em] uppercase font-bold text-[#023020]/55">A/R aging</p>
            <h3 className="font-display text-xl font-medium text-[#023020] mt-1">Aging buckets</h3>
            <div className="h-56 mt-3">
              {aging && (
                <ResponsiveContainer>
                  <BarChart data={aging.buckets} layout="vertical" margin={{ left: 8, right: 24 }}>
                    <XAxis type="number" hide />
                    <YAxis type="category" dataKey="bucket" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#023020" }} width={84} />
                    <Tooltip formatter={(v) => fmtMoney(v)} contentStyle={{ background: "white", border: "1px solid #E5E7E2", borderRadius: 12, fontSize: 12 }} />
                    <Bar dataKey="amount" radius={[0, 8, 8, 0]} barSize={20}>
                      {aging.buckets.map((_, i) => <Cell key={i} fill={bucketColors[i % bucketColors.length]} />)}
                      <LabelList dataKey="amount" position="right" formatter={(v) => fmtMoney(v)} style={{ fontSize: 11, fill: "#023020" }} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
            <p className="mt-auto pt-4 text-xs text-[#023020]/55">
              Most A/R is recent (0–30 days). Watch the 90+ bucket — these rarely recover.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
