import React, { useState } from "react";

/** Hero dashboard mockup. Tries to render the generated PNG inside a laptop chrome.
 *  Falls back to a hand-crafted CSS dashboard if the image isn't available. */
export default function DashboardMockup() {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="relative">
      {/* Floating KPI chip (top-left) */}
      <div
        aria-hidden
        className="hidden md:flex absolute -left-6 top-10 z-20 items-center gap-3 bg-white rounded-2xl shadow-[0_12px_30px_rgba(2,48,32,0.12)] border border-[#E5E7E2] px-4 py-3"
        style={{ animation: "aurora-fade-up 1s 0.4s both" }}
      >
        <span className="w-9 h-9 rounded-xl bg-[#023020] text-white grid place-items-center text-xs font-medium">+12%</span>
        <div className="text-left">
          <div className="text-[10px] tracking-[0.18em] uppercase text-[#023020]/50">Today&apos;s revenue</div>
          <div className="font-display text-lg text-[#023020] tabular-nums">$8,240</div>
        </div>
      </div>

      {/* Floating appointment card (bottom-right) */}
      <div
        aria-hidden
        className="hidden md:flex absolute -right-4 -bottom-6 z-20 flex-col gap-2 bg-white rounded-2xl shadow-[0_12px_30px_rgba(2,48,32,0.12)] border border-[#E5E7E2] px-4 py-3 min-w-[200px]"
        style={{ animation: "aurora-fade-up 1s 0.6s both" }}
      >
        <div className="text-[10px] tracking-[0.18em] uppercase text-[#023020]/50">Next appointment</div>
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-full bg-[#D4A373]/20 grid place-items-center text-[11px] font-semibold text-[#9C7240]">SR</span>
          <div className="text-left leading-tight">
            <div className="text-sm font-medium text-[#023020]">Sara R.</div>
            <div className="text-[11px] text-[#023020]/55">11:30 · Dr. Patel</div>
          </div>
          <span className="ml-auto w-2 h-2 rounded-full bg-[#1f6e4a]" />
        </div>
      </div>

      {/* Laptop body */}
      <div className="relative rounded-[1.4rem] bg-[#0e1f17] p-2.5 shadow-[0_40px_80px_-30px_rgba(2,48,32,0.45)]">
        <div className="relative aspect-[16/10] rounded-[0.9rem] overflow-hidden bg-[#FBFBF9] ring-1 ring-white/10">
          {!imgFailed && (
            <img
              src="/generated/hero-dashboard.png"
              alt="Aurora dental clinic dashboard"
              onLoad={() => setImgLoaded(true)}
              onError={() => setImgFailed(true)}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${imgLoaded ? "opacity-100" : "opacity-0"}`}
            />
          )}
          {(!imgLoaded || imgFailed) && <FallbackDashboardUI />}
        </div>
      </div>
      <div className="mx-auto h-1.5 w-3/4 rounded-b-2xl bg-[#0e1f17]/90" />
      <div className="mx-auto h-1 w-1/3 rounded-b-full bg-[#0e1f17]/60" />
    </div>
  );
}

function FallbackDashboardUI() {
  return (
    <div className="absolute inset-0 flex bg-white">
      {/* Sidebar */}
      <div className="w-14 bg-[#FBFBF9] border-r border-[#E5E7E2] py-4 flex flex-col items-center gap-4">
        <span className="w-7 h-7 rounded-lg bg-[#023020] grid place-items-center">
          <span className="w-1.5 h-1.5 rounded-full bg-[#D4A373]" />
        </span>
        {[0, 1, 2, 3, 4].map((i) => (
          <span key={i} className={`w-7 h-7 rounded-lg ${i === 1 ? "bg-[#D4A373]/20" : "bg-[#E5E7E2]/60"}`} />
        ))}
      </div>
      {/* Main */}
      <div className="flex-1 p-4 sm:p-5 flex flex-col gap-3 overflow-hidden">
        <div className="flex items-center justify-between">
          <div className="font-display text-sm text-[#023020]">Today · Mon Dec 8</div>
          <div className="flex gap-1.5">
            <span className="px-2 py-0.5 rounded-full bg-[#FBFBF9] border border-[#E5E7E2] text-[10px] text-[#023020]/70">All clinics</span>
            <span className="px-2 py-0.5 rounded-full bg-[#023020] text-white text-[10px]">Today</span>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {[
            { l: "Revenue", v: "$8,240", a: "+12%" },
            { l: "Appointments", v: "24", a: "6 done" },
            { l: "Overdue", v: "6", a: "$3,120" },
            { l: "No-show", v: "4.2%", a: "−1.1" },
          ].map((k) => (
            <div key={k.l} className="rounded-xl border border-[#E5E7E2] p-2.5 bg-[#FBFBF9]/60">
              <div className="text-[9px] uppercase tracking-wider text-[#023020]/50">{k.l}</div>
              <div className="font-display text-base text-[#023020] tabular-nums leading-tight mt-0.5">{k.v}</div>
              <div className="text-[10px] text-[#9C7240]">{k.a}</div>
            </div>
          ))}
        </div>

        {/* Chart */}
        <div className="rounded-xl border border-[#E5E7E2] p-3 flex-1 min-h-0 flex">
          <div className="flex-1 relative">
            <div className="text-[10px] uppercase tracking-wider text-[#023020]/50">Weekly revenue</div>
            <svg viewBox="0 0 300 100" className="w-full h-full" preserveAspectRatio="none">
              <defs>
                <linearGradient id="g" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#D4A373" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#D4A373" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d="M0,75 C40,60 60,40 90,45 C120,50 140,20 175,28 C210,36 235,55 270,40 L300,30 L300,100 L0,100 Z" fill="url(#g)" />
              <path d="M0,75 C40,60 60,40 90,45 C120,50 140,20 175,28 C210,36 235,55 270,40 L300,30" fill="none" stroke="#023020" strokeWidth="1.5" />
            </svg>
          </div>
          <div className="w-32 ml-3 border-l border-[#E5E7E2] pl-3 flex flex-col gap-1.5">
            <div className="text-[10px] uppercase tracking-wider text-[#023020]/50">Next up</div>
            {[
              ["Sara R.", "11:30"],
              ["John L.", "12:00"],
              ["Maya P.", "12:45"],
              ["Dan K.", "13:30"],
            ].map(([n, t]) => (
              <div key={n} className="flex items-center justify-between text-[11px]">
                <span className="text-[#023020]/80">{n}</span>
                <span className="tabular-nums text-[#023020]/55">{t}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
