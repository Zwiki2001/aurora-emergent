import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Topbar from "@/components/dashboard/Topbar";
import KpiCard from "@/components/dashboard/KpiCard";
import { api, fmtMoney, fmtPct, StatusPill } from "@/components/dashboard/utils";
import { DollarSign, CalendarCheck, UserPlus, Activity, AlertCircle, Plus, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AreaChart, Area, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid,
} from "recharts";

const RANGES = [
  { id: "today", label: "Today" },
  { id: "week", label: "7 days" },
  { id: "month", label: "30 days" },
];

export default function Overview({ hasClinics = true, loaded = true }) {
  const nav = useNavigate();
  const [range, setRange] = useState("today");
  const [kpis, setKpis] = useState(null);
  const [trend, setTrend] = useState([]);
  const [appts, setAppts] = useState([]);

  useEffect(() => {
    if (!hasClinics) return;
    api.get(`/dashboard/kpis?range=${range}`).then((r) => setKpis(r.data));
  }, [range, hasClinics]);

  useEffect(() => {
    if (!hasClinics) return;
    api.get(`/dashboard/revenue-trend?days=14`).then((r) => setTrend(r.data));
    api.get(`/dashboard/appointments`).then((r) => setAppts(r.data));
  }, [hasClinics]);

  if (loaded && !hasClinics) {
    return (
      <>
        <Topbar title="Welcome to Aurora." subtitle="One last step before your numbers come alive." />
        <div className="px-6 lg:px-10 py-10">
          <div data-testid="overview-empty" className="bg-white rounded-3xl border border-dashed border-[#D4A373]/60 p-12 lg:p-16 text-center max-w-2xl mx-auto relative overflow-hidden">
            <div aria-hidden className="absolute -top-16 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full opacity-50 pointer-events-none"
                 style={{ background: "radial-gradient(closest-side, rgba(212,163,115,0.22), transparent 70%)" }} />
            <div className="relative">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-[#023020] text-white grid place-items-center">
                <Building2 className="w-6 h-6" strokeWidth={1.5} />
              </div>
              <h2 className="font-display mt-6 text-3xl font-medium text-[#023020]">Add your first clinic to begin.</h2>
              <p className="mt-3 text-[#023020]/65 max-w-md mx-auto leading-relaxed">
                Aurora unlocks your dashboards — revenue, appointments, no-shows and A/R — the
                moment you connect a clinic.
              </p>
              <Button
                onClick={() => nav("/dashboard/clinics")}
                data-testid="overview-add-clinic"
                className="mt-7 h-12 rounded-full bg-[#023020] hover:bg-[#023020]/90 text-white px-6 font-medium shadow-sm hover:shadow-md transition-all"
              >
                <Plus className="w-4 h-4 mr-1.5" />
                Add my first clinic
              </Button>
              <p className="mt-4 text-xs text-[#023020]/55">It takes about a minute.</p>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Topbar
        title={kpis ? kpis.today_label : "Today"}
        subtitle="Live operational view across all clinics."
        right={
          <div className="flex items-center gap-2">
            <div data-testid="range-switcher" className="inline-flex bg-white border border-[#E5E7E2] rounded-full p-1">
              {RANGES.map((r) => (
                <button
                  key={r.id}
                  data-testid={`range-${r.id}`}
                  onClick={() => setRange(r.id)}
                  className={`px-4 h-8 rounded-full text-xs font-medium transition ${
                    range === r.id
                      ? "bg-[#023020] text-white"
                      : "text-[#023020]/70 hover:text-[#023020]"
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        }
      />

      <div className="px-6 lg:px-10 py-8 space-y-8">
        {/* KPI Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4" data-testid="kpi-grid">
          <KpiCard
            testid="kpi-revenue"
            label={`${kpis?.label ?? ""} revenue`}
            value={kpis ? fmtMoney(kpis.revenue) : "—"}
            change={kpis?.revenue_change_pct}
            hint="vs prior period"
            icon={DollarSign}
            accent
          />
          <KpiCard
            testid="kpi-appointments"
            label="Appointments"
            value={kpis?.appointments_total ?? "—"}
            hint={kpis ? `${kpis.appointments_completed} done · ${kpis.appointments_remaining} left` : ""}
            icon={CalendarCheck}
          />
          <KpiCard
            testid="kpi-noshow"
            label="No-show rate"
            value={kpis ? fmtPct(kpis.no_show_rate) : "—"}
            hint={kpis ? `${kpis.no_shows} no-shows · ${kpis.cancellations} canceled` : ""}
            icon={Activity}
          />
          <KpiCard
            testid="kpi-new-patients"
            label="New patients"
            value={kpis?.new_patients ?? "—"}
            hint={kpis ? `Chair util · ${fmtPct(kpis.chair_utilization)}` : ""}
            icon={UserPlus}
          />
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Revenue trend */}
          <div data-testid="revenue-chart-card" className="lg:col-span-2 bg-white rounded-2xl border border-[#E5E7E2] p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-[10px] tracking-[0.22em] uppercase font-bold text-[#023020]/55">Revenue trend</p>
                <h3 className="font-display text-xl font-medium text-[#023020] mt-1">Billed vs collected · last 14 days</h3>
              </div>
              <div className="flex gap-3 text-xs text-[#023020]/65">
                <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[#023020]" /> Billed</span>
                <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-[#D4A373]" /> Collected</span>
              </div>
            </div>
            <div className="h-64">
              <ResponsiveContainer key={`trend-${trend.length}`} width="100%" height="100%">
                <AreaChart data={trend} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                  <defs>
                    <linearGradient id="gBilled" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#023020" stopOpacity={0.18} />
                      <stop offset="100%" stopColor="#023020" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gColl" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#D4A373" stopOpacity={0.45} />
                      <stop offset="100%" stopColor="#D4A373" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#E5E7E2" strokeDasharray="2 4" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#02302080" }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: "#02302080" }} tickLine={false} axisLine={false} width={48}
                         tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
                  <Tooltip
                    contentStyle={{ background: "white", border: "1px solid #E5E7E2", borderRadius: 12, fontSize: 12 }}
                    formatter={(v) => fmtMoney(v)}
                  />
                  <Area type="monotone" dataKey="billed" stroke="#023020" strokeWidth={2} fill="url(#gBilled)" />
                  <Area type="monotone" dataKey="collected" stroke="#D4A373" strokeWidth={2} fill="url(#gColl)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Overdue card */}
          <div data-testid="overdue-card" className="bg-white rounded-2xl border border-[#E5E7E2] p-6 flex flex-col">
            <p className="text-[10px] tracking-[0.22em] uppercase font-bold text-[#023020]/55">Overdue right now</p>
            <div className="font-display text-4xl font-medium tabular-nums text-[#023020] mt-3">
              {kpis ? fmtMoney(kpis.overdue_amount) : "—"}
            </div>
            <p className="text-sm text-[#023020]/55 mt-1">Across aged buckets · 31d+</p>

            <div className="mt-5 inline-flex items-start gap-3 p-3.5 rounded-xl bg-[#D4A373]/10 border border-[#D4A373]/30">
              <AlertCircle className="w-4 h-4 text-[#9C7240] mt-0.5" />
              <p className="text-xs text-[#9C7240] leading-relaxed">
                Recovering even 30% of overdue invoices could add{" "}
                <span className="font-semibold">{kpis ? fmtMoney(kpis.overdue_amount * 0.3) : "—"}</span> this month.
              </p>
            </div>

            <a href="/dashboard/invoices" data-testid="go-to-invoices"
               className="mt-auto pt-5 text-sm font-medium text-[#023020] underline-offset-4 hover:underline decoration-[#D4A373]">
              Go to invoices →
            </a>
          </div>
        </div>

        {/* Today's agenda */}
        <div data-testid="agenda-card" className="bg-white rounded-2xl border border-[#E5E7E2]">
          <div className="flex items-center justify-between p-6 border-b border-[#E5E7E2]">
            <div>
              <p className="text-[10px] tracking-[0.22em] uppercase font-bold text-[#023020]/55">Live agenda</p>
              <h3 className="font-display text-xl font-medium text-[#023020] mt-1">Today&apos;s appointments</h3>
            </div>
            <a href="/dashboard/appointments" className="text-sm font-medium text-[#023020] underline-offset-4 hover:underline decoration-[#D4A373]">
              View all →
            </a>
          </div>
          <ul className="divide-y divide-[#E5E7E2]">
            {appts.slice(0, 8).map((a) => {
              const name = a.patient_name || a.patient || "Patient";
              const initials = name.split(" ").map((p) => p[0]).filter(Boolean).join("").slice(0, 2).toUpperCase();
              return (
              <li key={a.id} data-testid={`appt-row-${a.id}`} className="px-6 py-4 flex items-center gap-4 hover:bg-[#FBFBF9] transition-colors">
                <div className="w-16 text-sm tabular-nums text-[#023020]/75 font-medium">
                  {new Date(a.start).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })}
                </div>
                <span className="w-9 h-9 rounded-full bg-[#D4A373]/20 grid place-items-center text-[11px] font-semibold text-[#9C7240]">
                  {initials}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-[#023020] truncate">{name}</div>
                  <div className="text-xs text-[#023020]/55 truncate">
                    {a.procedure} · {a.provider_name} · {a.clinic_name}
                  </div>
                </div>
                <div className="hidden sm:block text-sm font-medium text-[#023020] tabular-nums">{fmtMoney(a.price)}</div>
                <StatusPill status={a.status} />
              </li>
              );
            })}
            {appts.length === 0 && (
              <li className="px-6 py-10 text-center text-sm text-[#023020]/55">No appointments scheduled.</li>
            )}
          </ul>
        </div>
      </div>
    </>
  );
}
