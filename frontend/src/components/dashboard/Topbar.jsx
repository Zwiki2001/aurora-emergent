import React from "react";
import { Search, Bell, ChevronDown } from "lucide-react";
import { useAuth } from "@/auth/AuthContext";

export default function Topbar({ title, subtitle, right }) {
  const { user } = useAuth();
  const name = user?.name || "User";
  const initials = name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
  return (
    <header data-testid="dashboard-topbar" className="sticky top-0 z-30 bg-[#FBFBF9]/85 backdrop-blur-xl border-b border-[#E5E7E2]">
      <div className="px-6 lg:px-10 py-5 flex flex-col lg:flex-row lg:items-center gap-4 lg:gap-8">
        <div className="flex-1 min-w-0">
          <p className="text-[11px] tracking-[0.22em] uppercase font-bold text-[#D4A373]">Aurora · Demo workspace</p>
          <h1 className="font-display text-2xl lg:text-3xl font-medium tracking-tight text-[#023020] mt-1">
            {title}
          </h1>
          {subtitle && <p className="text-sm text-[#023020]/60 mt-1">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 px-3.5 h-10 rounded-full bg-white border border-[#E5E7E2] focus-within:border-[#D4A373] transition-colors w-72">
            <Search className="w-4 h-4 text-[#023020]/50" />
            <input
              data-testid="dashboard-search"
              placeholder="Search patient, invoice, dentist..."
              className="bg-transparent outline-none text-sm text-[#023020] placeholder:text-[#023020]/40 flex-1"
            />
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#FBFBF9] border border-[#E5E7E2] text-[#023020]/55 font-medium">⌘K</span>
          </div>
          <button className="relative w-10 h-10 rounded-full bg-white border border-[#E5E7E2] hover:border-[#D4A373] grid place-items-center transition-colors">
            <Bell className="w-4 h-4 text-[#023020]" />
            <span className="absolute top-2 right-2.5 w-1.5 h-1.5 rounded-full bg-[#D4A373]" />
          </button>
          <button data-testid="topbar-user" className="flex items-center gap-2 h-10 px-2.5 rounded-full bg-white border border-[#E5E7E2] hover:border-[#D4A373] transition-colors">
            <span className="w-7 h-7 rounded-full bg-[#D4A373]/25 grid place-items-center text-[10px] font-bold text-[#9C7240]">{initials}</span>
            <span className="hidden sm:inline text-sm font-medium text-[#023020]">{name}</span>
            <ChevronDown className="w-4 h-4 text-[#023020]/50" />
          </button>
        </div>
      </div>
      {right && <div className="px-6 lg:px-10 pb-4">{right}</div>}
    </header>
  );
}
