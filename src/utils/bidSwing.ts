export type BidSide = "over" | "under" | "match";

export type BidSwing = {
  totalBids: number;
  side: BidSide;
  /** The latest of over or under, remembered while the bids match */
  lastUnevenSide: BidSide | null;
  /** The latest change took the table from under to over, or back */
  hasSwung: boolean;
};

/**
 * Tell whether the bids are over, under or equal to the tricks available
 *
 * @param totalBids - Sum of the bids entered so far
 * @param tricksAvailable - Number of tricks available in this round
 * @returns Which side of the tricks the bids are on
 */
export function getBidSide(totalBids: number, tricksAvailable: number): BidSide {
  if (totalBids === tricksAvailable) return "match";
  return totalBids > tricksAvailable ? "over" : "under";
}

/**
 * Follow the bid total and notice when it swings from under to over, or back.
 * Passing through a match on the way still counts as one swing.
 *
 * @param previous - Result for the previous total, or null for the first one
 * @param totalBids - Sum of the bids entered so far
 * @param tricksAvailable - Number of tricks available in this round
 * @returns The new state, to pass in as `previous` next time
 */
export function trackBidSwing(
  previous: BidSwing | null,
  totalBids: number,
  tricksAvailable: number
): BidSwing {
  const side = getBidSide(totalBids, tricksAvailable);
  const lastSide = previous?.lastUnevenSide ?? null;
  if (side === "match") {
    return { totalBids, side, lastUnevenSide: lastSide, hasSwung: false };
  }
  return {
    totalBids,
    side,
    lastUnevenSide: side,
    hasSwung: lastSide !== null && lastSide !== side,
  };
}
