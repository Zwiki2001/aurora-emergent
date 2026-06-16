import React, { useEffect, useState } from "react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuTrigger, DropdownMenuLabel, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Bell, Calendar, UserPlus, Gem } from "lucide-react";
import { api } from "@/components/dashboard/utils";

function timeAgo(iso) {
  try {
    const d = new Date(iso);
    const diff = (Date.now() - d.getTime()) / 1000;
    if (diff < 60) return "just now";
    if (diff < 3600) return `${Math.round(diff / 60)}m`;
    if (diff < 86400) return `${Math.round(diff / 3600)}h`;
    return `${Math.round(diff / 86400)}d`;
  } catch {
    return "";
  }
}

function iconFor(type) {
  if (type === "lead-plan") return Gem;
  if (type === "lead") return UserPlus;
  return Calendar;
}

export default function NotificationBell() {
  const [data, setData] = useState({ items: [], unread: 0 });
  const [open, setOpen] = useState(false);
  const [acked, setAcked] = useState(0);

  const fetchIt = async () => {
    try {
      const r = await api.get("/notifications");
      setData(r.data || { items: [], unread: 0 });
    } catch {/* stay quiet — auth interceptor handles 401 */}
  };

  useEffect(() => {
    fetchIt();
    const t = setInterval(fetchIt, 45_000);
    return () => clearInterval(t);
  }, []);

  const visibleUnread = Math.max(0, (data.unread || 0) - acked);
  const onOpenChange = (v) => {
    setOpen(v);
    if (v) setAcked(data.unread || 0); // soft-ack when opened
  };

  return (
    <DropdownMenu open={open} onOpenChange={onOpenChange}>
      <DropdownMenuTrigger asChild>
        <button
          data-testid="notification-bell"
          className="relative w-10 h-10 rounded-full bg-white border border-[#E5E7E2] hover:border-[#D4A373] grid place-items-center transition-colors"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4 text-[#023020]" />
          {visibleUnread > 0 && (
            <span
              data-testid="notification-badge"
              className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#D4A373] text-[#023020] text-[10px] font-bold grid place-items-center shadow-sm tabular-nums"
            >
              {visibleUnread > 9 ? "9+" : visibleUnread}
            </span>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-[360px] bg-white border border-[#E5E7E2] rounded-2xl shadow-[0_25px_60px_-15px_rgba(2,48,32,0.20)] p-0 overflow-hidden"
        data-testid="notification-panel"
      >
        <DropdownMenuLabel className="px-5 py-4 flex items-center justify-between">
          <span className="font-display text-lg font-medium text-[#023020]">Activity</span>
          <span className="text-[10px] tracking-[0.22em] uppercase font-bold text-[#D4A373]">
            {data.items.length} item{data.items.length === 1 ? "" : "s"}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-[#E5E7E2]" />

        <ul className="max-h-[420px] overflow-auto no-scrollbar">
          {data.items.length === 0 && (
            <li className="px-5 py-10 text-center text-sm text-[#023020]/55">
              You&apos;re all caught up.
            </li>
          )}
          {data.items.map((n) => {
            const Icon = iconFor(n.type);
            const isPlan = n.type === "lead-plan";
            return (
              <li
                key={n.id}
                data-testid={`notif-${n.id}`}
                className={`px-5 py-3.5 flex items-start gap-3 border-b border-[#E5E7E2] last:border-0 hover:bg-[#FBFBF9] transition-colors ${
                  isPlan ? "bg-[#D4A373]/8" : ""
                }`}
              >
                <span className={`w-9 h-9 shrink-0 rounded-xl grid place-items-center ${
                  isPlan
                    ? "bg-[#D4A373] text-[#023020]"
                    : "bg-[#FBFBF9] border border-[#E5E7E2] text-[#023020]"
                }`}>
                  <Icon className="w-4 h-4" strokeWidth={1.75} />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-[#023020] leading-snug truncate">{n.title}</div>
                  <div className="text-xs text-[#023020]/60 mt-0.5 truncate">{n.body}</div>
                </div>
                <span className="text-[10px] text-[#023020]/45 shrink-0 tabular-nums">{timeAgo(n.created_at)}</span>
              </li>
            );
          })}
        </ul>

        <div className="px-5 py-3 bg-[#FBFBF9] border-t border-[#E5E7E2]">
          <p className="text-xs text-[#023020]/55">
            Bookings, demo requests and plan selections appear here in real time.
          </p>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
