import React from "react";
import { Check } from "lucide-react";
import PainIllustration from "./mockups/PainIllustration";

const BULLETS = [
  "No-shows quietly cost you thousands every year.",
  "Overdue invoices hide inside spreadsheets no one opens.",
  "You only see what really happened at the end of the month — when it's too late.",
];

export default function Problem() {
  return (
    <section data-testid="problem-section" className="py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-14 grid lg:grid-cols-12 gap-12 lg:gap-20 items-center">
        <div className="lg:col-span-6">
          <span className="text-[11px] tracking-[0.24em] uppercase font-bold text-[#D4A373]">
            The Problem
          </span>
          <h2 className="font-display mt-4 text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-[#023020] leading-[1.1]">
            Your clinic data is everywhere.
            <br />
            Your insights are <span className="italic text-[#9C7240]">nowhere</span>.
          </h2>
          <p className="mt-6 text-lg text-[#023020]/70 leading-relaxed max-w-xl">
            Appointments live in one system, billing in another, KPIs in spreadsheets — and
            the picture only becomes clear once the month is over.
          </p>
          <ul className="mt-10 space-y-5">
            {BULLETS.map((b, i) => (
              <li key={i} data-testid={`problem-bullet-${i}`} className="flex items-start gap-4">
                <span className="mt-1 grid place-items-center w-6 h-6 rounded-full bg-[#D4A373]/15 border border-[#D4A373]/40">
                  <Check className="w-3.5 h-3.5 text-[#9C7240]" strokeWidth={3} />
                </span>
                <span className="text-[#023020]/85 text-base sm:text-lg leading-relaxed">{b}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-6">
          <PainIllustration />
        </div>
      </div>
    </section>
  );
}
