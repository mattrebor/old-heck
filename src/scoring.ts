import type { Scoring } from "./types";

/** Used when a game has no scoring saved. Changing it would change older games. */
export const DEFAULT_SCORING: Scoring = { made: "squared", missed: "same" };

/**
 * Calculate the score for a round of Old Heck based on bid outcome
 *
 * - Made bid: the bid part (bid × bid, or just the bid) + 10 points
 * - Missed bid: lose the same, lose only the bid part, or score 0
 * - Blind bid: 2x multiplier applied to either
 *
 * @param bid - The number of tricks bid by the player
 * @param met - Whether the player met their bid exactly
 * @param blindBid - Whether this was a blind bid (default: false)
 * @param scoring - The rules chosen for the game (default: DEFAULT_SCORING)
 * @returns The calculated score
 *
 * @example
 * // Regular bid of 3, made
 * calculateOldHeckScore(3, true, false) // returns 19
 *
 * @example
 * // Blind bid of 3, missed
 * calculateOldHeckScore(3, false, true) // returns -38
 */
export function calculateOldHeckScore(
  bid: number,
  met: boolean,
  blindBid: boolean = false,
  scoring: Scoring = DEFAULT_SCORING
): number {
  const bidPart = scoring.made === "squared" ? bid * bid : bid;
  const penalties: Record<Scoring["missed"], number> = {
    same: bidPart + 10,
    "without-ten": bidPart,
    zero: 0,
  };
  // Subtracting from 0 avoids a score of -0
  const baseScore = met ? bidPart + 10 : 0 - penalties[scoring.missed];
  return blindBid ? baseScore * 2 : baseScore;
}

/**
 * What making and missing a bid is worth, such as "+19 / −19"
 */
export function describeScoring(bid: number, scoring: Scoring = DEFAULT_SCORING): string {
  const missed = calculateOldHeckScore(bid, false, false, scoring);
  return `+${calculateOldHeckScore(bid, true, false, scoring)} / ${
    missed < 0 ? `−${-missed}` : missed
  }`;
}
