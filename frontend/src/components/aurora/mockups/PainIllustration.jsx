import React, { useState } from "react";

/** Illustration for the Problem section. Tries to use a generated PNG;
 *  falls back to a clean SVG illustration. */
export default function PainIllustration() {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div className="relative">
      <div aria-hidden className="absolute -inset-6 rounded-[3rem] -z-10"
           style={{ background: "radial-gradient(closest-side, rgba(212,163,115,0.18), transparent 70%)" }} />

      <div className="relative rounded-3xl overflow-hidden border border-[#E5E7E2] bg-white aspect-[5/4]">
        {!failed && (
          <img
            src="/generated/pain-illustration.png"
            alt="Stressed clinic owner surrounded by reports"
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${loaded ? "opacity-100" : "opacity-0"}`}
          />
        )}
        {(!loaded || failed) && <FallbackSVG />}
      </div>
    </div>
  );
}

function FallbackSVG() {
  return (
    <svg viewBox="0 0 500 400" className="absolute inset-0 w-full h-full">
      <rect width="500" height="400" fill="#FBFBF9" />
      {/* desk */}
      <rect x="40" y="280" width="420" height="14" rx="2" fill="#E5E7E2" />
      {/* monitor */}
      <rect x="160" y="120" width="220" height="140" rx="8" fill="#023020" />
      <rect x="170" y="130" width="200" height="120" rx="4" fill="#FBFBF9" />
      {/* messy chart */}
      <polyline points="180,220 210,180 240,200 270,150 300,210 330,170 360,200" fill="none" stroke="#D4A373" strokeWidth="2.5" />
      <line x1="180" y1="240" x2="360" y2="240" stroke="#023020" strokeOpacity="0.2" strokeWidth="1" />
      {/* monitor stand */}
      <rect x="260" y="260" width="20" height="20" fill="#023020" />
      <rect x="240" y="278" width="60" height="4" rx="2" fill="#023020" />
      {/* papers */}
      <rect x="60" y="240" width="80" height="55" rx="3" fill="#FFFFFF" stroke="#E5E7E2" />
      <line x1="70" y1="255" x2="125" y2="255" stroke="#023020" strokeOpacity="0.25" strokeWidth="1.5" />
      <line x1="70" y1="265" x2="120" y2="265" stroke="#023020" strokeOpacity="0.18" strokeWidth="1.5" />
      <line x1="70" y1="275" x2="110" y2="275" stroke="#023020" strokeOpacity="0.18" strokeWidth="1.5" />

      <rect x="380" y="225" width="80" height="60" rx="3" fill="#FFFFFF" stroke="#E5E7E2" transform="rotate(8 420 255)" />
      <rect x="100" y="200" width="60" height="40" rx="3" fill="#D4A373" fillOpacity="0.25" transform="rotate(-6 130 220)" />

      {/* person silhouette */}
      <circle cx="100" cy="160" r="22" fill="#023020" />
      <path d="M70,235 C70,200 130,200 130,235 L130,260 L70,260 Z" fill="#023020" />
      <circle cx="92" cy="158" r="2" fill="#FBFBF9" />
      <circle cx="108" cy="158" r="2" fill="#FBFBF9" />
      <path d="M92,170 Q100,166 108,170" stroke="#FBFBF9" strokeWidth="1.5" fill="none" />

      {/* sticky notes */}
      <rect x="180" y="80" width="36" height="32" fill="#D4A373" fillOpacity="0.5" transform="rotate(-4 198 96)" />
      <rect x="330" y="70" width="36" height="32" fill="#D4A373" fillOpacity="0.35" transform="rotate(6 348 86)" />
    </svg>
  );
}
