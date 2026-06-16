import React from "react";

const LOGOS = [
  "BrightSmile",
  "Nordent",
  "Lumen Dental",
  "Calyx Clinics",
  "Maple & Co",
  "Aspen Oral",
];

export default function SocialProof() {
  return (
    <section data-testid="social-proof" className="py-16 md:py-20 border-y border-[#E5E7E2]/70 bg-white/50">
      <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-14">
        <p className="text-center text-[11px] tracking-[0.24em] uppercase font-bold text-[#023020]/55">
          Trusted by ambitious dental clinics
        </p>
        <div className="mt-10 flex flex-wrap justify-center items-center gap-x-10 sm:gap-x-16 gap-y-6">
          {LOGOS.map((name, i) => (
            <span
              key={name}
              data-testid={`logo-${i}`}
              className="font-display text-xl sm:text-2xl tracking-tight text-[#023020]/40 hover:text-[#023020]/70 transition-colors"
              style={{ fontWeight: i % 2 === 0 ? 500 : 400, fontStyle: i === 3 ? "italic" : "normal" }}
            >
              {name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
