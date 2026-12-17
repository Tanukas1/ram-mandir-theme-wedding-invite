"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";

export type BreakpointKey =
  | "mobile"
  | "tablet768"
  | "tablet834"
  | "tablet960"
  | "laptop1280"
  | "laptop1515"
  | "desktop1920";

const BREAKPOINTS = [768, 834, 960, 1280, 1515, 1920] as const;

function getBreakpointKey(width: number): BreakpointKey {
  if (width < 768) return "mobile";
  if (width < 834) return "tablet768";
  if (width < 960) return "tablet834";
  if (width < 1280) return "tablet960";
  if (width < 1515) return "laptop1280";
  if (width < 1920) return "laptop1515";
  return "desktop1920";
}

const BreakpointContext = createContext<BreakpointKey>("mobile");

export function useBreakpoint(): BreakpointKey {
  return useContext(BreakpointContext);
}

interface LayoutMeasure {
  width: number;
  zoom: number;
  mobile: boolean;
}

export default function InvitationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const outerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [measure, setMeasure] = useState<LayoutMeasure | null>(null);
  const [contentHeight, setContentHeight] = useState<number>(0);
  const [bp, setBp] = useState<BreakpointKey>("mobile");

  useEffect(() => {
    const outer = outerRef.current;
    const content = contentRef.current;
    if (!outer || !content) return;

    const updateSize = () => {
      const w = outer.clientWidth || document.documentElement.clientWidth;
      if (!w) return;
      const isMobile = window.matchMedia("(max-width: 767.98px)").matches;
      let targetWidth = 430;
      if (!isMobile) {
        targetWidth = BREAKPOINTS[0];
        for (const b of BREAKPOINTS) {
          if (b <= w) targetWidth = b;
        }
      }
      const zoom = w / targetWidth;
      setBp(getBreakpointKey(w));
      setMeasure((prev) =>
        prev &&
        prev.width === targetWidth &&
        prev.mobile === isMobile &&
        Math.abs(prev.zoom - zoom) < 1e-4
          ? prev
          : { width: targetWidth, zoom, mobile: isMobile }
      );
    };

    const updateHeight = () => {
      const h = content.offsetHeight;
      setContentHeight((prev) => (Math.abs(prev - h) < 1 ? prev : h));
    };

    updateSize();
    updateHeight();

    const roOuter = new ResizeObserver(updateSize);
    roOuter.observe(outer);
    const roContent = new ResizeObserver(updateHeight);
    roContent.observe(content);
    window.addEventListener("resize", updateSize);

    return () => {
      roOuter.disconnect();
      roContent.disconnect();
      window.removeEventListener("resize", updateSize);
    };
  }, []);

  const isMobile = measure?.mobile ?? false;
  const needsMobileScale =
    !!measure && isMobile && Math.abs(measure.zoom - 1) > 0.003;

  const contentStyle: React.CSSProperties = {
    position: "relative",
    width: measure ? measure.width : "100%",
    minWidth: measure ? measure.width : 0,
    maxWidth: measure ? measure.width : "none",
    flexShrink: 0,
  };

  if (needsMobileScale && measure) {
    contentStyle.transform = `scale(${measure.zoom})`;
    contentStyle.transformOrigin = "50% 0";
  } else if (measure && !isMobile) {
    contentStyle.zoom = measure.zoom;
  }

  return (
    <BreakpointContext.Provider value={bp}>
      <div
        ref={outerRef}
        data-invitation-layout="FvoTtl2M7"
        style={{
          width: "100%",
          position: "relative",
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-start",
          overflow: "clip",
          background: "#FFF0E1",
          height:
            needsMobileScale && contentHeight && measure
              ? Math.ceil(contentHeight * measure.zoom)
              : undefined,
        }}
      >
        <div
          ref={contentRef}
          data-invitation-content=""
          className="framer-m0rwku"
          data-framer-name="Main Group"
          style={contentStyle}
        >
          {children}
        </div>
      </div>
    </BreakpointContext.Provider>
  );
}
