export interface MusicManager {
  audio: HTMLAudioElement;
  subs: Set<() => void>;
  userPaused: boolean;
  started: boolean;
  lastToggleAt: number;
  play: () => Promise<void> | void;
  pause: () => void;
  notify: () => void;
}

declare global {
  interface Window {
    __fwMusic?: MusicManager;
  }
}

export const DEFAULT_MUSIC_SRC = "/assets/audio/bg-music.mp3";

export function getOrCreateMusicManager(
  src: string = DEFAULT_MUSIC_SRC,
  loop = true,
  volume = 0.6
): MusicManager | null {
  if (typeof window === "undefined") return null;

  let mgr = window.__fwMusic;
  if (!mgr) {
    const audio = new Audio();
    audio.src = src;
    audio.preload = "auto";
    audio.loop = loop;
    audio.volume = volume;
    audio.setAttribute("playsinline", "");
    audio.style.cssText =
      "position:fixed;width:1px;height:1px;opacity:0;pointer-events:none";
    if (document.body) {
      document.body.appendChild(audio);
    }

    const notify = () => {
      mgr!.subs.forEach((fn) => fn());
      const ms = navigator.mediaSession;
      if (ms) {
        ms.playbackState = audio.paused ? "paused" : "playing";
      }
    };

    mgr = {
      audio,
      subs: new Set(),
      userPaused: false,
      started: false,
      lastToggleAt: 0,
      play() {
        mgr!.userPaused = false;
        const p = audio.play();
        if (p && typeof p.then === "function") {
          p.then(
            () => {
              mgr!.started = true;
            },
            () => {}
          );
        } else {
          mgr!.started = true;
        }
        return p;
      },
      pause() {
        mgr!.userPaused = true;
        audio.pause();
      },
      notify,
    };

    audio.addEventListener("play", notify);
    audio.addEventListener("pause", notify);
    audio.addEventListener("ended", notify);

    const retryEvents = ["touchend", "click", "keydown"] as const;
    const removeRetry = () => {
      retryEvents.forEach((ev) => window.removeEventListener(ev, retryOnGesture));
    };
    const retryOnGesture = () => {
      if (mgr!.started || mgr!.userPaused) {
        removeRetry();
        return;
      }
      const now = Date.now();
      if (now - mgr!.lastToggleAt < 350) return;
      mgr!.lastToggleAt = now;
      const p = mgr!.play();
      if (p && typeof p.then === "function") {
        p.then(removeRetry, () => {});
      } else {
        removeRetry();
      }
    };
    retryEvents.forEach((ev) =>
      window.addEventListener(ev, retryOnGesture, { passive: true })
    );

    try {
      if (navigator.mediaSession) {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: "Wedding Music",
        });
        navigator.mediaSession.setActionHandler("play", () => mgr!.play());
        navigator.mediaSession.setActionHandler("pause", () => mgr!.pause());
        navigator.mediaSession.setActionHandler("stop", () => {
          mgr!.pause();
          audio.currentTime = 0;
        });
      }
    } catch {
      // Ignore MediaSession errors on unsupported browsers
    }

    window.__fwMusic = mgr;
  }

  if (mgr.audio.getAttribute("src") !== src) {
    mgr.audio.src = src;
  }
  mgr.audio.loop = loop;
  mgr.audio.volume = volume;
  return mgr;
}
