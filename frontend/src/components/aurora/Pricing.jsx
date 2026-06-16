import React from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLeadDialog } from "./LeadDialog";

const PLANS = [
  {
    id: "launch",
    name: "Clinic Launch",
    price: "$299",
    suffix: "/ month",
    desc: "For single clinics getting started with analytics.",
    features: [
      "1 clinic location",
      "Up to 3 providers",
      "Core dashboards (appointments, revenue, invoices)",
      "Email support",
    ],
    cta: "Start with Clinic Launch",
    intent: "trial",
    highlight: false,
  },
  {
    id: "growing",
    name: "Growing Practice",
    price: "$499",
    suffix: "/ month",
    desc: "For growing clinics that want deeper visibility.",
    features: [
      "Everything in Clinic Launch",
      "Dentist performance & chair utilization dashboards",
      "No-show and cancellation analytics",
      "Priority support",
    ],
    cta: "Choose Growing Practice",
    intent: "trial",
    highlight: true,
  },
  {
    id: "enterprise",
    name: "Enterprise Suite",
    price: "$699",
    suffix: "/ month",
    desc: "For busy clinics that need advanced control.",
    features: [
      "Everything in Growing Practice",
      "Advanced collections & A/R analytics",
      "Role-based permissions and granular access",
      "Onboarding call with our team",
    ],
    cta: "Talk to sales",
    intent: "sales",
    highlight: false,
  },
  {
    id: "custom",
    name: "Custom Group",
    price: "Custom",
    suffix: "",
    desc: "For multi-location groups and DSOs.",
    features: [
      "Multi-clinic roll-up reporting",
      "Custom KPIs and dashboards",
      "Dedicated success manager",
    ],
    cta: "Request custom offer",
    intent: "custom",
    highlight: false,
  },
];

export default function Pricing() {
  const { open } = useLeadDialog();

  return (
    <section id="pricing" data-testid="pricing-section" className="py-24 md:py-32">
      <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-14">
        <div className="max-w-3xl">
          <span className="text-[11px] tracking-[0.24em] uppercase font-bold text-[#D4A373]">Pricing</span>
          <h2 className="font-display mt-4 text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-[#023020] leading-[1.1]">
            Simple plans for serious clinics.
          </h2>
          <p className="mt-5 text-lg text-[#023020]/70 leading-relaxed">
            Choose the plan that matches your stage — upgrade as you grow.
          </p>
        </div>

        <div className="mt-14 grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {PLANS.map((p) => (
            <article
              key={p.id}
              data-testid={`plan-${p.id}`}
              className={`relative flex flex-col rounded-3xl p-7 lg:p-8 transition-all duration-500 ${
                p.highlight
                  ? "bg-white border-2 border-[#D4A373] shadow-[0_30px_60px_-20px_rgba(212,163,115,0.45)] lg:-translate-y-3"
                  : "bg-white border border-[#E5E7E2] hover:border-[#D4A373]/50 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(2,48,32,0.08)]"
              }`}
            >
              {p.highlight && (
                <span
                  data-testid="most-popular-badge"
                  className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[#D4A373] text-[#023020] text-[10px] tracking-[0.22em] uppercase font-bold shadow-sm"
                >
                  Most popular
                </span>
              )}

              <h3 className="font-display text-xl font-medium text-[#023020]">{p.name}</h3>
              <p className="mt-1.5 text-sm text-[#023020]/60 min-h-[40px]">{p.desc}</p>

              <div className="mt-6 flex items-baseline gap-1.5">
                <span className="font-display text-4xl lg:text-5xl font-medium text-[#023020] tracking-tight">
                  {p.price}
                </span>
                {p.suffix && <span className="text-sm text-[#023020]/55">{p.suffix}</span>}
              </div>

              <ul className="mt-7 space-y-3.5 flex-1">
                {p.features.map((f, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-[15px]">
                    <Check className="mt-0.5 w-4 h-4 text-[#D4A373] flex-shrink-0" strokeWidth={2.5} />
                    <span className="text-[#023020]/80 leading-snug">{f}</span>
                  </li>
                ))}
              </ul>

              <Button
                data-testid={`plan-${p.id}-cta`}
                onClick={() => open({ intent: p.intent, plan: p.name })}
                className={`mt-8 h-11 rounded-full font-medium transition-all ${
                  p.highlight
                    ? "bg-[#023020] hover:bg-[#023020]/90 text-white shadow-sm hover:shadow-md"
                    : "bg-white border border-[#023020]/15 hover:border-[#023020] text-[#023020] hover:bg-[#023020]/[0.03]"
                }`}
              >
                {p.cta}
              </Button>
            </article>
          ))}
        </div>

        <p className="mt-10 text-center text-sm text-[#023020]/55">
          14-day free trial on Clinic Launch and Growing Practice. Cancel anytime.
        </p>
      </div>
    </section>
  );
}
