import React, { useEffect, useState } from "react";
import Topbar from "@/components/dashboard/Topbar";
import { api, fmtMoney, fmtPct } from "@/components/dashboard/utils";
import { Trophy } from "lucide-react";

export default function Performance() {
  const [rows, setRows] = useState([]);
  useEffect(() => { api.get("/dashboard/providers").then((r) => setRows(r.data)); }, []);

  const maxProd = Math.max(1, ...rows.map((r) => r.production));

  return (
    <>
      <Topbar title="Performance by dentist" subtitle="Last 30 days · all clinics" />
      <div className="px-6 lg:px-10 py-8 space-y-8">
        {/* Top performer card */}
        {rows[0] && (
          <div data-testid="top-performer" className="rounded-2xl p-6 lg:p-8 bg-[#023020] text-white grid lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7">
              <span className="text-[10px] tracking-[0.22em] uppercase font-bold text-[#D4A373]">Top performer · 30 days</span>
              <div className="font-display text-3xl lg:text-4xl font-medium mt-2">{rows[0].name}</div>
              <p className="text-white/65 mt-1.5 text-sm">{rows[0].role} · {rows[0].patients} patients</p>
            </div>
            <div className="lg:col-span-5 grid grid-cols-3 gap-4">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-white/55">Production</p>
                <p className="font-display text-2xl tabular-nums mt-1">{fmtMoney(rows[0].production)}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-white/55">No-show</p>
                <p className="font-display text-2xl tabular-nums mt-1">{fmtPct(rows[0].no_show_rate)}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-wider text-white/55">Chair util</p>
                <p className="font-display text-2xl tabular-nums mt-1">{fmtPct(rows[0].chair_utilization)}</p>
              </div>
            </div>
          </div>
        )}

        {/* Scorecard table */}
        <div data-testid="performance-table" className="bg-white rounded-2xl border border-[#E5E7E2] overflow-hidden">
          <div className="p-6 border-b border-[#E5E7E2] flex items-center justify-between">
            <h3 className="font-display text-xl font-medium text-[#023020]">Provider scorecards</h3>
            <p className="text-xs text-[#023020]/55">Sorted by production</p>
          </div>
          <table className="w-full text-sm">
            <thead className="text-[10px] uppercase tracking-wider text-[#023020]/55 bg-[#FBFBF9]">
              <tr>
                <th className="text-left font-medium px-6 py-3">Dentist</th>
                <th className="text-left font-medium px-3 py-3">Appointments</th>
                <th className="text-left font-medium px-3 py-3 hidden md:table-cell">Patients</th>
                <th className="text-left font-medium px-3 py-3">Production</th>
                <th className="text-left font-medium px-3 py-3 hidden md:table-cell">No-show</th>
                <th className="text-left font-medium px-6 py-3">Chair util</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7E2]">
              {rows.map((r, i) => (
                <tr key={r.id} data-testid={`provider-row-${r.id}`} className="hover:bg-[#FBFBF9]">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <span className="w-9 h-9 rounded-full bg-[#D4A373]/20 grid place-items-center text-[11px] font-bold text-[#9C7240]">{r.avatar}</span>
                      <div>
                        <div className="font-medium text-[#023020] flex items-center gap-2">
                          {r.name}
                          {i === 0 && <Trophy className="w-3.5 h-3.5 text-[#D4A373]" />}
                        </div>
                        <div className="text-[11px] text-[#023020]/55">{r.role}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-4 tabular-nums text-[#023020]">{r.appointments}</td>
                  <td className="px-3 py-4 tabular-nums text-[#023020] hidden md:table-cell">{r.patients}</td>
                  <td className="px-3 py-4 tabular-nums text-[#023020] font-medium">{fmtMoney(r.production)}</td>
                  <td className="px-3 py-4 tabular-nums text-[#023020] hidden md:table-cell">{fmtPct(r.no_show_rate)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3 min-w-[140px]">
                      <div className="flex-1 h-1.5 rounded-full bg-[#E5E7E2] overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${(r.production / maxProd) * 100}%`,
                            background: "linear-gradient(90deg, #023020, #D4A373)",
                          }}
                        />
                      </div>
                      <span className="text-xs tabular-nums text-[#023020]/70 w-10 text-right">{fmtPct(r.chair_utilization)}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
