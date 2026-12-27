import { useContext } from "react";
import type { Standing } from "../../utils/ranking";
import {
  TV_MIN_PLAYERS_FOR_BOTTOM_THREE,
  formatScore,
} from "../../utils/tvLayout";
import FitText from "./FitText";
import { TvShellContext } from "./tvShellContext";

function LeaderboardGroup({
  title,
  standings,
  names,
  rankClass,
}: {
  title: string;
  standings: Standing[];
  names: string[];
  rankClass: string;
}) {
  const { isCompact } = useContext(TvShellContext);

  return (
    <div className="flex-1 min-w-0 flex flex-col">
      <h2 className="text-[4vmin] text-tv-soft">{title}</h2>
      {standings.map(({ playerIndex, rank, total }) => (
        <div
          key={playerIndex}
          className="flex-1 max-h-[11vmin] flex items-center gap-[0.9vw]"
        >
          <span className={`flex-none ${
              isCompact ? "w-[1.1em]" : "w-[1.7em]"
            } ${rankClass}`}>{rank}</span>
          <FitText text={names[playerIndex]} className="flex-1" />
          <span className="flex-none">{formatScore(total)}</span>
        </div>
      ))}
    </div>
  );
}

/**
 * Top 3, plus bottom 3 when there are enough players to keep them separate
 */
export default function TvMiniLeaderboard({
  standings,
  names,
}: {
  standings: Standing[];
  names: string[];
}) {
  const { isCompact } = useContext(TvShellContext);

  return (
    <aside
      data-testid="tv-mini-leaderboard"
      className={`w-full flex-none landscape:flex-1 landscape:min-h-0 flex flex-col portrait:flex-row portrait:gap-[4vw] rounded-[2.4vmin] bg-tv-deep px-[1.5vw] py-[2vmin] leading-[1.18] ${
        isCompact
          ? "text-[6vmin]"
          : "text-[4.6vmin]"
      }`}
    >
      <LeaderboardGroup
        title={`Top ${Math.min(3, standings.length)}`}
        standings={standings.slice(0, 3)}
        names={names}
        rankClass="text-tv-gold"
      />
      {standings.length >= TV_MIN_PLAYERS_FOR_BOTTOM_THREE && (
        <>
          <hr className="portrait:hidden my-[1.4vmin] border-t-[0.3vmin] border-tv-tile" />
          <LeaderboardGroup
            title="Bottom 3"
            standings={standings.slice(-3)}
            names={names}
            rankClass="text-tv-low"
          />
        </>
      )}
    </aside>
  );
}
