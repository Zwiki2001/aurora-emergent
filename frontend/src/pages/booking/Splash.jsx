import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Logo from "@/components/aurora/Logo";

/**
 * Splash – shown once per session when the user first launches the app.
 * Aurora logo animates in, then fades out after ~1.5s.
 *
 * Persists "shown" flag in sessionStorage so navigation between tabs
 * doesn't replay the splash.
 */
export default function Splash({ onDone }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => {
      setVisible(false);
      sessionStorage.setItem("aurora_app_splash", "1");
      onDone?.();
    }, 1600);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          data-testid="app-splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.08 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 z-[60] flex flex-col items-center justify-center bg-[#023020] overflow-hidden"
        >
          {/* Gold radial glow */}
          <motion.div
            aria-hidden
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="absolute w-[500px] h-[500px] rounded-full blur-3xl pointer-events-none"
            style={{ background: "radial-gradient(closest-side, rgba(212,163,115,0.45), transparent 70%)" }}
          />
          {/* Logo with shine sweep */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <Logo size="lg" variant="light" />
            <motion.span
              aria-hidden
              initial={{ x: "-120%" }}
              animate={{ x: "120%" }}
              transition={{ duration: 1.3, delay: 0.35, ease: "easeInOut" }}
              className="absolute inset-0 pointer-events-none"
              style={{
                background: "linear-gradient(110deg, transparent 35%, rgba(212,163,115,0.55) 50%, transparent 65%)",
                mixBlendMode: "overlay",
              }}
            />
          </motion.div>
          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="mt-8 text-[11px] tracking-[0.32em] uppercase font-bold text-[#D4A373]"
          >
            Premium dental care
          </motion.p>
          {/* Bottom progress shimmer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="absolute bottom-24 w-32 h-0.5 bg-white/10 rounded-full overflow-hidden"
          >
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: "100%" }}
              transition={{ duration: 1.4, ease: "easeInOut" }}
              className="h-full w-1/2 bg-[#D4A373]"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
