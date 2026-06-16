import React, { useEffect, useState } from "react";
import { X, Sparkles, ArrowRight } from "lucide-react";
import { useLeadDialog } from "@/components/aurora/LeadDialog";

const STORAGE_KEY = "aurora-demo-prompt-dismissed";
const DELAY_MS = 45 * 1000;

export default function DemoLeadPrompt() {
  const [show, setShow] = useState(false);
  const { open } = useLeadDialog();

  useEffect(() => {
    if (sessionStorage.getItem(STORAGE_KEY)) return;
    const t = setTimeout(() => setShow(true), DELAY_MS);
    return () => clearTimeout(t);
  }, []);

  const dismiss = () => {
    sessionStorage.setItem(STORAGE_KEY, "1");
    setShow(false);
  };

  const handleCta = () => {
    open({ intent: "trial" });
    dismiss();
  };

  return (
    <div
      data-testid="demo-lead-prompt"
      aria-hidden={!show}
      className={`fixed bottom-6 right-6 z-40 w-[min(92vw,360px)] transition-all duration-700 ${
        show ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6 pointer-events-none"
      }`}
    >
      <div className="relative rounded-2xl bg-white border border-[#E5E7E2] shadow-[0_25px_60px_-15px_rgba(2,48,32,0.30)] p-5 pr-4 overflow-hidden">
        <button
          onClick={dismiss}
          data-testid="demo-lead-dismiss"
          aria-label="Dismiss"
          className="absolute top-3 right-3 w-7 h-7 rounded-full grid place-items-center text-[#023020]/55 hover:text-[#023020] hover:bg-[#023020]/5 transition"
        >
          <X className="w-3.5 h-3.5" />
        </button>

        <div aria-hidden className="absolute -top-10 -left-10 w-32 h-32 rounded-full opacity-40 pointer-events-none"
             style={{ background: "radial-gradient(closest-side, rgba(212,163,115,0.4), transparent 70%)" }} />

        <div className="relative">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#D4A373]/15 text-[#9C7240] text-[10px] tracking-[0.18em] uppercase font-bold">
            <Sparkles className="w-3 h-3" strokeWidth={2.5} />
            You&apos;re exploring the demo
          </span>
          <h4 className="font-display text-lg font-medium text-[#023020] mt-3 leading-snug">
            Want this view with your clinic&apos;s real numbers?
          </h4>
          <p className="text-sm text-[#023020]/65 mt-1.5 leading-relaxed">
            Spin up your own Aurora workspace in under an hour. Free for 14 days, no card.
          </p>
          <button
            onClick={handleCta}
            data-testid="demo-lead-cta"
            className="mt-4 group inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-[#023020] hover:bg-[#023020]/90 text-white text-sm font-medium shadow-sm hover:shadow-md transition-all"
          >
            Start free trial
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
}
