import { useContext } from "react";
import type { Standing } from "../../utils/ranking";
import { isNewLeader } from "../../utils/ranking";
import { TV_LEADER_REVEAL_MS, formatDelta } from "../../utils/tvLayout";
import AnimatedScore from "./AnimatedScore";
import FitText from "./FitText";
import { TvShellContext } from "./tvShellContext";

export default function TvStandingRow({
  standing,
  name,
  highlight,
}: {
  standing: Standing;
  name: string;
  highlight: "top" | "bottom" | null;
}) {
  const { playerIndex, rank, movement, delta, previousTotal, total } = standing;
  const { isCompact } = useContext(TvShellContext);
  const isNewTop = isNewLeader(standing);
  const isTop = highlight === "top";
  const rankColor = isTop
    ? ""
    : highlight === "bottom"
    ? "text-tv-low"
    : "text-tv-soft";

  function getChangeColor(value: number): string {
    if (isTop) return "";
    return value > 0 ? "text-tv-made" : "text-tv-loss";
  }

  return (
    <div
      data-player={playerIndex}
      data-testid={`tv-standing-${playerIndex}`}
      className={`max-h-[17vmin] rounded-[1.4vmin] [container-type:size] ${
        isTop ? "bg-tv-gold text-tv-on-gold" : "bg-tv-tile"
      } ${
        highlight === "bottom" ? "ring-[0.5vmin] ring-inset ring-tv-low" : ""
      } ${
        isNewTop
          ? "relative z-10 animate-tv-crown motion-reduce:animate-none"
          : ""
      }`}
      style={
        isNewTop ? { animationDelay: `${TV_LEADER_REVEAL_MS}ms` } : undefined
      }
    >
      <div
        className={`h-full flex items-center gap-[0.45em] px-[0.5em] leading-[1.18] ${
          isCompact
            ? "text-[length:min(74cqh,7.6cqw)]"
            : "text-[length:min(58cqh,7.6cqw)]"
        }`}
      >
        <span className={`flex-none w-[1.35em] ${rankColor}`}>
          {isNewTop ? (
            <span
              role="img"
              aria-label="New leader"
              className="inline-block rounded-[0.3em] bg-tv-deep px-[0.15em] text-[0.8em]"
            >
              👑
            </span>
          ) : (
            rank
          )}
        </span>
        <FitText text={name} className="flex-1" />
        <span
          className={`flex-none w-[1.7em] text-right text-[0.72em] ${getChangeColor(
            movement
          )}`}
        >
          {movement !== 0 && `${movement > 0 ? "▲" : "▼"}${Math.abs(movement)}`}
        </span>
        <span
          className={`flex-none w-[2.4em] text-right text-[0.72em] ${getChangeColor(
            delta
          )}`}
        >
          {formatDelta(delta)}
        </span>
        <span className="flex-none w-[2.4em] text-right">
          <AnimatedScore from={previousTotal} to={total} />
        </span>
      </div>
    </div>
  );
}
