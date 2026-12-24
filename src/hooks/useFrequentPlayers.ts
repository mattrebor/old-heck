import { useEffect, useState } from "react";
import { loadPastPlayers } from "../firebase";
import { getFrequentPlayers } from "../utils/frequentPlayers";

/**
 * Load the people this user has played with, most frequent first
 */
export function useFrequentPlayers(uid: string | undefined): string[] {
  const [names, setNames] = useState<string[]>([]);

  useEffect(() => {
    if (!uid) return;
    let isCurrent = true;
    loadPastPlayers(uid)
      .then((games) => {
        if (isCurrent) setNames(getFrequentPlayers(games));
      })
      .catch((error) => {
        // Names can still be typed, so this doesn't need to interrupt anyone
        console.error("Could not load past players:", error);
      });
    return () => {
      isCurrent = false;
    };
  }, [uid]);

  return names;
}
