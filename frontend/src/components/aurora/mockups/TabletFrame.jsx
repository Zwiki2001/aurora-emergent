import React, { useState } from "react";

export default function TabletFrame({ src, alt = "", className = "" }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div className={`relative mx-auto max-w-[640px] ${className}`}>
      <div className="relative rounded-[2rem] bg-white p-3 border border-[#E5E7E2] shadow-[0_25px_60px_-25px_rgba(2,48,32,0.30)]">
        <div className="relative aspect-[4/3] rounded-[1.25rem] overflow-hidden bg-[#FBFBF9]">
          {!failed && src && (
            <img
              src={src}
              alt={alt}
              onLoad={() => setLoaded(true)}
              onError={() => setFailed(true)}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${loaded ? "opacity-100" : "opacity-0"}`}
              loading="lazy"
            />
          )}
          {(!loaded || failed) && (
            <div className="absolute inset-0 bg-gradient-to-br from-[#FBFBF9] via-white to-[#F1ECE2] grid place-items-center">
              <div className="text-[#023020]/30 text-xs tracking-[0.2em] uppercase">Aurora · dashboard</div>
            </div>
          )}
          {/* corner pill */}
          <span className="absolute top-4 left-4 px-2 py-0.5 rounded-full bg-white/85 backdrop-blur text-[10px] tracking-[0.18em] uppercase font-bold text-[#9C7240] border border-[#D4A373]/40">
            Aurora
          </span>
        </div>
      </div>
    </div>
  );
}
