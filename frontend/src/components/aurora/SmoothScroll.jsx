import React, { useLayoutEffect, useRef, useCallback, createContext, useContext } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";

gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

const SmoothScrollContext = createContext(null);

/**
 * Hook to access the active ScrollSmoother instance — use it to drive
 * anchor-link smooth scrolling: `smoother.scrollTo("#pricing", true, "top top")`.
 */
export function useSmoother() {
  return useContext(SmoothScrollContext);
}

/**
 * <SmoothScroll> – wraps the Landing page in `#smooth-wrapper > #smooth-content`
 * and activates GSAP ScrollSmoother on desktop. Honors `prefers-reduced-motion`
 * and disables on touch / small viewports to keep mobile feeling snappy.
 *
 * All children get parallax via `data-speed` and lag-effects via `data-lag`.
 * Sticky/fixed elements (navbar) must be rendered OUTSIDE this component.
 */
export default function SmoothScroll({ children }) {
  const wrapperRef = useRef(null);
  const contentRef = useRef(null);
  const smootherRef = useRef(null);

  useLayoutEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isTouch = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
    const isNarrow = window.innerWidth < 768;

    // Skip ScrollSmoother on touch / narrow / reduced-motion — feels broken there.
    if (reduceMotion || isTouch || isNarrow) {
      return undefined;
    }

    const ctx = gsap.context(() => {
      smootherRef.current = ScrollSmoother.create({
        wrapper: wrapperRef.current,
        content: contentRef.current,
        smooth: 1.25,
        effects: true,        // enables data-speed / data-lag on children
        smoothTouch: 0,
        normalizeScroll: false,
      });
    }, wrapperRef);

    return () => {
      smootherRef.current?.kill();
      smootherRef.current = null;
      ctx.revert();
    };
  }, []);

  // Smooth anchor-link helper — falls back to native scroll on mobile.
  const scrollTo = useCallback((target, opts = {}) => {
    const { position = "top top", smooth = true } = opts;
    const s = smootherRef.current;
    if (s) {
      s.scrollTo(target, smooth, position);
    } else if (typeof target === "string" && target.startsWith("#")) {
      document.querySelector(target)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  return (
    <SmoothScrollContext.Provider value={{ scrollTo, getSmoother: () => smootherRef.current }}>
      <div id="smooth-wrapper" ref={wrapperRef}>
        <div id="smooth-content" ref={contentRef}>
          {children}
        </div>
      </div>
    </SmoothScrollContext.Provider>
  );
}
