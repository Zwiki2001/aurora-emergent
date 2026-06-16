import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { useLeadDialog } from "./LeadDialog";

export default function FinalCTA() {
  const { open } = useLeadDialog();
  return (
    <section data-testid="final-cta-section" className="relative py-24 md:py-32">
      {/* Pale gold gradient top edge */}
      <div aria-hidden className="absolute inset-x-0 top-0 h-px aurora-gold-line" />
      <div aria-hidden className="absolute inset-x-0 top-0 h-32 pointer-events-none"
           style={{ background: "linear-gradient(180deg, rgba(212,163,115,0.18) 0%, rgba(212,163,115,0) 100%)" }} />

      <div className="relative max-w-4xl mx-auto px-6 md:px-10 text-center">
        <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-[#023020] leading-[1.1]">
          Ready to see your clinic&apos;s numbers come alive?
        </h2>
        <p className="mt-6 text-lg text-[#023020]/70 leading-relaxed max-w-2xl mx-auto">
          In 14 days you can know exactly which chairs, providers and days are driving your
          growth — and which ones are quietly costing you.
        </p>

        <div className="mt-10 inline-flex flex-col items-center gap-4">
          <Button
            data-testid="final-trial-btn"
            onClick={() => open({ intent: "trial" })}
            className="group h-13 rounded-full bg-[#023020] hover:bg-[#023020]/90 text-white px-8 py-4 font-medium text-base shadow-md hover:shadow-xl transition-all"
          >
            Start free 14-day trial
            <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Button>
          <button
            data-testid="final-demo-link"
            onClick={() => open({ intent: "demo" })}
            className="text-sm text-[#023020]/65 hover:text-[#023020] underline-offset-4 hover:underline decoration-[#D4A373]"
          >
            Prefer a walkthrough? Book a demo.
          </button>
        </div>
      </div>
    </section>
  );
}
