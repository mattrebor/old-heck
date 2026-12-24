import { useContext } from "react";
import type { PlayerScore } from "../../types";
import FitText from "./FitText";
import { TvShellContext } from "./tvShellContext";

export default function TvBidChip({
  name,
  player,
  isCurrentBidder = false,
}: {
  name: string;
  player: PlayerScore;
  isCurrentBidder?: boolean;
}) {
  const { isCompact } = useContext(TvShellContext);
  const hasBid = player.bid >= 0;
  const waitingSymbol = isCurrentBidder ? "?" : "–";

  return (
    <div
      className={`flex items-center gap-[0.4vw] rounded-[1.2vmin] px-[0.7vw] py-[0.5vmin] ${
        isCurrentBidder
          ? "bg-tv-gold text-tv-on-gold"
          : hasBid || player.blindBid
          ? "bg-tv-tile"
          : "text-tv-soft ring-[0.3vmin] ring-inset ring-tv-tile"
      }`}
    >
      <FitText text={name} className={`flex-1 ${isCompact ? "text-[6vmin]" : "text-[4vmin]"}`} />
      <span
        key={player.bid}
        className={`flex-none leading-[1.18] ${
          isCompact ? "text-[7vmin]" : "text-[5vmin]"
        } ${
          player.blindBid ? "text-tv-blind" : ""
        } ${hasBid ? "animate-tv-pop motion-reduce:animate-none" : ""}`}
      >
        {player.blindBid && <span className="text-[3vmin]">⚡</span>}
        {hasBid ? player.bid : waitingSymbol}
      </span>
    </div>
  );
}
