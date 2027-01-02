import { useEffect, useState } from "react";
import type { Game } from "../types";
import { loadFinishedGames } from "../firebase";
import { getGamesWithResults } from "../utils/hostLeaderboard";

/**
 * Load every game this user hosted that has a result, newest first
 *
 * @returns The games, or null while they load
 */
export function useFinishedGames(uid: string | undefined): {
  games: Game[] | null;
  hasFailed: boolean;
} {
  const [games, setGames] = useState<Game[] | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    if (!uid) return;
    let isCurrent = true;
    loadFinishedGames(uid)
      .then((loaded) => {
        if (isCurrent) setGames(getGamesWithResults(loaded));
      })
      .catch((error) => {
        console.error("Could not load finished games:", error);
        if (isCurrent) setHasFailed(true);
      });
    return () => {
      isCurrent = false;
    };
  }, [uid]);

  return { games, hasFailed };
}
