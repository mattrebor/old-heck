import { useCallback, useEffect, useRef, useState } from "react";
import fanfareUrl from "../assets/fanfare.mp3";
import silenceUrl from "../assets/silence.wav";
import { useStoredFlag } from "./useStoredFlag";

const SOUND_OFF_KEY = "tv-sound-off";
const START_TIMEOUT_MS = 2000;

/**
 * The winner fanfare. Browsers block sound until someone presses something on
 * the page, so this finds out if that is the case and uses the first press,
 * whatever it was for, to allow the fanfare later.
 */
export function useFanfare(): {
  isSoundOn: boolean;
  toggleSound: () => void;
  /** Nobody has pressed anything yet, so the browser won't play sound */
  isBlocked: boolean;
  /** Resolves to whether it is now playing out loud */
  playFanfare: () => Promise<boolean>;
  stopFanfare: () => void;
} {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isSoundOff, toggleSound] = useStoredFlag(SOUND_OFF_KEY);
  const [isBlocked, setIsBlocked] = useState(false);

  useEffect(() => {
    const audio = new Audio(fanfareUrl);
    audio.preload = "auto";
    audioRef.current = audio;

    let isCurrent = true;
    new Audio(silenceUrl).play().catch((error: DOMException) => {
      if (isCurrent && error.name === "NotAllowedError") setIsBlocked(true);
    });
    return () => {
      isCurrent = false;
      audio.pause();
    };
  }, []);

  useEffect(() => {
    if (!isBlocked) return;

    // Safari allows sound per element, so this has to play the fanfare itself
    async function handlePress() {
      const audio = audioRef.current;
      if (!audio) return;
      // The press was on Replay, which has started it out loud already
      if (!audio.paused) {
        setIsBlocked(false);
        return;
      }
      audio.muted = true;
      try {
        await audio.play();
        // Out loud means playFanfare has taken over since
        if (audio.muted) audio.pause();
        setIsBlocked(false);
      } catch {
        // Not a press the browser accepts, so wait for the next one
      }
    }

    document.addEventListener("click", handlePress);
    document.addEventListener("keydown", handlePress);
    return () => {
      document.removeEventListener("click", handlePress);
      document.removeEventListener("keydown", handlePress);
    };
  }, [isBlocked]);

  const playFanfare = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || isSoundOff) return false;
    audio.muted = false;
    audio.currentTime = 0;

    let timer: ReturnType<typeof setTimeout> | undefined;
    const isPlaying = await Promise.race([
      audio.play().then(
        () => true,
        () => false
      ),
      new Promise<boolean>((resolve) => {
        timer = setTimeout(() => {
          audio.pause(); // Too late to match the podium
          resolve(false);
        }, START_TIMEOUT_MS);
      }),
    ]);
    clearTimeout(timer);
    return isPlaying;
  }, [isSoundOff]);

  const stopFanfare = useCallback(() => audioRef.current?.pause(), []);

  const handleToggleSound = useCallback(() => {
    if (audioRef.current) audioRef.current.muted = !isSoundOff;
    toggleSound();
  }, [isSoundOff, toggleSound]);

  return {
    isSoundOn: !isSoundOff,
    toggleSound: handleToggleSound,
    isBlocked,
    playFanfare,
    stopFanfare,
  };
}
