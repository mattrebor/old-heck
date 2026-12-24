import type { PlayerScore } from "../../types";
import { hasResultRecorded } from "../../types";
import PlayerAvatar from "../PlayerAvatar";
import FitText from "./FitText";

const FLIP_STAGGER_MS = 30;

function getBidSizeClass(bid: number, showAvatar: boolean): string {
  // Two digits need room beside them for the result mark and blind badge
  if (bid >= 10) {
    return showAvatar
      ? "text-[length:min(46cqh,32cqw)]"
      : "text-[length:min(60cqh,32cqw)]";
  }
  return showAvatar
    ? "text-[length:min(46cqh,40cqw)]"
    : "text-[length:min(60cqh,48cqw)]";
}

export default function TvPlayerTile({
  name,
  player,
  position,
  showAvatar,
  isStarting,
}: {
  name: string;
  player: PlayerScore;
  position: number;
  showAvatar: boolean;
  isStarting: boolean;
}) {
  const hasResult = hasResultRecorded(player);
  const colors = !hasResult
    ? "bg-tv-tile"
    : player.met
    ? "bg-tv-made text-tv-on-made"
    : "bg-tv-miss text-white";
  const blindColor = !hasResult
    ? "text-tv-blind"
    : player.met
    ? "text-tv-on-blind"
    : "text-white";

  return (
    <div
      data-testid={`tv-tile-${position}`}
      data-result={hasResult ? (player.met ? "made" : "missed") : "pending"}
      className={`relative overflow-hidden rounded-[1.8vmin] [container-type:size] ${colors} ${
        hasResult ? "animate-tv-flip motion-reduce:animate-none" : ""
      }`}
      style={{ animationDelay: `${position * FLIP_STAGGER_MS}ms` }}
    >
      <div className="absolute inset-0 flex flex-col items-center justify-center px-[4cqw]">
        {showAvatar && <PlayerAvatar name={player.name} size="tile" />}
        <FitText
          text={name}
          className={
            showAvatar
              ? "text-[length:min(19cqh,18cqw)]"
              : "text-[length:min(27cqh,21cqw)]"
          }
        />
        <span
          className={`leading-none ${getBidSizeClass(player.bid, showAvatar)}`}
        >
          {Math.max(0, player.bid)}
        </span>
      </div>
      {isStarting && (
        <div className="absolute inset-0 rounded-[inherit] border-[0.8vmin] border-tv-gold" />
      )}
      {hasResult && (
        <span
          aria-label={player.met ? "Made it" : "Missed it"}
          className="absolute bottom-[6cqh] left-[5cqw] text-[length:min(36cqh,20cqw)] leading-none"
        >
          {player.met ? "✓" : "✗"}
        </span>
      )}
      {player.blindBid && (
        <span
          className={`absolute bottom-[8cqh] right-[3cqw] text-[length:min(13cqh,7.5cqw)] leading-none ${blindColor}`}
        >
          ⚡Blind
        </span>
      )}
    </div>
  );
}
