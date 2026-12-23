import type { Standing } from "../../utils/ranking";
import { formatDelta } from "../../utils/tvLayout";
import AnimatedScore from "./AnimatedScore";
import FitText from "./FitText";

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
      className={`max-h-[17vh] rounded-[1.4vh] [container-type:size] ${
        isTop ? "bg-tv-gold text-tv-on-gold" : "bg-tv-tile"
      } ${
        highlight === "bottom" ? "ring-[0.5vh] ring-inset ring-tv-low" : ""
      }`}
    >
      <div className="h-full flex items-center gap-[0.45em] px-[0.5em] text-[length:min(58cqh,7.6cqw)] leading-[1.18]">
        <span className={`flex-none w-[1.35em] ${rankColor}`}>{rank}</span>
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
