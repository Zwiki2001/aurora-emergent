import React from "react";
import { Link } from "react-router-dom";
import Logo from "./Logo";
import { useAuth } from "@/auth/AuthContext";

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
  const { status, user, logout } = useAuth();
  const authed = status === "authed";
  return (
    <footer data-testid="footer" className="bg-[#023020] text-white/75">
      <div className="max-w-7xl mx-auto px-6 md:px-10 lg:px-14 py-16 md:py-20 grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4">
          <Logo variant="light" size="md" testid="footer-logo" />
          <p className="mt-5 text-white/55 leading-relaxed max-w-sm">
            The live operations and analytics platform built for modern dental clinics.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {authed ? (
              <>
                <Link
                  to="/dashboard"
                  data-testid="footer-go-workspace"
                  className="inline-flex items-center gap-1.5 h-10 px-5 rounded-full bg-[#D4A373] hover:bg-[#D4A373]/90 text-[#023020] text-sm font-semibold transition"
                >
                  Open my workspace
                </Link>
                <button
                  onClick={logout}
                  data-testid="footer-logout"
                  className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full border border-white/20 hover:border-[#D4A373] text-white/85 text-sm font-medium transition"
                >
                  Log out{user?.name ? ` · ${user.name}` : ""}
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  data-testid="footer-login"
                  className="inline-flex items-center gap-1.5 h-10 px-5 rounded-full bg-[#D4A373] hover:bg-[#D4A373]/90 text-[#023020] text-sm font-semibold transition"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  data-testid="footer-signup"
                  className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full border border-white/20 hover:border-[#D4A373] text-white/85 text-sm font-medium transition"
                >
                  Create account
                </Link>
              </>
            )}
          </div>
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
