import type { Standing } from "../../utils/ranking";
import { useRotatingIndex } from "../../hooks/useRotatingIndex";
import { TV_PLAYERS_PER_PAGE, paginate } from "../../utils/tvLayout";
import TvLayout from "./TvLayout";
import TvPageMarker from "./TvPageMarker";
import TvStandingsList from "./TvStandingsList";

export default function TvStandingsScene({
  standings,
  roundNumber,
  names,
}: {
  standings: Standing[];
  roundNumber: number;
  names: string[];
}) {
  const pages = paginate(standings, TV_PLAYERS_PER_PAGE);
  const pageIndex = useRotatingIndex(pages.length);

  return (
    <TvLayout
      title={
        <>
          Standings after round {roundNumber}
          <TvPageMarker index={pageIndex} count={pages.length} />
        </>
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
