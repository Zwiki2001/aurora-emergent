import React from "react";
import { PlugZap, Sliders, Users } from "lucide-react";

const STEPS = [
  {
    icon: PlugZap,
    title: "Connect your practice software",
    body: "We connect to your existing practice-management system and sync appointments, patients and billing data.",
  },
  {
    icon: Sliders,
    title: "Pick your KPIs",
    body: "Choose the KPIs that matter most for your clinic — from no-show rate to revenue per chair — and we preconfigure your dashboards.",
  },
  {
    icon: Users,
    title: "Invite your team",
    body: "Add owners, dentists and front desk with the right access so everyone finally sees the same numbers.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how" data-testid="how-section" className="py-24 md:py-32 bg-white border-y border-[#E5E7E2]/70">
      <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-14">
        <div className="max-w-3xl">
          <span className="text-[11px] tracking-[0.24em] uppercase font-bold text-[#D4A373]">How it works</span>
          <h2 className="font-display mt-4 text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-[#023020] leading-[1.1]">
            From signup to insights in a single afternoon.
          </h2>
        </div>

        <div className="mt-16 grid md:grid-cols-3 gap-x-8 gap-y-12 relative">
          {/* Connecting line */}
          <div aria-hidden className="hidden md:block absolute top-10 left-[16%] right-[16%] h-px bg-gradient-to-r from-[#D4A373]/0 via-[#D4A373]/60 to-[#D4A373]/0" />

          {STEPS.map(({ icon: Icon, title, body }, i) => (
            <div key={title} data-testid={`step-${i + 1}`} className="relative">
              <div className="flex items-center gap-4">
                <span className="relative w-14 h-14 rounded-2xl bg-[#FBFBF9] border border-[#E5E7E2] grid place-items-center">
                  <Icon className="w-5 h-5 text-[#023020]" strokeWidth={1.75} />
                </span>
                <span className="font-display text-5xl text-[#D4A373]/40 font-light tabular-nums">
                  0{i + 1}
                </span>
              </div>
              <h3 className="font-display mt-6 text-xl font-medium text-[#023020]">{title}</h3>
              <p className="mt-3 text-[#023020]/65 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
