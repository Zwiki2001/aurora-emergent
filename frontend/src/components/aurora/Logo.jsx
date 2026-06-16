import React from "react";

/** Aurora brand mark + wordmark.
 *  variant="dark" → for light backgrounds (default)
 *  variant="light" → for dark backgrounds (footer) – wordmark in white
 *  size: sm | md | lg
 *  showWordmark: include "Aurora" text next to the mark
 */
export default function Logo({
  variant = "dark",
  size = "md",
  showWordmark = true,
  className = "",
  testid = "logo",
}) {
  const sizes = {
    sm: { mark: "h-7 w-auto", text: "text-lg" },
    md: { mark: "h-9 w-auto", text: "text-2xl" },
    lg: { mark: "h-12 w-auto", text: "text-3xl" },
  };
  const s = sizes[size] ?? sizes.md;
  const wordmarkColor = variant === "light" ? "text-white" : "text-[#023020]";
  return (
    <span data-testid={testid} className={`inline-flex items-center gap-2.5 group ${className}`}>
      <img
        src="/brand/logo-transparent.png"
        alt="Aurora logo"
        className={`${s.mark} object-contain select-none drop-shadow-[0_2px_6px_rgba(2,48,32,0.18)] transition-transform duration-500 group-hover:scale-[1.04]`}
        draggable={false}
      />
      {showWordmark && (
        <span className={`font-display font-medium tracking-tight ${s.text} ${wordmarkColor}`}>
          Aurora
        </span>
      )}
    </span>
  );
}
