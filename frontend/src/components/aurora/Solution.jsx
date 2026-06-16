import React from "react";
import { Eye, CalendarX, Wallet } from "lucide-react";

const CARDS = [
  {
    icon: Eye,
    title: "See today in one glance",
    body: "Live KPIs for revenue, appointments, new patients and chair utilization — refreshed every minute.",
  },
  {
    icon: CalendarX,
    title: "Stop losing money to no-shows",
    body: "Track no-show rate by dentist, clinic and weekday, and act before patterns turn into losses.",
  },
  {
    icon: Wallet,
    title: "Get paid faster",
    body: "A clear view of overdue invoices, aging buckets and collections status — no more spreadsheet archaeology.",
  },
];

export default function Solution() {
  return (
    <section data-testid="solution-section" className="py-24 md:py-32 bg-white border-y border-[#E5E7E2]/70">
      <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-14">
        <div className="max-w-3xl">
          <span className="text-[11px] tracking-[0.24em] uppercase font-bold text-[#D4A373]">The Solution</span>
          <h2 className="font-display mt-4 text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-[#023020] leading-[1.1]">
            One command center for your clinic.
          </h2>
          <p className="mt-5 text-lg text-[#023020]/70 leading-relaxed">
            Aurora is a live operations and analytics dashboard built specifically for dental
            practices — so owners, dentists and reception finally see the same numbers.
          </p>
        </div>

        <div className="mt-14 grid md:grid-cols-3 gap-6">
          {CARDS.map(({ icon: Icon, title, body }, i) => (
            <div
              key={title}
              data-testid={`solution-card-${i}`}
              className="group relative bg-[#FBFBF9] rounded-3xl border border-[#E5E7E2] p-8 md:p-9 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_20px_50px_rgba(2,48,32,0.10)] hover:border-[#D4A373]/60"
            >
              <div className="w-12 h-12 rounded-2xl bg-[#023020] grid place-items-center text-white relative">
                <Icon className="w-5 h-5" strokeWidth={1.75} />
                <span className="absolute -top-1.5 -right-1.5 w-3 h-3 rounded-full bg-[#D4A373]" />
              </div>
              <h3 className="font-display mt-6 text-xl font-medium text-[#023020]">{title}</h3>
              <p className="mt-3 text-[#023020]/65 leading-relaxed">{body}</p>
              <span aria-hidden className="absolute bottom-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-[#D4A373]/0 to-transparent group-hover:via-[#D4A373]/70 transition-all duration-500" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
