import React, { useEffect, useState } from "react";
import { Signal, Wifi, BatteryMedium } from "lucide-react";

/**
 * StatusBar – mimics the native iOS/Android status bar inside the app.
 * Shows live time + icons. Sits at the top of every app screen.
 *
 * On the desktop phone-frame the dynamic island sits over the center, so
 * we split the bar with time on left, icons on right (Apple-style).
 */
export default function StatusBar({ dark = false }) {
  const [time, setTime] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 30 * 1000);
    return () => clearInterval(t);
  }, []);
  const hhmm = time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
  const cls = dark ? "text-white" : "text-[#023020]";
  return (
    <div data-testid="app-status-bar" className={`relative z-40 h-12 px-7 flex items-center justify-between text-[13px] font-semibold tabular-nums ${cls}`}>
      <span className="pl-1">{hhmm}</span>
      <span className="inline-flex items-center gap-1.5 pr-1 opacity-90">
        <Signal className="w-3.5 h-3.5" strokeWidth={2.5} />
        <Wifi className="w-3.5 h-3.5" strokeWidth={2.5} />
        <BatteryMedium className="w-5 h-5" strokeWidth={2} />
      </span>
    </div>
  );
}
