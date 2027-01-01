import { useContext, useEffect, useRef, useState } from "react";
import { TvShellContext } from "../components/tv/tvShellContext";
import { FANFARE_LENGTH_MS } from "../utils/fanfare";

/**
 * Plays the fanfare once if the game has just ended or Replay was pressed
 * @returns "starting" until it is known whether there is sound, "music" while
 * it plays, and "quiet" after it or without it
 */
export function useWinnerReveal(
  shouldPlay: boolean
): "starting" | "music" | "quiet" {
  const { playFanfare, stopFanfare } = useContext(TvShellContext);
  const [reveal, setReveal] = useState<"starting" | "music" | "quiet">(
    shouldPlay ? "starting" : "quiet"
  );
  // Turning sound off and on gives a new function, which must not play it again
  const playRef = useRef(playFanfare);

  useEffect(() => {
    if (!shouldPlay) return;
    let isCurrent = true;
    let timer: ReturnType<typeof setTimeout> | undefined;

    playRef.current().then((isPlaying) => {
      if (!isCurrent) return;
      setReveal(isPlaying ? "music" : "quiet");
      if (isPlaying) timer = setTimeout(() => setReveal("quiet"), FANFARE_LENGTH_MS);
    });
    return () => {
      isCurrent = false;
      clearTimeout(timer);
      stopFanfare();
    };
  }, [shouldPlay, stopFanfare]);

  return reveal;
}
