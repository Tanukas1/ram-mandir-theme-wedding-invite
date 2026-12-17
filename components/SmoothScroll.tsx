"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

interface SmoothScrollProps {
  intensity?: number;
}

export default function SmoothScroll({ intensity = 60 }: SmoothScrollProps) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: (intensity || 10) / 10,
    });
    lenisRef.current = lenis;
    window.__lenis = lenis;

    // Mark overflow:auto elements with data-lenis-prevent
    const allElements = document.getElementsByTagName("*");
    for (let i = 0; i < allElements.length; i++) {
      const el = allElements[i];
      if (!el) continue;
      try {
        const cs = window.getComputedStyle(el);
        if (cs && cs.getPropertyValue("overflow") === "auto") {
          el.setAttribute("data-lenis-prevent", "true");
        }
      } catch {
        // ignore
      }
    }

    const checkStopScroll = () => {
      const stopAttr = document.querySelector("[data-frameruni-stop-scroll]");
      const htmlOverflowHidden =
        document.documentElement.style.overflow === "hidden" ||
        document.documentElement.classList.contains("fw-locked");
      if (stopAttr || htmlOverflowHidden) {
        lenis.stop();
      } else {
        lenis.start();
      }
    };
    checkStopScroll();

    const mo = new MutationObserver(checkStopScroll);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["style", "class", "data-frameruni-stop-scroll"],
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      mo.disconnect();
      lenis.destroy();
      lenisRef.current = null;
      if (window.__lenis === lenis) {
        delete window.__lenis;
      }
    };
  }, [intensity]);

  return null;
}
