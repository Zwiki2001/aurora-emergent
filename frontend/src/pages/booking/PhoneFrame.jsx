import React from "react";
import { ShieldCheck } from "lucide-react";

/**
 * PhoneFrame – on desktop renders a phone mockup centered on screen; on
 * mobile renders full-screen so it actually feels like a real native app.
 *
 * Outer area on desktop has ambient gold/green glow + Aurora wordmark so
 * stakeholders viewing the demo on a laptop see "Aurora app" presentation.
 */
export default function PhoneFrame({ children }) {
  return (
    <div className="min-h-screen w-full bg-[#FBFBF9] md:bg-gradient-to-br md:from-[#0a1c14] md:via-[#02110a] md:to-[#0a1c14] relative overflow-hidden">
      {/* Ambient desktop glow */}
      <div aria-hidden className="hidden md:block absolute -top-40 left-1/2 -translate-x-1/2 w-[1200px] h-[700px] rounded-full opacity-40 blur-3xl pointer-events-none"
           style={{ background: "radial-gradient(closest-side, rgba(212,163,115,0.35), transparent 70%)" }} />
      <div aria-hidden className="hidden md:block absolute -bottom-40 -right-20 w-[700px] h-[700px] rounded-full opacity-30 blur-3xl pointer-events-none"
           style={{ background: "radial-gradient(closest-side, rgba(212,163,115,0.20), transparent 70%)" }} />

      {/* Mobile: full-screen */}
      <div className="md:hidden min-h-screen w-full">
        <div className="min-h-screen w-full max-w-md mx-auto bg-[#FBFBF9]">{children}</div>
      </div>

      {/* Desktop: phone mockup */}
      <div className="hidden md:flex relative z-10 min-h-screen w-full items-center justify-center px-6 py-10">
        <div className="flex items-center gap-16">
          {/* Left: marketing label */}
          <div className="max-w-sm text-white/90">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#D4A373]/15 text-[#D4A373] border border-[#D4A373]/30 text-[11px] tracking-[0.18em] uppercase font-bold">
              <ShieldCheck className="w-3 h-3" strokeWidth={2.5} /> Aurora · Patient App
            </div>
            <h2 className="font-display mt-6 text-5xl font-medium leading-tight tracking-tight text-white">
              Your dentist,<br />in your pocket.
            </h2>
            <p className="mt-5 text-base text-white/65 leading-relaxed">
              Book, manage and remember every visit. Aurora keeps your smile on schedule —
              with live availability, instant confirmations and zero waiting on the phone.
            </p>
            <div className="mt-8 flex items-center gap-3 text-xs text-white/55">
              <span className="inline-flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Live</span>
              <span className="text-white/30">·</span>
              <span>AVG & HIPAA aligned</span>
              <span className="text-white/30">·</span>
              <span>PWA · installable</span>
            </div>
          </div>

          {/* Right: phone */}
          <div className="relative" data-testid="phone-frame-desktop">
            {/* Reflection / shadow under phone */}
            <div aria-hidden className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-[280px] h-10 rounded-full bg-black/60 blur-2xl" />
            {/* Phone body */}
            <div className="relative w-[390px] h-[820px] rounded-[58px] p-[14px] shadow-[0_60px_120px_-30px_rgba(0,0,0,0.7),0_30px_60px_-15px_rgba(0,0,0,0.5)]"
                 style={{ background: "linear-gradient(145deg, #1a2620 0%, #0a1410 40%, #1a2620 100%)" }}>
              {/* Gold inner ring */}
              <div className="absolute inset-[7px] rounded-[52px] pointer-events-none"
                   style={{ background: "linear-gradient(145deg, rgba(212,163,115,0.5), rgba(212,163,115,0.05) 30%, transparent 60%, rgba(212,163,115,0.3))" }} />
              {/* Screen */}
              <div className="relative w-full h-full rounded-[46px] overflow-hidden bg-[#FBFBF9]">
                {/* Dynamic island */}
                <div aria-hidden className="absolute top-2.5 left-1/2 -translate-x-1/2 w-[110px] h-[34px] bg-black rounded-full z-50" />
                {children}
              </div>
              {/* Side buttons */}
              <div aria-hidden className="absolute -left-[3px] top-[140px] w-[3px] h-12 rounded-l bg-[#0a1410]" />
              <div aria-hidden className="absolute -left-[3px] top-[200px] w-[3px] h-20 rounded-l bg-[#0a1410]" />
              <div aria-hidden className="absolute -left-[3px] top-[230px] w-[3px] h-20 rounded-l bg-[#0a1410]" />
              <div aria-hidden className="absolute -right-[3px] top-[180px] w-[3px] h-28 rounded-r bg-[#0a1410]" />
            </div>
            <p className="mt-6 text-center text-xs tracking-[0.24em] uppercase font-bold text-[#D4A373]/80">
              Aurora · v1.0
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
