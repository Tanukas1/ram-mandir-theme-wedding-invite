"use client";

import { useEffect, useState } from "react";
import { DEFAULT_MUSIC_SRC, getOrCreateMusicManager } from "@/lib/musicManager";

interface MusicButtonProps {
  audioFile?: string;
  autoplay?: boolean;
  volume?: number;
  loop?: boolean;
  background?: string;
  iconColor?: string;
  borderColor?: string;
}

export default function MusicButton({
  audioFile = DEFAULT_MUSIC_SRC,
  autoplay = true,
  volume = 0.6,
  loop = true,
  background = "rgb(193, 124, 77)",
  iconColor = "rgb(255, 255, 255)",
  borderColor = "rgba(255, 255, 255, 0.6)",
}: MusicButtonProps) {
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const mgr = getOrCreateMusicManager(audioFile, loop, volume);
    if (!mgr) return;

    const sync = () => setPlaying(!mgr.audio.paused);
    mgr.subs.add(sync);
    sync();

    if (autoplay && !mgr.userPaused && mgr.started) {
      mgr.play();
    }

    return () => {
      mgr.subs.delete(sync);
    };
  }, [audioFile, autoplay, loop, volume]);

  useEffect(() => {
    const mgr = window.__fwMusic;
    if (mgr) {
      mgr.audio.volume = volume;
    }
  }, [volume]);

  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const mgr =
      window.__fwMusic ?? getOrCreateMusicManager(audioFile, loop, volume);
    if (!mgr) return;
    const now = Date.now();
    if (now - (mgr.lastToggleAt || 0) < 350) return;
    mgr.lastToggleAt = now;
    if (mgr.audio.paused) {
      mgr.play();
    } else {
      mgr.pause();
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={playing ? "Pause music" : "Play music"}
      aria-pressed={playing}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        borderRadius: "50%",
        border: `1.5px solid ${borderColor}`,
        background,
        color: iconColor,
        cursor: "pointer",
        padding: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 6px 18px rgba(0,0,0,0.28)",
        WebkitTapHighlightColor: "transparent",
      }}
    >
      {playing ? (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 3,
            height: "40%",
          }}
        >
          {[0.5, 1, 0.7, 0.9].map((h, i) => (
            <span
              key={i}
              style={{
                width: 3,
                height: `${h * 100}%`,
                borderRadius: 2,
                background: iconColor,
                transformOrigin: "center",
                animation: `mb-bar ${0.7 + i * 0.13}s ease-in-out infinite`,
              }}
            />
          ))}
        </div>
      ) : (
        <svg
          width="42%"
          height="42%"
          viewBox="0 0 24 24"
          fill={iconColor}
          aria-hidden="true"
        >
          <path
            d="M9 18V5l12-2v13"
            fill="none"
            stroke={iconColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="6" cy="18" r="3" />
          <circle cx="18" cy="16" r="3" />
        </svg>
      )}
    </button>
  );
}
