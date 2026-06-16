import React, { useMemo, useState } from "react";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { ArrowRight, TrendingDown, TrendingUp } from "lucide-react";
import { useLeadDialog } from "./LeadDialog";

const fmt = (n) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(Math.max(0, Math.round(n)));

const FIELDS = [
  { key: "chairs", label: "Chairs", min: 1, max: 12, step: 1, suffix: "" },
  { key: "apptsPerChair", label: "Appointments per chair · per day", min: 4, max: 14, step: 1, suffix: "" },
  { key: "daysOpen", label: "Operating days per week", min: 3, max: 6, step: 1, suffix: "" },
  { key: "ticket", label: "Average appointment value", min: 80, max: 600, step: 10, prefix: "$" },
  { key: "noShowRate", label: "Current no-show rate", min: 2, max: 22, step: 0.5, suffix: "%" },
];

const DEFAULTS = {
  chairs: 3,
  apptsPerChair: 8,
  daysOpen: 5,
  ticket: 220,
  noShowRate: 9.5,
};

// Aurora's typical no-show reduction
const REDUCTION = 0.35;

export default function RoiCalculator() {
  const [v, setV] = useState(DEFAULTS);
  const { open } = useLeadDialog();

  const m = useMemo(() => {
    const apptsPerWeek = v.chairs * v.apptsPerChair * v.daysOpen;
    const apptsPerYear = apptsPerWeek * 50;
    const noShowsYear = apptsPerYear * (v.noShowRate / 100);
    const leakYear = noShowsYear * v.ticket;
    const recovered = leakYear * REDUCTION;
    const newRate = v.noShowRate * (1 - REDUCTION);
    return {
      apptsPerWeek,
      apptsPerYear: Math.round(apptsPerYear),
      noShowsYear: Math.round(noShowsYear),
      leakYear,
      recovered,
      newRate,
    };
  }, [v]);

  return (
    <section
      id="roi"
      data-testid="roi-section"
      className="py-24 md:py-32 bg-white border-y border-[#E5E7E2]/70"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-14">
        <div className="max-w-3xl mb-12">
          <span className="text-[11px] tracking-[0.24em] uppercase font-bold text-[#D4A373]">
            ROI calculator
          </span>
          <h2 className="font-display mt-4 text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-[#023020] leading-[1.1]">
            How much are no-shows quietly costing you?
          </h2>
          <p className="mt-5 text-lg text-[#023020]/70 leading-relaxed">
            Adjust the sliders to match your clinic. We&apos;ll show what no-shows likely
            cost you per year — and what Aurora could recover.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Sliders */}
          <div data-testid="roi-inputs" className="lg:col-span-7 bg-[#FBFBF9] rounded-3xl border border-[#E5E7E2] p-7 lg:p-9 space-y-7">
            {FIELDS.map((f) => (
              <div key={f.key} data-testid={`roi-input-${f.key}`}>
                <div className="flex items-baseline justify-between mb-3">
                  <label className="text-sm font-medium text-[#023020]">{f.label}</label>
                  <span className="font-display text-xl font-medium text-[#023020] tabular-nums">
                    {f.prefix ?? ""}{v[f.key]}{f.suffix ?? ""}
                  </span>
                </div>
                <Slider
                  data-testid={`roi-slider-${f.key}`}
                  min={f.min}
                  max={f.max}
                  step={f.step}
                  value={[v[f.key]]}
                  onValueChange={([next]) => setV((s) => ({ ...s, [f.key]: next }))}
                  className="[&_[role=slider]]:bg-[#023020] [&_[role=slider]]:border-[#D4A373] [&_[role=slider]]:shadow-md [&>span:first-child]:bg-[#E5E7E2] [&>span:first-child>span]:bg-[#023020]"
                />
                <div className="flex justify-between mt-1.5 text-[10px] uppercase tracking-wider text-[#023020]/45">
                  <span>{f.prefix ?? ""}{f.min}{f.suffix ?? ""}</span>
                  <span>{f.prefix ?? ""}{f.max}{f.suffix ?? ""}</span>
                </div>
              </div>
            ))}
            <p className="text-xs text-[#023020]/55 pt-1">
              Based on {m.apptsPerWeek.toLocaleString()} appointments / week · {m.apptsPerYear.toLocaleString()} / year.
            </p>
          </div>

          {/* Result panel */}
          <div data-testid="roi-result" className="lg:col-span-5 space-y-4 lg:sticky lg:top-28">
            <div className="rounded-3xl p-7 lg:p-8 bg-[#023020] text-white relative overflow-hidden">
              <div aria-hidden className="absolute -top-12 -right-12 w-48 h-48 rounded-full opacity-60"
                   style={{ background: "radial-gradient(closest-side, rgba(212,163,115,0.35), transparent 70%)" }} />
              <div className="relative">
                <p className="text-[10px] tracking-[0.24em] uppercase font-bold text-[#D4A373]">
                  Estimated annual no-show leak
                </p>
                <div className="mt-3 font-display text-5xl lg:text-6xl font-medium tabular-nums tracking-tight">
                  {fmt(m.leakYear)}
                </div>
                <div className="mt-2 flex items-center gap-2 text-white/65 text-sm">
                  <TrendingDown className="w-4 h-4 text-rose-300" />
                  <span>~{m.noShowsYear.toLocaleString()} empty chairs / year</span>
                </div>

                <div className="mt-7 pt-6 border-t border-white/15">
                  <p className="text-[10px] tracking-[0.24em] uppercase font-bold text-[#D4A373]">
                    Aurora could recover
                  </p>
                  <div className="mt-2 flex items-baseline gap-3">
                    <span className="font-display text-4xl font-medium text-white tabular-nums">
                      {fmt(m.recovered)}
                    </span>
                    <span className="text-sm text-white/55">/ year</span>
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-emerald-300 text-sm">
                    <TrendingUp className="w-4 h-4" />
                    <span>No-show rate · {v.noShowRate.toFixed(1)}% → {m.newRate.toFixed(1)}%</span>
                  </div>
                </div>

                <Button
                  data-testid="roi-cta"
                  onClick={() => open({ intent: "trial" })}
                  className="mt-7 w-full h-12 rounded-full bg-[#D4A373] hover:bg-[#D4A373]/90 text-[#023020] font-semibold shadow-md hover:shadow-xl transition-all"
                >
                  See this with your clinic&apos;s data
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
                <p className="mt-3 text-center text-[11px] text-white/45">
                  Modeled on Aurora&apos;s typical 35% no-show reduction across early clinics.
                </p>
              </div>
            </div>

            <div className="rounded-2xl p-5 bg-[#D4A373]/10 border border-[#D4A373]/30 text-[13px] leading-relaxed text-[#9C7240]">
              That&apos;s roughly{" "}
              <span className="font-semibold text-[#023020]">
                {fmt(m.recovered / 12)}
              </span>{" "}
              extra per month — about {Math.round((m.recovered / 12) / 499)}× the cost of Growing Practice.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
