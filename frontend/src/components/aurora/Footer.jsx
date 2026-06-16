import React from "react";

const COLS = [
  {
    title: "Product",
    links: ["Features", "Pricing", "How it works", "FAQ"],
  },
  {
    title: "Company",
    links: ["About", "Customers", "Careers", "Press"],
  },
  {
    title: "Resources",
    links: ["Blog", "Help center", "API docs", "Status"],
  },
  {
    title: "Legal",
    links: ["Privacy", "Terms", "HIPAA", "Security"],
  },
];

export default function Footer() {
  return (
    <footer data-testid="footer" className="bg-[#023020] text-white/75">
      <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-14 py-16 md:py-20 grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4">
          <div className="flex items-center gap-2">
            <span className="relative inline-block w-9 h-9 rounded-full bg-white/10 grid place-items-center">
              <span className="block w-2.5 h-2.5 rounded-full bg-[#D4A373]" />
            </span>
            <span className="font-display text-2xl font-medium tracking-tight text-white">Aurora</span>
          </div>
          <p className="mt-5 text-white/55 leading-relaxed max-w-sm">
            The live operations and analytics platform built for modern dental clinics.
          </p>
          <p className="mt-8 text-xs text-white/40">
            © {new Date().getFullYear()} Aurora Dental Systems. All rights reserved.
          </p>
        </div>
        <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
          {COLS.map((c) => (
            <div key={c.title}>
              <p className="text-[11px] tracking-[0.22em] uppercase font-bold text-[#D4A373]">
                {c.title}
              </p>
              <ul className="mt-4 space-y-2.5">
                {c.links.map((l) => (
                  <li key={l}>
                    <a
                      href="#"
                      data-testid={`footer-link-${l.toLowerCase().replace(/\s+/g, "-")}`}
                      className="text-sm text-white/65 hover:text-white transition-colors"
                    >
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </footer>
  );
}
