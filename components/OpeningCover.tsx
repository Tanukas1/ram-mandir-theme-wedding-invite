"use client";

import { useEffect, useRef, useState } from "react";
import { DEFAULT_MUSIC_SRC, getOrCreateMusicManager } from "@/lib/musicManager";

interface OpeningCoverProps {
  onOpened: () => void;
}

export default function OpeningCover({ onOpened }: OpeningCoverProps) {
  const [hiding, setHiding] = useState(false);
  const [removed, setRemoved] = useState(false);
  const openedRef = useRef(false);

  useEffect(() => {
    const root = document.documentElement;
    if (!removed) {
      root.classList.add("fw-locked");
    }
    return () => {
      root.classList.remove("fw-locked");
    };
  }, [removed]);

  const handleOpen = () => {
    if (openedRef.current) return;
    openedRef.current = true;

    const mgr = getOrCreateMusicManager(DEFAULT_MUSIC_SRC, true, 0.6);
    if (mgr) {
      mgr.lastToggleAt = Date.now();
      if (!mgr.userPaused) {
        const p = mgr.play();
        if (p && typeof (p as Promise<void>).catch === "function") {
          (p as Promise<void>).catch(() => {
            const evs = ["touchend", "click", "keydown"] as const;
            const done = () => {
              evs.forEach((ev) => window.removeEventListener(ev, retry, true));
            };
            const retry = () => {
              if (mgr.userPaused || !mgr.audio.paused) return done();
              mgr.lastToggleAt = Date.now();
              const q = mgr.play();
              if (q && typeof (q as Promise<void>).then === "function") {
                (q as Promise<void>).then(done, () => {});
              } else {
                done();
              }
            };
            evs.forEach((ev) => window.addEventListener(ev, retry, true));
          });
        }
      }
    }

    setHiding(true);
    document.documentElement.classList.remove("fw-locked");

    // Step 2 starts once the 0.8s poster fade has finished
    window.setTimeout(() => {
      onOpened();
    }, 800);

    window.setTimeout(() => {
      setRemoved(true);
    }, 900);
  };

  if (removed) return null;

  return (
    <div
      id="fw-cover"
      role="button"
      tabIndex={0}
      aria-label="Tap to open invitation"
      data-lenis-prevent
      className={hiding ? "fw-hide" : undefined}
      onTouchEnd={(e) => {
        e.preventDefault();
        handleOpen();
      }}
      onClick={handleOpen}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleOpen();
        }
      }}
    />
  );
}
