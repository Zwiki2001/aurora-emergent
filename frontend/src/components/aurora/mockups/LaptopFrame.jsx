import React, { useState } from "react";

/** Premium laptop chrome wrapping an image. */
export default function LaptopFrame({ src, alt = "", className = "" }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div className={`relative ${className}`}>
      <div className="relative rounded-[1.4rem] bg-[#0e1f17] p-2.5 shadow-[0_30px_60px_-20px_rgba(2,48,32,0.35)]">
        <div className="relative aspect-[16/10] rounded-[0.85rem] overflow-hidden bg-[#FBFBF9] ring-1 ring-white/10">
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
        </div>
      </div>
      {/* base of the laptop */}
      <div className="mx-auto h-1.5 w-3/4 rounded-b-2xl bg-[#0e1f17]/90" />
      <div className="mx-auto h-1 w-1/3 rounded-b-full bg-[#0e1f17]/60" />
    </div>
  );
}
