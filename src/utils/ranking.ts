import type { Round } from "../types";

export type Standing = {
  playerIndex: number;
  total: number;
  previousTotal: number;
  delta: number; // Points from the latest round
  rank: number;
  movement: number; // Places gained (+) or lost (-) in the latest round
};

/**
 * Rank scores from highest to lowest. Equal scores share a rank.
 *
 * @param totals - Total score per player
 * @returns Rank (1-based) per player, in the same order as the input
 *
 * @example
 * calculateRanks([10, 30, 30, 5]) // returns [2, 1, 1, 3]
 */
export function calculateRanks(totals: number[]): number[] {
  const uniqueScores = [...new Set(totals)].sort((a, b) => b - a);
  return totals.map((total) => uniqueScores.indexOf(total) + 1);
}

/**
 * Check whether a player reached first place in the latest round, alone or tied
 *
 * @param standing - The player's place in the leaderboard
 * @returns True if the player is first now but wasn't before
 */
export function isNewLeader(standing: Standing): boolean {
  return standing.rank === 1 && standing.movement > 0;
}

/**
 * Build the leaderboard after the given rounds, best score first
 *
 * @param rounds - Completed rounds
 * @param playerCount - Number of players in the game
 * @returns Standings sorted by total score; tied players keep seat order
 */
export function calculateStandings(
  rounds: Round[],
  playerCount: number
): Standing[] {
  const players = Array.from({ length: playerCount }, (_, i) => i);
  const totals = players.map((i) =>
    rounds.reduce((sum, round) => sum + (round.scores[i]?.score ?? 0), 0)
  );
  const deltas = players.map((i) => rounds.at(-1)?.scores[i]?.score ?? 0);
  const previousTotals = players.map((i) => totals[i] - deltas[i]);
  const ranks = calculateRanks(totals);
  const previousRanks = calculateRanks(previousTotals);

  return players
    .map((i) => ({
      playerIndex: i,
      total: totals[i],
      previousTotal: previousTotals[i],
      delta: deltas[i],
      rank: ranks[i],
      // Everyone starts tied, so movement means nothing after a single round
      movement: rounds.length > 1 ? previousRanks[i] - ranks[i] : 0,
    }))
    .sort((a, b) => b.total - a.total);
}
