import React, { useEffect, useState } from "react";
import Topbar from "@/components/dashboard/Topbar";
import { api, fmtMoney, StatusPill } from "@/components/dashboard/utils";
import { MessageCircle, Check } from "lucide-react";
import { toast } from "sonner";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "confirmed", label: "Confirmed" },
  { id: "checked-in", label: "Checked-in" },
  { id: "completed", label: "Completed" },
  { id: "no-show", label: "No-show" },
  { id: "cancelled", label: "Cancelled" },
];

export default function Appointments() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("all");
  const [day, setDay] = useState("today");
  const [sent, setSent] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem("aurora-wa-sent") || "[]")); }
    catch { return new Set(); }
  });

  const sendWhatsApp = (appt) => {
    if (sent.has(appt.id)) return;
    const next = new Set(sent);
    next.add(appt.id);
    setSent(next);
    localStorage.setItem("aurora-wa-sent", JSON.stringify(Array.from(next)));
    toast.success(`WhatsApp confirmation sent to ${appt.patient}.`, {
      description: `${appt.procedure} · ${appt.provider_name} · ${new Date(appt.start).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`,
    });
  };

  useEffect(() => {
    const today = new Date();
    const targetDate = new Date(today);
    if (day === "tomorrow") targetDate.setDate(today.getDate() + 1);
    if (day === "yesterday") targetDate.setDate(today.getDate() - 1);
    const dStr = targetDate.toISOString().slice(0, 10);
    api.get(`/dashboard/appointments?d=${dStr}`).then((r) => setItems(r.data));
  }, [day]);

  const filtered = filter === "all" ? items : items.filter((i) => i.status === filter);

  return (
    <>
      <Topbar
        title="Appointments"
        subtitle="Schedule across all clinics and providers."
        right={
          <div className="flex flex-wrap items-center gap-3">
            <div data-testid="day-switcher" className="inline-flex bg-white border border-[#E5E7E2] rounded-full p-1">
              {[
                { id: "yesterday", label: "Yesterday" },
                { id: "today", label: "Today" },
                { id: "tomorrow", label: "Tomorrow" },
              ].map((d) => (
                <button
                  key={d.id}
                  data-testid={`day-${d.id}`}
                  onClick={() => setDay(d.id)}
                  className={`px-4 h-8 rounded-full text-xs font-medium transition ${
                    day === d.id ? "bg-[#023020] text-white" : "text-[#023020]/70 hover:text-[#023020]"
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  data-testid={`filter-${f.id}`}
                  onClick={() => setFilter(f.id)}
                  className={`px-3 h-8 rounded-full text-xs font-medium border transition ${
                    filter === f.id
                      ? "bg-[#023020] text-white border-[#023020]"
                      : "bg-white text-[#023020]/70 border-[#E5E7E2] hover:border-[#D4A373]"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        }
      />

      <div className="px-6 lg:px-10 py-8">
        <div data-testid="appointments-table" className="bg-white rounded-2xl border border-[#E5E7E2] overflow-hidden">
          <table className="w-full text-sm">
            <thead className="text-[10px] uppercase tracking-wider text-[#023020]/55 bg-[#FBFBF9]">
              <tr>
                <th className="text-left font-medium px-6 py-3">Time</th>
                <th className="text-left font-medium px-3 py-3">Patient</th>
                <th className="text-left font-medium px-3 py-3 hidden md:table-cell">Procedure</th>
                <th className="text-left font-medium px-3 py-3 hidden lg:table-cell">Provider</th>
                <th className="text-left font-medium px-3 py-3 hidden lg:table-cell">Clinic</th>
                <th className="text-left font-medium px-3 py-3">Price</th>
                <th className="text-left font-medium px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7E2]">
              {filtered.map((a) => (
                <tr key={a.id} data-testid={`appt-${a.id}`} className="hover:bg-[#FBFBF9]">
                  <td className="px-6 py-4 tabular-nums text-[#023020]/85">
                    {new Date(a.start).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })}
                  </td>
                  <td className="px-3 py-4">
                    <div className="flex items-center gap-2.5">
                      <span className="w-7 h-7 rounded-full bg-[#D4A373]/20 grid place-items-center text-[10px] font-semibold text-[#9C7240]">
                        {a.patient.split(" ").map((p) => p[0]).join("").slice(0, 2)}
                      </span>
                      <span className="font-medium text-[#023020]">{a.patient}</span>
                    </div>
                  </td>
                  <td className="px-3 py-4 text-[#023020]/80 hidden md:table-cell">{a.procedure}</td>
                  <td className="px-3 py-4 text-[#023020]/80 hidden lg:table-cell">{a.provider_name}</td>
                  <td className="px-3 py-4 text-[#023020]/65 hidden lg:table-cell">{a.clinic_name}</td>
                  <td className="px-3 py-4 tabular-nums text-[#023020] font-medium">{fmtMoney(a.price)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <StatusPill status={a.status} />
                      {a.status === "confirmed" && (
                        <button
                          data-testid={`wa-send-${a.id}`}
                          onClick={() => sendWhatsApp(a)}
                          aria-label="Send WhatsApp confirmation"
                          title={sent.has(a.id) ? "WhatsApp sent" : "Send WhatsApp confirmation"}
                          className={`inline-flex items-center gap-1 h-7 px-2 rounded-full text-[10px] font-medium border transition-all ${
                            sent.has(a.id)
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200 cursor-default"
                              : "bg-white text-[#1f6e4a] border-[#1f6e4a]/30 hover:bg-[#1f6e4a]/5 hover:border-[#1f6e4a]"
                          }`}
                        >
                          {sent.has(a.id) ? (
                            <><Check className="w-3 h-3" /> Sent</>
                          ) : (
                            <><MessageCircle className="w-3 h-3" /> WhatsApp</>
                          )}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="px-6 py-12 text-center text-sm text-[#023020]/55">No appointments match this filter.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-[#023020]/55">{filtered.length} of {items.length} appointments shown.</p>
      </div>
    </>
  );
}
