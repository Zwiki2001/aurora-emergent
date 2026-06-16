import React from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const QA = [
  {
    q: "Will this work with my existing dental software?",
    a: "Yes. Aurora connects to most modern practice-management systems (Dentrix, Open Dental, Eaglesoft, Curve and more) via secure API integrations. If yours isn't on the list, just ask — we add new connectors monthly.",
  },
  {
    q: "Is my data secure?",
    a: "Always. Aurora is HIPAA-aligned, with end-to-end encryption in transit and at rest, SSO, role-based access, and full audit logs. Your data is yours — export or delete it at any time.",
  },
  {
    q: "How long does onboarding take?",
    a: "Most clinics are up and running the same afternoon. We connect your PMS, preconfigure your KPI templates and walk your team through the dashboards in a 30-minute kickoff call.",
  },
  {
    q: "Can I switch plans later?",
    a: "Of course. You can upgrade or downgrade at any time from your billing settings — changes prorate automatically and there's no lock-in.",
  },
  {
    q: "Do you offer discounts for multiple locations?",
    a: "Yes. The Custom Group plan is tailored for multi-location groups and DSOs, with roll-up reporting, custom KPIs and dedicated success management. Talk to us for pricing.",
  },
  {
    q: "What happens after the 14-day free trial?",
    a: "You'll get a friendly reminder before the trial ends. No surprise charges — if you don't add a payment method, your account simply pauses and your data stays safe for 30 days.",
  },
];

export default function FAQ() {
  return (
    <section id="faq" data-testid="faq-section" className="py-24 md:py-32 bg-white border-y border-[#E5E7E2]/70">
      <div className="max-w-3xl mx-auto px-6 md:px-10">
        <div className="text-center">
          <span className="text-[11px] tracking-[0.24em] uppercase font-bold text-[#D4A373]">FAQ</span>
          <h2 className="font-display mt-4 text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-[#023020] leading-[1.1]">
            Questions clinic owners ask us.
          </h2>
        </div>

        <Accordion type="single" collapsible className="mt-12 w-full">
          {QA.map((item, i) => (
            <AccordionItem
              key={i}
              value={`faq-${i}`}
              data-testid={`faq-item-${i}`}
              className="border-b border-[#E5E7E2] last:border-0"
            >
              <AccordionTrigger className="text-left py-6 font-display text-lg font-medium text-[#023020] hover:no-underline hover:text-[#9C7240] [&[data-state=open]]:text-[#023020] [&>svg]:text-[#D4A373]">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="text-[#023020]/70 text-base leading-relaxed pb-6 pr-6">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
