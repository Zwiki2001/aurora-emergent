import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import { CalendarHeart, ClipboardList, Building2, UserRound } from "lucide-react";

const TABS = [
  { to: "/book", label: "Book", icon: CalendarHeart, match: (p) => p === "/book" || p.startsWith("/book/c/") },
  { to: "/book/appointments", label: "Visits", icon: ClipboardList },
  { to: "/book/clinic", label: "Clinic", icon: Building2 },
  { to: "/book/profile", label: "Profile", icon: UserRound },
];

export default function BottomTabBar() {
  const { pathname } = useLocation();
  return (
    <nav
      data-testid="app-bottom-tabs"
      className="absolute inset-x-0 bottom-0 z-40 h-[78px] px-3 pt-2 pb-5 bg-white/90 backdrop-blur-xl border-t border-[#E5E7E2] flex items-stretch justify-around"
    >
      {TABS.map((t) => {
        const Icon = t.icon;
        const active = t.match ? t.match(pathname) : pathname === t.to;
        return (
          <NavLink
            key={t.to}
            to={t.to}
            data-testid={`tab-${t.label.toLowerCase()}`}
            className={`relative flex-1 flex flex-col items-center justify-center gap-1 rounded-2xl transition-all duration-300 ${
              active ? "text-[#023020]" : "text-[#023020]/40 hover:text-[#023020]/70"
            }`}
          >
            <span className={`relative w-11 h-7 grid place-items-center rounded-full transition-all duration-300 ${active ? "bg-[#D4A373]/25" : ""}`}>
              <Icon className={`w-5 h-5 transition-transform duration-300 ${active ? "scale-110" : ""}`} strokeWidth={active ? 2.5 : 2} />
            </span>
            <span className={`text-[10px] font-semibold tracking-wide transition-colors ${active ? "text-[#9C7240]" : ""}`}>
              {t.label}
            </span>
          </NavLink>
        );
      })}
    </nav>
  );
}
