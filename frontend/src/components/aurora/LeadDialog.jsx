import React, { createContext, useContext, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const LeadDialogContext = createContext({ open: () => {} });

export const useLeadDialog = () => useContext(LeadDialogContext);

const INTENT_COPY = {
  trial: {
    title: "Start your free 14-day trial",
    description: "No credit card required. Setup in under 1 hour.",
    cta: "Start trial",
  },
  demo: {
    title: "Book a 20-minute demo",
    description: "We'll walk you through Aurora on your own clinic data.",
    cta: "Request demo",
  },
  sales: {
    title: "Talk to sales",
    description: "Tell us about your clinic and we'll tailor a plan.",
    cta: "Request a call",
  },
  custom: {
    title: "Request a custom offer",
    description: "For multi-location groups and DSOs.",
    cta: "Send request",
  },
};

export function LeadDialogProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [intent, setIntent] = useState("trial");
  const [plan, setPlan] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", clinic: "", message: "" });

  const open = ({ intent: i = "trial", plan: p = null } = {}) => {
    setIntent(i);
    setPlan(p);
    setForm({ name: "", email: "", clinic: "", message: "" });
    setIsOpen(true);
  };

  const handleChange = (k) => (e) => setForm((s) => ({ ...s, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      toast.error("Please add your name and email");
      return;
    }
    setSubmitting(true);
    try {
      await axios.post(`${API}/leads`, {
        name: form.name.trim(),
        email: form.email.trim(),
        clinic: form.clinic.trim() || null,
        message: form.message.trim() || null,
        intent,
        plan,
      });
      toast.success("Thanks! We'll reach out within one business day.");
      setIsOpen(false);
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong. Try again in a moment.");
    } finally {
      setSubmitting(false);
    }
  };

  const copy = INTENT_COPY[intent] ?? INTENT_COPY.trial;

  return (
    <LeadDialogContext.Provider value={{ open }}>
      {children}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent
          data-testid="lead-dialog"
          className="bg-white border border-[#E5E7E2] rounded-3xl p-8 sm:p-10 max-w-lg"
        >
          <DialogHeader className="space-y-3 text-left">
            <div className="inline-flex items-center gap-2 text-[10px] tracking-[0.22em] uppercase font-bold text-[#D4A373]">
              <span className="h-px w-6 bg-[#D4A373]" /> Aurora
            </div>
            <DialogTitle className="font-display text-3xl font-medium text-[#023020] leading-tight">
              {copy.title}
            </DialogTitle>
            <DialogDescription className="text-[#023020]/65 text-base">
              {copy.description}
              {plan ? <> · <span className="text-[#023020] font-medium">{plan}</span></> : null}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={submit} className="mt-2 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="lead-name" className="text-xs uppercase tracking-wider text-[#023020]/70">Full name</Label>
                <Input
                  data-testid="lead-name-input"
                  id="lead-name"
                  value={form.name}
                  onChange={handleChange("name")}
                  placeholder="Dr. Jane Patel"
                  className="bg-[#FBFBF9] border-[#E5E7E2] focus-visible:ring-[#D4A373] rounded-xl h-11"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lead-email" className="text-xs uppercase tracking-wider text-[#023020]/70">Work email</Label>
                <Input
                  data-testid="lead-email-input"
                  id="lead-email"
                  type="email"
                  value={form.email}
                  onChange={handleChange("email")}
                  placeholder="jane@clinic.com"
                  className="bg-[#FBFBF9] border-[#E5E7E2] focus-visible:ring-[#D4A373] rounded-xl h-11"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="lead-clinic" className="text-xs uppercase tracking-wider text-[#023020]/70">Clinic name <span className="opacity-50 normal-case">(optional)</span></Label>
              <Input
                data-testid="lead-clinic-input"
                id="lead-clinic"
                value={form.clinic}
                onChange={handleChange("clinic")}
                placeholder="Patel Family Dentistry"
                className="bg-[#FBFBF9] border-[#E5E7E2] focus-visible:ring-[#D4A373] rounded-xl h-11"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="lead-msg" className="text-xs uppercase tracking-wider text-[#023020]/70">Anything we should know? <span className="opacity-50 normal-case">(optional)</span></Label>
              <Textarea
                data-testid="lead-message-input"
                id="lead-msg"
                value={form.message}
                onChange={handleChange("message")}
                placeholder="Number of chairs, current software, biggest pain..."
                rows={3}
                className="bg-[#FBFBF9] border-[#E5E7E2] focus-visible:ring-[#D4A373] rounded-xl resize-none"
              />
            </div>

            <Button
              type="submit"
              data-testid="lead-submit-btn"
              disabled={submitting}
              className="w-full h-12 rounded-full bg-[#023020] hover:bg-[#023020]/90 text-white font-medium text-base shadow-sm hover:shadow-md transition-all"
            >
              {submitting ? "Sending..." : copy.cta}
            </Button>
            <p className="text-xs text-[#023020]/50 text-center pt-1">
              By submitting, you agree to receive a short follow-up from the Aurora team.
            </p>
          </form>
        </DialogContent>
      </Dialog>
    </LeadDialogContext.Provider>
  );
}
