import { useContext } from "react";
import type { Round } from "../../types";
import { getTrumpName, isRedSuit } from "../../utils/trump";
import SuitIcon from "../trump/SuitIcon";
import FitText from "./FitText";
import { TvShellContext } from "./tvShellContext";

/**
 * The round's trump. A card at the top of the side column, or a strip on
 * screens that have no side column.
 */
export default function TvTrump({
  round: { trump, isTrumpPlayed },
  isPlaying,
  variant,
}: {
  round: Round;
  isPlaying: boolean;
  /** "tall" is a card with the whole side column to itself */
  variant: "card" | "tall" | "strip";
}) {
  const { isCompact } = useContext(TvShellContext);
  const isSuit = trump !== undefined && trump !== "none";
  const name = trump === undefined ? "Trump: not set" : getTrumpName(trump);
  const color = isSuit && isRedSuit(trump) ? "text-tv-suit" : "text-tv-ink";
  const status = isSuit && !isPlaying ? (
    <span className="flex-none text-tv-soft">Trump</span>
  ) : isSuit && (
    <span
      key={String(isTrumpPlayed)}
      data-testid="tv-trump-status"
      className={`flex-none whitespace-nowrap animate-tv-pop motion-reduce:animate-none ${
        isTrumpPlayed
          ? "rounded-[1.2vmin] bg-tv-gold px-[1.4vmin] text-tv-on-gold"
          : "text-tv-soft"
      }`}
    >
      {isTrumpPlayed ? "Played" : "Not played yet"}
    </span>
  );

  if (variant === "strip") {
    return (
      <div
        data-testid="tv-trump"
        className="flex-none min-w-0 flex items-center gap-[2vmin] rounded-[1.6vmin] bg-tv-deep px-[2.4vmin] py-[0.6vmin] text-[7vmin] leading-[1.15]"
      >
        {isSuit && <SuitIcon suit={trump} className={color} />}
        <span className={`whitespace-nowrap ${color}`}>{name}</span>
        {status && <span className="ml-auto text-[5vmin]">{status}</span>}
      </div>
    );
  }

  const isTall = variant === "tall";
  const iconSize = isTall ? "text-[34vmin]" : isCompact ? "text-[10vmin]" : "text-[15vmin]";
  return (
    <div
      data-testid="tv-trump"
      className={`flex flex-col items-center justify-center gap-[1vmin] rounded-[2.4vmin] bg-tv-deep px-[1.5vw] py-[1.8vmin] text-center text-[5vmin] leading-[1.18] ${
        isTall ? "flex-1" : "flex-none"
      }`}
    >
      {/* The leaderboard needs more of the height on a small screen */}
      <div
        className={`w-full flex items-center justify-center gap-[1vmin] ${
          isCompact ? "" : "flex-col"
        }`}
      >
        {isSuit && <SuitIcon suit={trump} className={`${color} ${iconSize}`} />}
        <div className={isCompact && isSuit ? "flex-1 min-w-0" : "w-full"}>
          <FitText
            text={name}
            className={`${color} ${isTall ? "text-[9vmin]" : "text-[7vmin]"}`}
          />
        </div>
      </div>
      {status}
    </div>
  );
}
