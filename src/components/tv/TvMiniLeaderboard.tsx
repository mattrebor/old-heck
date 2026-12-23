import type { Standing } from "../../utils/ranking";
import {
  TV_MIN_PLAYERS_FOR_BOTTOM_THREE,
  formatScore,
} from "../../utils/tvLayout";
import FitText from "./FitText";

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
  return (
    <>
      <h2 className="text-[4vh] text-tv-soft">{title}</h2>
      {standings.map(({ playerIndex, rank, total }) => (
        <div
          key={playerIndex}
          className="flex-1 max-h-[11vh] flex items-center gap-[0.9vw]"
        >
          <span className={`flex-none w-[1.7em] ${rankClass}`}>{rank}</span>
          <FitText text={names[playerIndex]} className="flex-1" />
          <span className="flex-none">{formatScore(total)}</span>
        </div>
      ))}
    </>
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
  return (
    <aside
      data-testid="tv-mini-leaderboard"
      className="w-[25vw] flex-none flex flex-col rounded-[2.4vh] bg-tv-deep px-[1.5vw] py-[2vh] text-[4.6vh] leading-[1.18]"
    >
      <LeaderboardGroup
        title={`Top ${Math.min(3, standings.length)}`}
        standings={standings.slice(0, 3)}
        names={names}
        rankClass="text-tv-gold"
      />
      {standings.length >= TV_MIN_PLAYERS_FOR_BOTTOM_THREE && (
        <>
          <hr className="my-[1.4vh] border-t-[0.3vh] border-tv-tile" />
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
