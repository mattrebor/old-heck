import { useEffect, useState } from "react";
import { loadGame } from "../firebase";
import type { SentGame } from "../tvPairing";
import { watchTv } from "../tvPairing";
import { getOwnTvId } from "../utils/tvDevice";

async function isStillPlaying(gameId: string): Promise<boolean> {
  try {
    const game = await loadGame(gameId);
    return game !== null && game.status !== "completed";
  } catch (error) {
    console.error("Could not check the TV's last game:", error);
    return false;
  }
}

/**
 * The game a phone sent to this TV, which changes when a phone sends another.
 * A game that was already over when the page opened is skipped.
 */
export function useSentGame(): {
  gameId: string | undefined;
  loading: boolean;
  hasFailed: boolean;
  /** Stop showing the game until a phone sends one again */
  dismissGame: () => void;
} {
  const [sent, setSent] = useState<SentGame | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    let updateCount = 0;

    async function handleChange(next: SentGame | null) {
      const update = ++updateCount;
      const isSkipped =
        update === 1 && next !== null && !(await isStillPlaying(next.gameId));
      if (update !== updateCount) return; // Something newer arrived
      setSent(isSkipped ? null : next);
      setLoading(false);
    }

    const unsubscribe = watchTv(getOwnTvId(), handleChange, (error) => {
      console.error("Error following the TV:", error);
      setHasFailed(true);
      setLoading(false);
    });
    return () => {
      updateCount = -1;
      unsubscribe();
    };
  }, []);

  return {
    gameId: sent?.gameId,
    loading,
    hasFailed,
    dismissGame: () => setSent(null),
  };
}
