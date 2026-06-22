import React from "react";
import { ShieldCheck } from "lucide-react";

/**
 * PhoneFrame – wraps its `{children}` exactly once. On desktop (md+) the
 * surrounding chrome (marketing copy, phone bezel, dynamic island, gold
 * ring, side buttons) is layered around the same single child subtree
 * using absolutely-positioned siblings + responsive Tailwind classes —
 * NOT a duplicated subtree. On mobile the chrome is hidden and the screen
 * fills the viewport.
 */
export default function PhoneFrame({ children }) {
  return (
    <div className="min-h-screen w-full bg-[#FBFBF9] md:bg-gradient-to-br md:from-[#0a1c14] md:via-[#02110a] md:to-[#0a1c14] relative overflow-hidden">
      {/* Ambient desktop glow */}
      <div aria-hidden className="hidden md:block absolute -top-40 left-1/2 -translate-x-1/2 w-[1200px] h-[700px] rounded-full opacity-40 blur-3xl pointer-events-none"
           style={{ background: "radial-gradient(closest-side, rgba(212,163,115,0.35), transparent 70%)" }} />
      <div aria-hidden className="hidden md:block absolute -bottom-40 -right-20 w-[700px] h-[700px] rounded-full opacity-30 blur-3xl pointer-events-none"
           style={{ background: "radial-gradient(closest-side, rgba(212,163,115,0.20), transparent 70%)" }} />

      {/* Flex container: on mobile it's a no-op (single column, no gap); on desktop, side-by-side */}
      <div className="relative z-10 min-h-screen w-full flex items-center justify-center md:gap-16 md:px-6 md:py-10">
        {/* Marketing copy (desktop only) */}
        <div className="hidden md:block max-w-sm text-white/90" data-testid="phone-frame-marketing">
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

        {/* Phone container – on mobile is just a full-width wrapper; on desktop becomes a phone bezel */}
        <div className="relative w-full md:w-[390px] md:h-[820px] md:p-[14px] md:shrink-0">
          {/* Bezel background (desktop only) */}
          <div aria-hidden
               className="hidden md:block absolute inset-0 rounded-[58px] shadow-[0_60px_120px_-30px_rgba(0,0,0,0.7),0_30px_60px_-15px_rgba(0,0,0,0.5)]"
               style={{ background: "linear-gradient(145deg, #1a2620 0%, #0a1410 40%, #1a2620 100%)" }} />
          {/* Reflection / shadow under phone (desktop only) */}
          <div aria-hidden className="hidden md:block absolute -bottom-10 left-1/2 -translate-x-1/2 w-[280px] h-10 rounded-full bg-black/60 blur-2xl" />
          {/* Gold inner ring (desktop only) */}
          <div aria-hidden
               className="hidden md:block absolute inset-[7px] rounded-[52px] pointer-events-none"
               style={{ background: "linear-gradient(145deg, rgba(212,163,115,0.5), rgba(212,163,115,0.05) 30%, transparent 60%, rgba(212,163,115,0.3))" }} />
          {/* Side buttons (desktop only) */}
          <div aria-hidden className="hidden md:block absolute -left-[3px] top-[140px] w-[3px] h-12 rounded-l bg-[#0a1410]" />
          <div aria-hidden className="hidden md:block absolute -left-[3px] top-[200px] w-[3px] h-20 rounded-l bg-[#0a1410]" />
          <div aria-hidden className="hidden md:block absolute -left-[3px] top-[230px] w-[3px] h-20 rounded-l bg-[#0a1410]" />
          <div aria-hidden className="hidden md:block absolute -right-[3px] top-[180px] w-[3px] h-28 rounded-r bg-[#0a1410]" />

          {/* Screen — the ONE place children mount */}
          <div className="relative w-full max-w-md mx-auto min-h-screen md:max-w-none md:min-h-0 md:h-full md:rounded-[46px] md:overflow-hidden bg-[#FBFBF9]">
            {/* Dynamic island (desktop only) */}
            <div aria-hidden className="hidden md:block absolute top-2.5 left-1/2 -translate-x-1/2 w-[110px] h-[34px] bg-black rounded-full z-50" />
            {children}
          </div>

          {/* Aurora v1.0 label below phone (desktop only) */}
          <p className="hidden md:block mt-6 text-center text-xs tracking-[0.24em] uppercase font-bold text-[#D4A373]/80">
            Aurora · v1.0
          </p>
        </div>
      </div>
    </div>
  );
}
