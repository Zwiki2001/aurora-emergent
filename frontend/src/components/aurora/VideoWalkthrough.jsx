import React, { useState } from "react";
import { Play, Sparkles } from "lucide-react";

export default function VideoWalkthrough() {
  const [playing, setPlaying] = useState(false);
  return (
    <section
      id="video"
      data-testid="video-walkthrough"
      className="py-24 md:py-32 bg-[#023020] relative overflow-hidden"
    >
      <div aria-hidden data-speed="0.7" className="absolute -top-32 left-1/2 -translate-x-1/2 w-[820px] h-[520px] rounded-full opacity-40 blur-3xl"
           style={{ background: "radial-gradient(closest-side, rgba(212,163,115,0.35), transparent 70%)" }} />

      <div className="relative max-w-6xl mx-auto px-6 md:px-10 lg:px-14 text-center">
        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#D4A373]/15 text-[#D4A373] border border-[#D4A373]/40 text-[11px] tracking-[0.18em] uppercase font-bold">
          <Sparkles className="w-3 h-3" strokeWidth={2.5} />
          90-second product tour
        </span>
        <h2 className="font-display mt-6 text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-white leading-[1.1]">
          See Aurora end-to-end <span className="italic text-[#D4A373]">in a minute and a half</span>.
        </h2>
        <p className="mt-5 text-lg text-white/65 leading-relaxed max-w-2xl mx-auto">
          Walk through the daily dashboard, no-show analytics, A/R clarity and team
          collaboration — with real clinic numbers.
        </p>

        <div className="mt-12 max-w-5xl mx-auto">
          <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-black/40 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.6)]">
            {playing ? (
              <div className="aspect-video bg-black grid place-items-center text-white/60 text-sm">
                <div className="text-center px-8">
                  <p>Your walkthrough video will play here.</p>
                  <p className="mt-2 text-xs text-white/40">
                    Replace <code className="font-mono bg-white/10 px-1.5 py-0.5 rounded">/public/video/walkthrough.mp4</code> or paste a Loom/YouTube embed URL.
                  </p>
                </div>
              </div>
            ) : (
              <button
                data-testid="video-play"
                onClick={() => setPlaying(true)}
                className="group block w-full aspect-video relative bg-gradient-to-br from-[#0a3a26] via-[#073122] to-[#031c14]"
                aria-label="Play product walkthrough"
              >
                {/* Faux dashboard poster */}
                <div aria-hidden className="absolute inset-x-12 top-12 bottom-20 rounded-xl bg-white/[0.04] border border-white/10 overflow-hidden grid grid-cols-4 grid-rows-3 gap-3 p-5">
                  {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="rounded-lg bg-white/[0.06] border border-white/10 p-2">
                      <div className="h-1.5 w-12 rounded-full bg-[#D4A373]/40" />
                      <div className="mt-2 h-4 w-16 rounded bg-white/[0.10]" />
                    </div>
                  ))}
                  <div className="col-span-3 row-span-2 rounded-lg bg-white/[0.06] border border-white/10 p-2 relative">
                    <svg viewBox="0 0 300 100" className="absolute inset-3 w-[calc(100%-1.5rem)] h-[calc(100%-1.5rem)]" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="vid-g" x1="0" x2="0" y1="0" y2="1">
                          <stop offset="0%" stopColor="#D4A373" stopOpacity="0.5" />
                          <stop offset="100%" stopColor="#D4A373" stopOpacity="0" />
                        </linearGradient>
                      </defs>
                      <path d="M0,75 C40,60 60,40 90,45 C120,50 140,20 175,28 C210,36 235,55 270,40 L300,30 L300,100 L0,100 Z" fill="url(#vid-g)" />
                      <path d="M0,75 C40,60 60,40 90,45 C120,50 140,20 175,28 C210,36 235,55 270,40 L300,30" fill="none" stroke="#D4A373" strokeWidth="1.5" />
                    </svg>
                  </div>
                  <div className="row-span-2 rounded-lg bg-white/[0.06] border border-white/10 p-2 space-y-1.5">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div key={i} className="h-3 rounded bg-white/[0.10]" style={{ width: `${50 + (i * 7) % 40}%` }} />
                    ))}
                  </div>
                </div>

                {/* Play button */}
                <div className="absolute inset-0 grid place-items-center">
                  <div className="w-20 h-20 rounded-full bg-[#D4A373] text-[#023020] grid place-items-center shadow-[0_20px_50px_rgba(212,163,115,0.45)] group-hover:scale-110 transition-transform duration-500">
                    <Play className="w-8 h-8 ml-1" fill="#023020" strokeWidth={0} />
                  </div>
                </div>

                {/* Bottom info */}
                <div className="absolute inset-x-0 bottom-0 p-5 flex items-center justify-between text-white/80 text-xs">
                  <span className="inline-flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#D4A373] animate-pulse" />
                    Live demo · 1:32
                  </span>
                  <span className="text-[#D4A373] font-medium">Watch tour →</span>
                </div>
              </button>
            )}
          </div>
        </div>

        <p className="mt-8 text-sm text-white/55">
          Prefer a personal walkthrough? <a href="#pricing" className="text-[#D4A373] underline-offset-4 hover:underline">Book a 20-minute demo</a>.
        </p>
      </div>
    </section>
  );
}
