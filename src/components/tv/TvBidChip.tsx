import type { PlayerScore } from "../../types";
import FitText from "./FitText";

export default function TvBidChip({
  name,
  player,
  isCurrentBidder = false,
}: {
  name: string;
  player: PlayerScore;
  isCurrentBidder?: boolean;
}) {
  const hasBid = player.bid >= 0;
  const waitingSymbol = isCurrentBidder ? "?" : "–";

  return (
    <div
      className={`flex items-center gap-[0.4vw] rounded-[1.2vh] px-[0.7vw] py-[0.5vh] ${
        isCurrentBidder
          ? "bg-tv-gold text-tv-on-gold"
          : hasBid || player.blindBid
          ? "bg-tv-tile"
          : "text-tv-soft ring-[0.3vh] ring-inset ring-tv-tile"
      }`}
    >
      <FitText text={name} className="flex-1 text-[4vh]" />
      <span
        key={player.bid}
        className={`flex-none text-[5vh] leading-[1.18] ${
          player.blindBid ? "text-tv-blind" : ""
        } ${hasBid ? "animate-tv-pop motion-reduce:animate-none" : ""}`}
      >
        {player.blindBid && <span className="text-[3vh]">⚡</span>}
        {hasBid ? player.bid : waitingSymbol}
      </span>
    </div>
  );
}
