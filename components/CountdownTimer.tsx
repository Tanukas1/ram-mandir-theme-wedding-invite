"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

interface CountdownTimerProps {
  targetDate?: string;
  tint?: string;
  labelColor?: string;
  fontSize?: number;
  gap?: number;
  showSeparators?: boolean;
  fontFamily?: string;
  fontWeight?: number;
  showFrame?: boolean;
  frameColor?: string;
}

interface TimeParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeTimeLeft(targetDate: string): TimeParts {
  const diff = +new Date(targetDate) - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    minutes: Math.floor((diff / 1000 / 60) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

function Digit({
  value,
  fontSize,
  tint,
  fontFamily,
}: {
  value: string;
  fontSize: number;
  tint: string;
  fontFamily: string;
}) {
  return (
    <div
      style={{
        position: "relative",
        height: fontSize * 1.1,
        width: fontSize * 0.65,
        overflow: "hidden",
        display: "flex",
        justifyContent: "center",
      }}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: "-60%", opacity: 0, filter: "blur(6px)" }}
          animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
          exit={{ y: "60%", opacity: 0, filter: "blur(6px)" }}
          transition={{ type: "spring", stiffness: 450, damping: 35, mass: 1 }}
          style={{
            fontSize,
            lineHeight: 1,
            color: tint,
            position: "absolute",
            fontFamily: `"${fontFamily}", sans-serif`,
            fontWeight: "inherit",
          }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

function UnitBlock({
  value,
  label,
  tint,
  labelColor,
  fontSize,
  fontFamily,
}: {
  value: number;
  label: string;
  tint: string;
  labelColor: string;
  fontSize: number;
  fontFamily: string;
}) {
  const digits = (value < 10 ? `0${value}` : `${value}`).split("");
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      <div style={{ display: "flex", justifyContent: "center" }}>
        {digits.map((d, idx) => (
          <Digit
            key={idx}
            value={d}
            fontSize={fontSize}
            tint={tint}
            fontFamily={fontFamily}
          />
        ))}
      </div>
      <div
        style={{
          fontSize: "10px",
          fontWeight: 600,
          letterSpacing: "1px",
          textTransform: "uppercase",
          marginTop: "6px",
          textAlign: "center",
          color: labelColor,
          fontFamily: `"${fontFamily}", sans-serif`,
        }}
      >
        {label}
      </div>
    </div>
  );
}

export default function CountdownTimer({
  targetDate = "2027-06-10T00:00:00.000Z",
  tint = "rgb(221, 164, 93)",
  labelColor = "rgb(136, 136, 136)",
  fontSize = 41,
  gap = 39,
  showSeparators = false,
  fontFamily = "Inter",
  fontWeight = 700,
}: CountdownTimerProps) {
  const [time, setTime] = useState<TimeParts>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    setTime(computeTimeLeft(targetDate));
    const id = window.setInterval(() => {
      setTime(computeTimeLeft(targetDate));
    }, 1000);
    return () => window.clearInterval(id);
  }, [targetDate]);

  const sep = showSeparators ? (
    <div
      style={{
        fontWeight: "bold",
        lineHeight: 1,
        opacity: 0.2,
        marginTop: "-2px",
        fontSize,
        color: tint,
        fontFamily: `"${fontFamily}", sans-serif`,
      }}
    >
      :
    </div>
  ) : null;

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        height: "auto",
        gap,
        color: tint,
        fontFamily: `"${fontFamily}", sans-serif`,
        fontWeight,
      }}
    >
      <UnitBlock
        value={time.days}
        label="DAYS"
        tint={tint}
        labelColor={labelColor}
        fontSize={fontSize}
        fontFamily={fontFamily}
      />
      {sep}
      <UnitBlock
        value={time.hours}
        label="HOURS"
        tint={tint}
        labelColor={labelColor}
        fontSize={fontSize}
        fontFamily={fontFamily}
      />
      {sep}
      <UnitBlock
        value={time.minutes}
        label="MINUTES"
        tint={tint}
        labelColor={labelColor}
        fontSize={fontSize}
        fontFamily={fontFamily}
      />
      {sep}
      <UnitBlock
        value={time.seconds}
        label="SECONDS"
        tint={tint}
        labelColor={labelColor}
        fontSize={fontSize}
        fontFamily={fontFamily}
      />
    </div>
  );
}
