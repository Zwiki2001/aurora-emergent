import React, { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import Topbar from "@/components/dashboard/Topbar";
import { api, fmtMoney, StatusPill } from "@/components/dashboard/utils";
import { Download, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const TABS = [
  { id: "all", label: "All" },
  { id: "paid", label: "Paid" },
  { id: "pending", label: "Pending" },
  { id: "overdue", label: "Overdue" },
];

export default function Invoices() {
  const [items, setItems] = useState([]);
  const [tab, setTab] = useState("all");
  const nav = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams({ limit: "200" });
    if (tab !== "all") params.set("status", tab);
    api.get(`/dashboard/invoices?${params.toString()}`).then((r) => setItems(r.data));
  }, [tab]);

  const counts = useMemo(() => {
    return items.reduce((acc, i) => ({ ...acc, [i.status]: (acc[i.status] || 0) + 1 }), {});
  }, [items]);

  return (
    <>
      <Topbar
        title="Invoices"
        subtitle="Filter, follow up and recover what's owed."
        right={
          <div className="flex flex-wrap items-center justify-between gap-3 w-full">
            <div data-testid="invoice-tabs" className="inline-flex bg-white border border-[#E5E7E2] rounded-full p-1">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  data-testid={`invoice-tab-${t.id}`}
                  onClick={() => setTab(t.id)}
                  className={`px-4 h-8 rounded-full text-xs font-medium transition ${
                    tab === t.id ? "bg-[#023020] text-white" : "text-[#023020]/70 hover:text-[#023020]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <Button data-testid="export-invoices" variant="outline" className="rounded-full h-9 border-[#E5E7E2] text-[#023020] hover:border-[#D4A373]">
              <Download className="w-3.5 h-3.5 mr-1.5" /> Export CSV
            </Button>
          </div>
        }
      />

      <div className="px-6 lg:px-10 py-8 space-y-6">
        <div data-testid="invoices-table" className="bg-white rounded-2xl border border-[#E5E7E2] overflow-hidden">
          <table className="w-full text-sm">
            <thead className="text-[10px] uppercase tracking-wider text-[#023020]/55 bg-[#FBFBF9]">
              <tr>
                <th className="text-left font-medium px-6 py-3">Invoice</th>
                <th className="text-left font-medium px-3 py-3">Patient</th>
                <th className="text-left font-medium px-3 py-3 hidden md:table-cell">Procedure</th>
                <th className="text-left font-medium px-3 py-3 hidden lg:table-cell">Provider</th>
                <th className="text-left font-medium px-3 py-3">Issued</th>
                <th className="text-left font-medium px-3 py-3 hidden sm:table-cell">Age</th>
                <th className="text-left font-medium px-3 py-3">Amount</th>
                <th className="text-left font-medium px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7E2]">
              {items.slice(0, 50).map((i) => (
                <tr
                  key={i.id}
                  data-testid={`invoice-${i.id}`}
                  onClick={() => nav(`/dashboard/invoices/${i.id}`)}
                  className="hover:bg-[#FBFBF9] cursor-pointer group transition-colors"
                >
                  <td className="px-6 py-4 font-medium text-[#023020] tabular-nums">{i.id.replace("inv-appt-", "#").slice(0, 14).toUpperCase()}</td>
                  <td className="px-3 py-4 text-[#023020]">{i.patient}</td>
                  <td className="px-3 py-4 text-[#023020]/80 hidden md:table-cell">{i.procedure}</td>
                  <td className="px-3 py-4 text-[#023020]/65 hidden lg:table-cell">{i.provider_name}</td>
                  <td className="px-3 py-4 text-[#023020]/80 tabular-nums">{i.issued}</td>
                  <td className="px-3 py-4 text-[#023020]/65 tabular-nums hidden sm:table-cell">{i.age_days}d</td>
                  <td className="px-3 py-4 font-medium text-[#023020] tabular-nums">{fmtMoney(i.amount)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-between gap-2">
                      <StatusPill status={i.status} />
                      <ChevronRight className="w-4 h-4 text-[#023020]/30 group-hover:text-[#D4A373] group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr><td colSpan={8} className="px-6 py-12 text-center text-sm text-[#023020]/55">No invoices found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-[#023020]/55">
          {items.length} invoices shown · paid {counts.paid || 0} · pending {counts.pending || 0} · overdue {counts.overdue || 0}
        </p>
      </div>
    </>
  );
}
