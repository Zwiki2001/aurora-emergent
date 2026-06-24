import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useLeadDialog } from "./LeadDialog";
import { useSmoother } from "./SmoothScroll";
import Logo from "./Logo";

const LINKS = [
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

export default function Navbar() {
  const { open } = useLeadDialog();
  const smoother = useSmoother();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const onAnchorClick = (e, href) => {
    if (!href.startsWith("#")) return;
    e.preventDefault();
    if (smoother) {
      smoother.scrollTo(href, { position: "top 80px" });
    } else {
      document.querySelector(href)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <header
      data-testid="navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-[#FBFBF9]/85 backdrop-blur-xl border-b border-[#E5E7E2]/70"
          : "bg-transparent border-b border-transparent"
      }`}
    >
      <nav className="max-w-7xl mx-auto px-6 md:px-10 lg:px-14 h-20 flex items-center justify-between">
        <a href="#top" data-testid="logo-link" onClick={(e) => onAnchorClick(e, "#top")} className="flex items-center">
          <Logo size="md" testid="nav-logo" />
        </a>

        <ul className="hidden md:flex items-center gap-10 text-sm font-medium text-[#023020]/75">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                onClick={(e) => onAnchorClick(e, l.href)}
                data-testid={`nav-${l.label.toLowerCase().replace(/\s+/g, "-")}`}
                className="relative py-2 hover:text-[#023020] transition-colors"
              >
                {l.label}
                <span className="absolute left-0 right-0 -bottom-0.5 mx-auto h-px w-0 bg-[#D4A373] transition-all duration-300 group-hover:w-full" />
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2 sm:gap-3">
          <Button
            data-testid="nav-book-demo-btn"
            variant="ghost"
            onClick={() => open({ intent: "demo" })}
            className="hidden sm:inline-flex text-[#023020] hover:bg-[#023020]/5 rounded-full px-5 h-10 font-medium"
          >
            Book demo
          </Button>
          <a
            href="/dashboard"
            data-testid="nav-view-demo-btn"
            className="hidden md:inline-flex items-center h-10 px-5 rounded-full text-sm font-medium text-[#023020] border border-[#023020]/15 hover:border-[#023020] hover:bg-[#023020]/5 transition-all"
          >
            View live demo
          </a>
          <Button
            data-testid="nav-start-trial-btn"
            onClick={() => open({ intent: "trial" })}
            className="rounded-full bg-[#023020] hover:bg-[#023020]/90 text-white px-5 h-10 font-medium shadow-sm hover:shadow-md transition-all"
          >
            Start free trial
          </Button>
        </div>
      </nav>
    </header>
  );
}
