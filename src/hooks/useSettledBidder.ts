import { useEffect, useState } from "react";
import type { Round } from "../types";
import {
  BID_SETTLE_MS,
  filterNonBlindBidders,
  getOrderedPlayerIndices,
} from "../utils/bidding";

/**
 * Keep the current bidder in place while their bid is still being adjusted
 *
 * Every +/- tap is sent to spectators, so a player's first tap already counts
 * as a bid. Waiting for the bid to settle keeps spectator screens in step with
 * the scorekeeper's, which waits the same time before moving on.
 *
 * @param round - The round being bid on
 * @param nextBidderIndex - First player without a bid, or null if all have bid
 * @returns Index of the player to show as bidding, or null once all bids are in
 */
export function useSettledBidder(
  round: Round | null,
  nextBidderIndex: number | null
): number | null {
  const roundNumber = round?.roundNumber;
  const bidsKey = round?.scores.map((ps) => ps.bid).join(",");
  const [settled, setSettled] = useState({ roundNumber, index: nextBidderIndex });

  useEffect(() => {
    const timer = setTimeout(
      () => setSettled({ roundNumber, index: nextBidderIndex }),
      BID_SETTLE_MS
    );
    return () => clearTimeout(timer);
  }, [roundNumber, bidsKey, nextBidderIndex]);

  if (!round || settled.index === null || settled.roundNumber !== roundNumber) {
    return nextBidderIndex;
  }

  const settledPlayer = round.scores[settled.index];
  if (!settledPlayer || settledPlayer.blindBid || settledPlayer.bid < 0) {
    return nextBidderIndex;
  }

  // Show the latest bidder, in case the next player's bid has arrived too
  const bidders = filterNonBlindBidders(
    getOrderedPlayerIndices(round.firstBidderIndex, round.scores.length),
    round.scores
  );
  const nextPosition =
    nextBidderIndex === null ? bidders.length : bidders.indexOf(nextBidderIndex);
  return bidders[nextPosition - 1] ?? nextBidderIndex;
}
