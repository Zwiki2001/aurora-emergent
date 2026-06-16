import React from "react";
import { Check } from "lucide-react";
import LaptopFrame from "./mockups/LaptopFrame";
import TabletFrame from "./mockups/TabletFrame";

const FEATURES = [
  {
    id: "daily",
    eyebrow: "01 — Daily ops",
    title: "Smart daily dashboard",
    bullets: [
      "Agenda-style view of today's appointments with live status.",
      "KPI tiles for revenue, no-shows, new patients and utilization.",
      "Filters by clinic, dentist and date range.",
    ],
    image: "/generated/feature-1-daily.png",
    frame: "laptop",
  },
  {
    id: "performance",
    eyebrow: "02 — People",
    title: "Performance by dentist and clinic",
    bullets: [
      "Scorecards for each dentist and location.",
      "Compare production, no-show rate and chair usage side by side.",
      "Drill from group overview into any single provider in seconds.",
    ],
    image: "/generated/feature-2-performance.png",
    frame: "tablet",
  },
  {
    id: "revenue",
    eyebrow: "03 — Money",
    title: "Revenue & collections clarity",
    bullets: [
      "Track billed vs collected in real time.",
      "Instantly see overdue amounts and aging buckets.",
      "Spot leaks before they turn into write-offs.",
    ],
    image: "/generated/feature-3-revenue.png",
    frame: "laptop",
  },
  {
    id: "access",
    eyebrow: "04 — Access",
    title: "Role-based access for the whole team",
    bullets: [
      "Owners see everything.",
      "Dentists see their own schedule and performance.",
      "Reception manages appointments and payments without touching settings.",
    ],
    image: "/generated/feature-4-access.png",
    frame: "tablet",
  },
];

function FeatureRow({ feature, index }) {
  const reversed = index % 2 === 1;
  const Frame = feature.frame === "laptop" ? LaptopFrame : TabletFrame;
  return (
    <div
      data-testid={`feature-row-${feature.id}`}
      className={`grid lg:grid-cols-12 gap-10 lg:gap-16 items-center`}
    >
      <div className={`lg:col-span-5 ${reversed ? "lg:order-2" : ""}`}>
        <span className="text-[11px] tracking-[0.24em] uppercase font-bold text-[#D4A373]">
          {feature.eyebrow}
        </span>
        <h3 className="font-display mt-4 text-3xl lg:text-4xl font-medium tracking-tight text-[#023020] leading-[1.1]">
          {feature.title}
        </h3>
        <ul className="mt-7 space-y-4">
          {feature.bullets.map((b, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="mt-1 grid place-items-center w-5 h-5 rounded-full bg-[#023020] text-white">
                <Check className="w-3 h-3" strokeWidth={3} />
              </span>
              <span className="text-[#023020]/80 leading-relaxed">{b}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className={`lg:col-span-7 ${reversed ? "lg:order-1" : ""}`}>
        <div className="relative">
          <div aria-hidden className="absolute -inset-6 rounded-[3rem] -z-10"
               style={{ background: "radial-gradient(closest-side, rgba(212,163,115,0.18), transparent 70%)" }} />
          <Frame src={feature.image} alt={feature.title} />
        </div>
      </div>
    </div>
  );
}

export default function Features() {
  return (
    <section id="features" data-testid="features-section" className="py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-14">
        <div className="max-w-3xl mb-20">
          <span className="text-[11px] tracking-[0.24em] uppercase font-bold text-[#D4A373]">Features</span>
          <h2 className="font-display mt-4 text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-[#023020] leading-[1.1]">
            Every number that runs your clinic — in one place.
          </h2>
        </div>
        <div className="space-y-24 lg:space-y-32">
          {FEATURES.map((f, i) => (
            <FeatureRow key={f.id} feature={f} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
