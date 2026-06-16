import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const api = axios.create({ baseURL: API });

export const fmtMoney = (n) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n || 0);

export const fmtPct = (n) => `${(n ?? 0).toFixed(1)}%`;

export const STATUS_COLORS = {
  confirmed: { bg: "bg-[#023020]/8", text: "text-[#023020]", dot: "bg-[#023020]" },
  "checked-in": { bg: "bg-[#D4A373]/15", text: "text-[#9C7240]", dot: "bg-[#D4A373]" },
  completed: { bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-500" },
  "no-show": { bg: "bg-rose-50", text: "text-rose-700", dot: "bg-rose-500" },
  cancelled: { bg: "bg-stone-100", text: "text-stone-600", dot: "bg-stone-400" },
  paid: { bg: "bg-emerald-50", text: "text-emerald-700", dot: "bg-emerald-500" },
  pending: { bg: "bg-[#D4A373]/15", text: "text-[#9C7240]", dot: "bg-[#D4A373]" },
  overdue: { bg: "bg-rose-50", text: "text-rose-700", dot: "bg-rose-500" },
};

export function StatusPill({ status }) {
  const c = STATUS_COLORS[status] || STATUS_COLORS.confirmed;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium ${c.bg} ${c.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {status}
    </span>
  );
}
