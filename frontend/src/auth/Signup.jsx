import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthShell from "./AuthShell";
import { useAuth, formatApiError } from "./AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowRight, Check } from "lucide-react";

const BENEFITS = [
  "Free 14-day trial of Growing Practice",
  "No credit card required",
  "Cancel anytime",
];

export default function Signup() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      nav("/dashboard", { replace: true });
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Create your Aurora workspace."
      subtitle="One account. Every clinic. Live insights from day one."
      footer={
        <span>
          Already have an account?{" "}
          <Link to="/login" data-testid="link-to-login" className="font-medium text-[#023020] hover:text-[#9C7240] underline-offset-4 hover:underline decoration-[#D4A373]">
            Sign in
          </Link>
        </span>
      }
    >
      <form onSubmit={submit} data-testid="signup-form" className="space-y-5">
        <div className="space-y-1.5">
          <Label htmlFor="name" className="text-xs uppercase tracking-wider text-[#023020]/70">Full name</Label>
          <Input
            id="name" data-testid="signup-name" required minLength={1}
            value={form.name}
            onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
            placeholder="Dr. Jane Patel"
            className="bg-white border-[#E5E7E2] focus-visible:ring-[#D4A373] rounded-xl h-12"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-xs uppercase tracking-wider text-[#023020]/70">Work email</Label>
          <Input
            id="email" data-testid="signup-email" type="email" autoComplete="email" required
            value={form.email}
            onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))}
            placeholder="jane@clinic.com"
            className="bg-white border-[#E5E7E2] focus-visible:ring-[#D4A373] rounded-xl h-12"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password" className="text-xs uppercase tracking-wider text-[#023020]/70">Password</Label>
          <Input
            id="password" data-testid="signup-password" type="password"
            autoComplete="new-password" required minLength={8}
            value={form.password}
            onChange={(e) => setForm((s) => ({ ...s, password: e.target.value }))}
            placeholder="At least 8 characters"
            className="bg-white border-[#E5E7E2] focus-visible:ring-[#D4A373] rounded-xl h-12"
          />
        </div>

        {error && (
          <div data-testid="signup-error" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <Button
          type="submit" data-testid="signup-submit" disabled={loading}
          className="group w-full h-12 rounded-full bg-[#023020] hover:bg-[#023020]/90 text-white font-medium shadow-sm hover:shadow-md transition-all"
        >
          {loading ? "Creating workspace…" : (
            <>Create my workspace <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" /></>
          )}
        </Button>

        <ul className="pt-3 space-y-2">
          {BENEFITS.map((b) => (
            <li key={b} className="flex items-center gap-2.5 text-sm text-[#023020]/75">
              <span className="w-4 h-4 rounded-full bg-[#D4A373]/20 grid place-items-center">
                <Check className="w-2.5 h-2.5 text-[#9C7240]" strokeWidth={3} />
              </span>
              {b}
            </li>
          ))}
        </ul>
      </form>
    </AuthShell>
  );
}
