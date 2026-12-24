import { useState } from "react";
import type { BidSide } from "../../utils/bidSwing";
import { trackBidSwing } from "../../utils/bidSwing";
import { describeBidTotal } from "../../utils/bidding";

const SIDE_STYLES: Record<BidSide, { icon: string; color: string }> = {
  over: { icon: "🔥", color: "text-tv-over" },
  under: { icon: "❄️", color: "text-tv-under" },
  match: { icon: "", color: "text-tv-ink" },
};

/**
 * How far the bids are over or under the tricks. Pops on every change, and
 * swells and glows when the table swings from one side to the other. Give it a
 * key per round so that a new round doesn't count as a swing.
 */
export default function TvBidStatus({
  totalBids,
  tricksAvailable,
}: {
  totalBids: number;
  tricksAvailable: number;
}) {
  const [swing, setSwing] = useState(() =>
    trackBidSwing(null, totalBids, tricksAvailable)
  );
  // Adjusted while rendering, so the old text never shows in the new color
  if (swing.totalBids !== totalBids) {
    setSwing(trackBidSwing(swing, totalBids, tricksAvailable));
  }
  const { icon, color } = SIDE_STYLES[swing.side];

  return (
    <span
      key={totalBids}
      data-testid="tv-bid-status"
      data-side={swing.side}
      data-swung={swing.hasSwung}
      className={`inline-block origin-right motion-reduce:animate-none ${color} ${
        swing.hasSwung ? "animate-tv-swing" : "animate-tv-pop"
      }`}
    >
      {icon && <span aria-hidden="true">{icon} </span>}
      {describeBidTotal(totalBids, tricksAvailable)}
    </span>
  );
}
