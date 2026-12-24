import { useContext } from "react";
import type { Standing } from "../../utils/ranking";
import { isNewLeader } from "../../utils/ranking";
import { useRotatingIndex } from "../../hooks/useRotatingIndex";
import {
  TV_LEADER_REVEAL_MS,
  TV_PLAYERS_PER_PAGE,
  getCompactPageSizes,
  paginate,
} from "../../utils/tvLayout";
import TvLayout from "./TvLayout";
import TvPageMarker from "./TvPageMarker";
import TvStandingsList from "./TvStandingsList";
import { TvShellContext } from "./tvShellContext";

export default function TvStandingsScene({
  standings,
  roundNumber,
  names,
}: {
  standings: Standing[];
  roundNumber: number;
  names: string[];
}) {
  const { isCompact, isPortrait } = useContext(TvShellContext);
  const pages = paginate(
    standings,
    isCompact ? getCompactPageSizes(isPortrait).standings : TV_PLAYERS_PER_PAGE
  );
  const pageIndex = useRotatingIndex(pages.length);
  const hasNewLeader = standings.some(isNewLeader);
  const isLeadShared = standings.filter((s) => s.rank === 1).length > 1;

  return (
    <TvLayout
      title={
        <>
          Standings after round {roundNumber}
          <TvPageMarker index={pageIndex} count={pages.length} />
        </>
      }
      status={
        hasNewLeader && (
          <span
            data-testid="tv-new-leader"
            className="inline-block text-tv-gold animate-tv-rise motion-reduce:animate-none"
            style={{ animationDelay: `${TV_LEADER_REVEAL_MS}ms` }}
          >
            {isLeadShared ? "New co-leader!" : "New leader!"}
          </span>
        )
      }
    >
      <TvStandingsList
        key={pageIndex}
        standings={pages[pageIndex]}
        firstPosition={pageIndex * pages[0].length}
        playerCount={standings.length}
        names={names}
      />
    </TvLayout>
  );
}
