import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import { useLeadDialog } from "./LeadDialog";
import DashboardMockup from "./mockups/DashboardMockup";

export default function Hero() {
  const { open } = useLeadDialog();

  return (
    <section id="top" data-testid="hero-section" className="relative overflow-hidden pt-16 md:pt-24 pb-20 md:pb-28">
      {/* Background subtle gradient blob — slower scroll for depth */}
      <div aria-hidden data-speed="0.6" className="absolute inset-x-0 -top-32 h-[520px] pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[520px] rounded-full opacity-40 blur-3xl"
             style={{ background: "radial-gradient(closest-side, rgba(212,163,115,0.28), transparent 70%)" }} />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 md:px-10 lg:px-14 grid lg:grid-cols-12 gap-12 items-center">
        <div data-lag="0.12" className="lg:col-span-6 aurora-fade-up">
          <span
            data-testid="hero-pill"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#D4A373]/12 text-[#9C7240] border border-[#D4A373]/40 text-[11px] tracking-[0.18em] uppercase font-bold"
          >
            <Sparkles className="w-3 h-3" strokeWidth={2.5} />
            Built for modern dental clinics
          </span>

          <h1
            data-testid="hero-headline"
            className="font-display mt-7 text-[2.5rem] sm:text-5xl lg:text-[3.75rem] leading-[1.05] font-medium tracking-tight text-[#023020]"
          >
            Run your entire dental clinic from
            <span className="relative inline-block px-1 mx-1">
              <span className="relative z-10">one live</span>
              <span aria-hidden className="absolute inset-x-0 bottom-1.5 h-3 bg-[#D4A373]/35 -z-0 rounded" />
            </span>
            dashboard.
          </h1>

          <p data-testid="hero-subhead" className="mt-6 text-lg leading-relaxed text-[#023020]/70 max-w-xl">
            Aurora turns your appointments, invoices and chair time into clear insights so
            you grow revenue without guessing.
          </p>

          <div className="mt-9 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <Button
              data-testid="hero-trial-btn"
              onClick={() => open({ intent: "trial" })}
              className="group h-12 rounded-full bg-[#023020] hover:bg-[#023020]/90 text-white px-7 font-medium shadow-sm hover:shadow-lg transition-all"
            >
              Start free 14-day trial
              <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button
              data-testid="hero-demo-btn"
              variant="ghost"
              onClick={() => open({ intent: "demo" })}
              className="h-12 rounded-full text-[#023020] hover:bg-[#023020]/5 px-5 font-medium underline-offset-4 hover:underline decoration-[#D4A373]"
            >
              Book a 20-minute demo
            </Button>
          </div>

          <div className="mt-4">
            <a
              href="/dashboard"
              data-testid="hero-view-demo-link"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#9C7240] hover:text-[#023020] underline-offset-4 hover:underline decoration-[#D4A373]"
            >
              Or explore the live demo dashboard
              <span aria-hidden>→</span>
            </a>
          </div>

          <p className="mt-5 text-sm text-[#023020]/55">
            No credit card required. Setup in under 1 hour.
          </p>
        </div>

        <div data-speed="1.08" className="lg:col-span-6 relative aurora-fade-up" style={{ animationDelay: "0.2s" }}>
          <DashboardMockup />
        </div>
      </div>
    </section>
  );
}
