import React from "react";
import Logo from "@/components/aurora/Logo";

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div data-testid="auth-shell" className="min-h-screen flex bg-[#FBFBF9]">
      {/* Left form column */}
      <div className="flex-1 flex flex-col px-6 sm:px-12 lg:px-20 py-10 lg:py-14">
        <Logo size="md" />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-full max-w-md">
            <div className="mb-8">
              <h1 className="font-display text-3xl lg:text-4xl font-medium tracking-tight text-[#023020] leading-tight">
                {title}
              </h1>
              {subtitle && <p className="mt-3 text-[#023020]/65 text-base leading-relaxed">{subtitle}</p>}
            </div>
            {children}
          </div>
        </div>
        {footer && <div className="text-sm text-[#023020]/55">{footer}</div>}
      </div>

      {/* Right marketing pane */}
      <aside className="hidden lg:flex flex-1 relative overflow-hidden bg-[#023020]">
        <div aria-hidden className="absolute -top-32 -right-32 w-[520px] h-[520px] rounded-full opacity-50 blur-3xl"
             style={{ background: "radial-gradient(closest-side, rgba(212,163,115,0.35), transparent 70%)" }} />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-px aurora-gold-line opacity-70" />

        <div className="relative z-10 flex flex-col justify-between p-14 text-white">
          <span className="text-[11px] tracking-[0.24em] uppercase font-bold text-[#D4A373]">
            Aurora · For modern dental clinics
          </span>
          <div className="space-y-6">
            <blockquote className="font-display text-3xl xl:text-4xl font-medium leading-[1.18] text-white">
              &ldquo;We saw our true no-show rate within the first week — and recovered $11k in the next month.&rdquo;
            </blockquote>
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-[#D4A373]/25 grid place-items-center text-xs font-bold text-[#D4A373]">DR</span>
              <div>
                <div className="text-white font-medium">Dr. Rana El-Amri</div>
                <div className="text-white/55 text-sm">Owner · Lumen Dental</div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-6 pt-8 border-t border-white/10">
            <Stat label="Avg no-show drop" value="−35%" />
            <Stat label="A/R recovered" value="$11k" />
            <Stat label="Setup time" value="<1h" />
          </div>
        </div>
      </aside>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div>
      <div className="font-display text-2xl text-white tabular-nums">{value}</div>
      <div className="text-[10px] tracking-[0.18em] uppercase text-white/55 mt-1">{label}</div>
    </div>
  );
}
