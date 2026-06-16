import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard, Users2, BarChart3, Calendar, Receipt, Settings, LifeBuoy,
} from "lucide-react";

const ITEMS = [
  { to: "/dashboard", end: true, label: "Overview", icon: LayoutDashboard, testid: "nav-overview" },
  { to: "/dashboard/performance", label: "Performance", icon: Users2, testid: "nav-performance" },
  { to: "/dashboard/revenue", label: "Revenue", icon: BarChart3, testid: "nav-revenue" },
  { to: "/dashboard/appointments", label: "Appointments", icon: Calendar, testid: "nav-appointments" },
  { to: "/dashboard/invoices", label: "Invoices", icon: Receipt, testid: "nav-invoices" },
];

export default function Sidebar() {
  return (
    <aside data-testid="dashboard-sidebar" className="hidden lg:flex flex-col w-64 shrink-0 bg-white border-r border-[#E5E7E2] sticky top-0 h-screen">
      <div className="px-6 py-6">
        <a href="/" className="flex items-center gap-2" data-testid="dashboard-logo">
          <span className="relative inline-block w-9 h-9 rounded-full bg-[#023020] grid place-items-center">
            <span className="block w-2.5 h-2.5 rounded-full bg-[#D4A373]" />
          </span>
          <span className="font-display text-xl font-medium tracking-tight text-[#023020]">Aurora</span>
        </a>
      </div>

      <div className="px-3 pt-2 pb-4">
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

      <div className="mt-auto px-3 pb-6">
        <p className="px-3 text-[10px] tracking-[0.22em] uppercase font-bold text-[#023020]/45 mb-2">Support</p>
        <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-[#023020]/75 hover:bg-[#023020]/5">
          <Settings className="w-4 h-4" strokeWidth={1.75} /> Settings
        </a>
        <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-[#023020]/75 hover:bg-[#023020]/5">
          <LifeBuoy className="w-4 h-4" strokeWidth={1.75} /> Help center
        </a>
        <div className="mt-4 mx-3 p-4 rounded-2xl bg-[#FBFBF9] border border-[#E5E7E2]">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-full bg-[#D4A373]/25 grid place-items-center text-[11px] font-bold text-[#9C7240]">AP</span>
            <div className="leading-tight">
              <div className="text-sm font-medium text-[#023020]">Dr. Patel</div>
              <div className="text-[11px] text-[#023020]/55">Owner · Demo</div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
