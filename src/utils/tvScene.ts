import type { Round } from "../types";

export type TvScene =
  | "waiting"
  | "blind"
  | "bidding"
  | "playing"
  | "standings"
  | "final";

/**
 * Decide which full-screen scene the TV view shows for the current game state
 *
 * @param state - Game state from the Firestore subscription
 * @returns The scene to display
 */
export function getTvScene({
  gameStatus,
  currentPhase,
  biddingPhase,
  currentRound,
  completedRoundCount,
}: {
  gameStatus: string | null;
  currentPhase: string | null;
  biddingPhase: string | null;
  currentRound: Round | null;
  completedRoundCount: number;
}): TvScene {
  if (gameStatus === "completed") return "final";
  if (!currentRound) return completedRoundCount > 0 ? "standings" : "waiting";
  if (currentPhase === "results") return "playing";
  return biddingPhase === "regular-bid-entry" ? "bidding" : "blind";
}

/**
 * Check whether anyone has declared blind or entered a bid this round
 */
export function hasBidActivity(round: Round | null): boolean {
  return round?.scores.some((ps) => ps.blindBid || ps.bid >= 0) ?? false;
}
