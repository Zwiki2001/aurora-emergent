import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard, Users2, BarChart3, Calendar, Receipt, Building2, CalendarClock, Settings, LifeBuoy, LogOut,
} from "lucide-react";
import Logo from "@/components/aurora/Logo";
import { useAuth } from "@/auth/AuthContext";

const ITEMS = [
  { to: "/dashboard", end: true, label: "Overview", icon: LayoutDashboard, testid: "nav-overview" },
  { to: "/dashboard/performance", label: "Performance", icon: Users2, testid: "nav-performance" },
  { to: "/dashboard/revenue", label: "Revenue", icon: BarChart3, testid: "nav-revenue" },
  { to: "/dashboard/appointments", label: "Appointments", icon: Calendar, testid: "nav-appointments" },
  { to: "/dashboard/invoices", label: "Invoices", icon: Receipt, testid: "nav-invoices" },
];

export default function Sidebar({ clinicsCount = 0 }) {
  const { user, logout } = useAuth();
  const initials = (user?.name || "U").split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

  return (
    <aside data-testid="dashboard-sidebar" className="hidden lg:flex flex-col w-64 shrink-0 bg-white border-r border-[#E5E7E2] sticky top-0 h-screen">
      <div className="px-6 py-6">
        <a href="/" data-testid="dashboard-logo"><Logo size="md" /></a>
      </div>

      <div className="px-3 pt-2 pb-2">
        <p className="px-3 text-[10px] tracking-[0.22em] uppercase font-bold text-[#023020]/45 mb-2">Workspace</p>
        <nav className="flex flex-col gap-0.5">
          {ITEMS.map(({ to, end, label, icon: Icon, testid }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              data-testid={testid}
              className={({ isActive }) =>
                `group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? "bg-[#023020] text-white shadow-sm"
                    : "text-[#023020]/75 hover:bg-[#023020]/5 hover:text-[#023020]"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className="w-4 h-4" strokeWidth={1.75} />
                  <span>{label}</span>
                  {isActive && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#D4A373]" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="px-3 py-2">
        <p className="px-3 text-[10px] tracking-[0.22em] uppercase font-bold text-[#023020]/45 mb-2">Setup</p>
        <NavLink
          to="/dashboard/clinics"
          data-testid="nav-clinics"
          className={({ isActive }) =>
            `group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
              isActive
                ? "bg-[#023020] text-white shadow-sm"
                : "text-[#023020]/75 hover:bg-[#023020]/5 hover:text-[#023020]"
            }`
          }
        >
          {({ isActive }) => (
            <>
              <Building2 className="w-4 h-4" strokeWidth={1.75} />
              <span>Clinics</span>
              <span className={`ml-auto text-[10px] px-1.5 py-0.5 rounded-full tabular-nums ${
                isActive ? "bg-white/15 text-white" : "bg-[#D4A373]/20 text-[#9C7240]"
              }`}>
                {clinicsCount}
              </span>
            </>
          )}
        </NavLink>
        <NavLink
          to="/dashboard/availability"
          data-testid="nav-availability"
          className={({ isActive }) =>
            `group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
              isActive
                ? "bg-[#023020] text-white shadow-sm"
                : "text-[#023020]/75 hover:bg-[#023020]/5 hover:text-[#023020]"
            }`
          }
        >
          <CalendarClock className="w-4 h-4" strokeWidth={1.75} />
          <span>Availability</span>
        </NavLink>
      </div>

      <div className="mt-auto px-3 pb-6">
        <p className="px-3 text-[10px] tracking-[0.22em] uppercase font-bold text-[#023020]/45 mb-2">Support</p>
        <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-[#023020]/75 hover:bg-[#023020]/5">
          <Settings className="w-4 h-4" strokeWidth={1.75} /> Settings
        </button>
        <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-[#023020]/75 hover:bg-[#023020]/5">
          <LifeBuoy className="w-4 h-4" strokeWidth={1.75} /> Help center
        </button>

        <div className="mt-4 mx-3 p-3 rounded-2xl bg-[#FBFBF9] border border-[#E5E7E2]">
          <div className="flex items-center gap-3">
            <span data-testid="user-avatar" className="w-9 h-9 rounded-full bg-[#D4A373]/25 grid place-items-center text-[11px] font-bold text-[#9C7240]">{initials}</span>
            <div className="leading-tight min-w-0 flex-1">
              <div data-testid="user-name" className="text-sm font-medium text-[#023020] truncate">{user?.name || "User"}</div>
              <div className="text-[11px] text-[#023020]/55 capitalize">{user?.role || "owner"}</div>
            </div>
            <button
              onClick={logout}
              data-testid="logout-btn"
              aria-label="Log out"
              className="text-[#023020]/55 hover:text-rose-600 transition"
              title="Log out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
