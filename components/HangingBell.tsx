"use client";

import { useEffect, useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";

interface HangingBellProps {
  image: string;
  proximityRadius?: number;
  maxAngle?: number;
  stiffness?: number;
  damping?: number;
  mass?: number;
  flowerLag?: number;
  width?: string | number;
  height?: string | number;
  sound?: string;
  soundEnabled?: boolean;
  volume?: number;
  soundCooldown?: number;
  idleAmplitude?: number;
  idlePeriod?: number;
  tapImpulseMs?: number;
}

export default function HangingBell({
  image,
  proximityRadius = 57,
  maxAngle = 18,
  stiffness = 40,
  damping = 6,
  mass = 1.5,
  flowerLag = 1.6,
  width = "100%",
  height = "100%",
  sound = "/assets/audio/bell-chime.mp3",
  soundEnabled = true,
  volume = 0.6,
  soundCooldown = 500,
  idleAmplitude = 2.5,
  idlePeriod = 5,
  tapImpulseMs = 180,
}: HangingBellProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inViewRef = useRef(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastSoundRef = useRef(0);
  const nudgedRef = useRef(false);
  const unlockedRef = useRef(false);
  const tapTimeoutRef = useRef<number | null>(null);

  const idleAngle = useMotionValue(0);
  const pushAngle = useMotionValue(0);
  const combinedAngle = useMotionValue(0);

  useAnimationFrame((time) => {
    if (!inViewRef.current) return;
    const periodMs = Math.max(idlePeriod, 0.5) * 1000;
    const phase = (time % periodMs) / periodMs;
    const sway = Math.sin(phase * Math.PI * 2) * idleAmplitude;
    idleAngle.set(sway);
    combinedAngle.set(sway + pushAngle.get());
  });

  const rotate = useSpring(combinedAngle, { stiffness, damping, mass });
  const lagRotate = useSpring(rotate, {
    stiffness: stiffness * 0.7,
    damping: damping * 0.9,
    mass: mass * flowerLag,
  });
  const flowerX = useTransform(lagRotate, [-maxAngle, maxAngle], [-6, 6]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      inViewRef.current = true;
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting;
      },
      { rootMargin: "200px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!sound) {
      audioRef.current = null;
      return;
    }
    const audio = new Audio(sound);
    audio.preload = "none";
    audioRef.current = audio;
  }, [sound]);

  useEffect(() => {
    const unlock = (e: Event) => {
      if (
        ("pointerType" in e && (e as PointerEvent).pointerType === "touch") ||
        unlockedRef.current ||
        !audioRef.current
      ) {
        return;
      }
      const a = audioRef.current;
      a.muted = true;
      a.play()
        .then(() => {
          a.pause();
          a.currentTime = 0;
          a.muted = false;
          unlockedRef.current = true;
        })
        .catch(() => {
          a.muted = false;
        });
    };
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [sound]);

  const playChime = () => {
    if (!soundEnabled || !audioRef.current) return;
    const now = performance.now();
    if (now - lastSoundRef.current < soundCooldown) return;
    lastSoundRef.current = now;
    const clone = audioRef.current.cloneNode(true) as HTMLAudioElement;
    clone.volume = volume;
    clone.play().catch(() => {});
  };

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!inViewRef.current || (e.pointerType && e.pointerType !== "mouse")) {
        return;
      }
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height * 0.55;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < proximityRadius) {
        const factor = 1 - dist / proximityRadius;
        const dir = dx === 0 ? 0 : dx / Math.abs(dx);
        pushAngle.set(dir * factor * maxAngle);
        if (!nudgedRef.current) playChime();
        nudgedRef.current = true;
      } else {
        pushAngle.set(0);
        nudgedRef.current = false;
      }
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [proximityRadius, maxAngle, pushAngle, soundEnabled, volume, soundCooldown]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const dx = e.clientX - cx;
    const dir = dx === 0 ? 1 : dx / Math.abs(dx);
    pushAngle.set(dir * maxAngle);
    playChime();
    if (tapTimeoutRef.current) window.clearTimeout(tapTimeoutRef.current);
    tapTimeoutRef.current = window.setTimeout(() => {
      pushAngle.set(0);
    }, tapImpulseMs);
  };

  useEffect(() => {
    return () => {
      if (tapTimeoutRef.current) window.clearTimeout(tapTimeoutRef.current);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      role="img"
      aria-label="Hanging bell with flowers"
      style={{
        width,
        height,
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        cursor: "pointer",
        touchAction: "manipulation",
      }}
    >
      <motion.div
        style={{
          width: "100%",
          height: "100%",
          transformOrigin: "50% 0%",
          rotate,
          willChange: "transform",
          position: "relative",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            transformOrigin: "50% 0%",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={image}
            alt="Hanging bell"
            draggable={false}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              userSelect: "none",
              pointerEvents: "none",
            }}
          />
        </div>
        <motion.div
          style={{
            position: "absolute",
            left: "50%",
            bottom: "10%",
            x: flowerX,
            translateX: "-50%",
            pointerEvents: "none",
          }}
        />
      </motion.div>
    </div>
  );
}
