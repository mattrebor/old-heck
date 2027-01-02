import { useState, useEffect } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import type { Game, GameSetup, Round } from "../types";

export interface GameSubscriptionState {
  setup: GameSetup | null;
  completedRounds: Round[];
  currentRound: Round | null;
  currentPhase: string | null;
  biddingPhase: "blind-declaration-and-entry" | "regular-bid-entry" | null;
  gameStatus: string | null;
  loading: boolean;
  error: string | null;
}

const EMPTY_STATE: GameSubscriptionState = {
  setup: null,
  completedRounds: [],
  currentRound: null,
  currentPhase: null,
  biddingPhase: null,
  gameStatus: null,
  loading: true,
  error: null,
};

/**
 * Follow a game live. When the ID changes, nothing of the previous game is
 * returned while the next one loads.
 */
export function useGameSubscription(gameId: string | undefined): GameSubscriptionState {
  const [latest, setLatest] = useState<{
    gameId: string;
    state: GameSubscriptionState;
  } | null>(null);

  useEffect(() => {
    if (!gameId) return;

    function update(changes: Partial<GameSubscriptionState>) {
      setLatest((previous) => ({
        gameId: gameId!,
        state: {
          ...(previous && previous.gameId === gameId
            ? previous.state
            : EMPTY_STATE),
          loading: false,
          ...changes,
        },
      }));
    }

    return onSnapshot(
      doc(db, "games", gameId),
      (snapshot) => {
        if (!snapshot.exists()) {
          update({ error: "Game not found" });
          return;
        }

        const game = snapshot.data() as Game;
        update({
          setup: game.setup,
          completedRounds: game.rounds || [],
          currentRound: game.inProgressRound || null,
          currentPhase: game.currentPhase || null,
          biddingPhase: game.biddingPhase || null,
          gameStatus: game.status,
        });
      },
      (err) => {
        console.error("Error loading game:", err);
        update({ error: "Failed to load game" });
      }
    );
  }, [gameId]);

  if (!gameId) {
    return { ...EMPTY_STATE, loading: false, error: "No game ID provided" };
  }
  return latest?.gameId === gameId ? latest.state : EMPTY_STATE;
}
