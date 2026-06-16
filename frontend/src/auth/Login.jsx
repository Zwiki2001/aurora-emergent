import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthShell from "./AuthShell";
import { useAuth, formatApiError } from "./AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ArrowRight } from "lucide-react";

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(form.email.trim(), form.password);
      const dest = loc.state?.from || "/";
      nav(dest, { replace: true });
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back."
      subtitle="Sign in to open your Aurora workspace."
      footer={
        <span>
          New here?{" "}
          <Link to="/signup" data-testid="link-to-signup" className="font-medium text-[#023020] hover:text-[#9C7240] underline-offset-4 hover:underline decoration-[#D4A373]">
            Create an account
          </Link>
        </span>
      }
    >
      <form onSubmit={submit} data-testid="login-form" className="space-y-5">
        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-xs uppercase tracking-wider text-[#023020]/70">Email</Label>
          <Input
            id="email"
            data-testid="login-email"
            type="email"
            autoComplete="email"
            required
            value={form.email}
            onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))}
            placeholder="owner@aurora.app"
            className="bg-white border-[#E5E7E2] focus-visible:ring-[#D4A373] rounded-xl h-12"
          />
        </div>
        <div className="space-y-1.5">
          <div className="flex items-baseline justify-between">
            <Label htmlFor="password" className="text-xs uppercase tracking-wider text-[#023020]/70">Password</Label>
            <span className="text-xs text-[#023020]/45">8+ characters</span>
          </div>
          <Input
            id="password"
            data-testid="login-password"
            type="password"
            autoComplete="current-password"
            required
            value={form.password}
            onChange={(e) => setForm((s) => ({ ...s, password: e.target.value }))}
            placeholder="••••••••"
            className="bg-white border-[#E5E7E2] focus-visible:ring-[#D4A373] rounded-xl h-12"
          />
        </div>

        {error && (
          <div data-testid="login-error" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <Button
          type="submit"
          data-testid="login-submit"
          disabled={loading}
          className="group w-full h-12 rounded-full bg-[#023020] hover:bg-[#023020]/90 text-white font-medium shadow-sm hover:shadow-md transition-all"
        >
          {loading ? "Signing in…" : (
            <>Sign in <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" /></>
          )}
        </Button>

        <div className="text-xs text-[#023020]/50 pt-1">
          <span className="block">Test owner — </span>
          <code className="text-[#023020]/75">owner@aurora.app · Aurora123!</code>
        </div>
      </form>
    </AuthShell>
  );
}
