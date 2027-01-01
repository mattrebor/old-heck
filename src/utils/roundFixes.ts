import type { PlayerScore, Round, Scoring } from "../types";
import { calculateOldHeckScore } from "../scoring";

/**
 * Change one player's bid or result and work out their score again.
 * Everyone else keeps the score they already have.
 *
 * @param round - The round to fix
 * @param playerIndex - Which player to change
 * @param changes - The corrected bid, blind bid or result
 * @param scoring - The rules chosen for the game, if it has any saved
 * @returns A copy of the round with the change
 */
export function fixPlayerScore(
  round: Round,
  playerIndex: number,
  changes: Partial<Pick<PlayerScore, "bid" | "blindBid" | "met">>,
  scoring?: Scoring
): Round {
  const scores = round.scores.map((player, i) => {
    if (i !== playerIndex) return player;
    const fixed = { ...player, ...changes };
    const score =
      fixed.met === null
        ? 0
        : calculateOldHeckScore(fixed.bid, fixed.met, fixed.blindBid, scoring);
    return { ...fixed, score };
  });
  return { ...round, scores };
}

/**
 * Whether everyone is marked as making their bid, although the bids don't add
 * up to the tricks played. Someone must have missed.
 *
 * @param round - The round with its results so far
 */
export function hasImpossibleResults(round: Round): boolean {
  const totalBids = round.scores.reduce((sum, player) => sum + player.bid, 0);
  return (
    round.scores.every((player) => player.met === true) &&
    totalBids !== round.roundNumber
  );
}
