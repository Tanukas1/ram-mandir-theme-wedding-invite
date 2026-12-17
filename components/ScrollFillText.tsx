"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

interface ScrollFillTextProps {
  text: string;
  startColor?: string;
  fillColor?: string;
  font?: React.CSSProperties;
  triggerStart?: string;
  triggerEnd?: string;
  scrubAnimation?: boolean;
  backgroundColor?: string;
  padding?: string;
  borderRadius?: string;
  opacity?: number;
  zIndex?: number;
  overflow?: React.CSSProperties["overflow"];
  cursor?: string;
  userSelect?: boolean;
  style?: React.CSSProperties;
}

export default function ScrollFillText({
  text,
  startColor = "rgba(95, 37, 15, 0.22)",
  fillColor = "rgb(95, 37, 15)",
  font,
  triggerStart = "top 85%",
  triggerEnd = "bottom 30%",
  scrubAnimation = true,
  backgroundColor = "rgba(0, 0, 0, 0)",
  padding = "0px",
  borderRadius = "0px",
  opacity = 1,
  zIndex = 1,
  overflow = "visible",
  cursor = "default",
  userSelect = true,
  style,
}: ScrollFillTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) {
      setProgress(1);
      return;
    }

    gsap.registerPlugin(ScrollTrigger);
    const trigger = ScrollTrigger.create({
      trigger: el,
      start: triggerStart,
      end: triggerEnd,
      scrub: scrubAnimation ? 0.3 : false,
      onUpdate: (self) => {
        setProgress(self.progress);
      },
    });

    return () => {
      trigger.kill();
    };
  }, [triggerStart, triggerEnd, scrubAnimation]);

  const words = text.split(" ");
  const activeCount = Math.floor(progress * words.length);

  return (
    <div
      ref={containerRef}
      style={{
        position: "relative",
        display: "block",
        width: "100%",
        backgroundColor,
        padding,
        borderRadius,
        opacity,
        zIndex,
        overflow,
        cursor,
        userSelect: userSelect ? "text" : "none",
        ...font,
        ...style,
      }}
    >
      {words.map((word, idx) => (
        <span
          key={idx}
          style={{
            display: "inline-block",
            color: idx <= activeCount ? fillColor : startColor,
            transition: "color 0.3s linear",
            willChange: "color",
            marginRight: "0.25em",
          }}
        >
          {word}
        </span>
      ))}
    </div>
  );
}
