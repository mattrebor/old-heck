import type { Standing } from "../../utils/ranking";
import { useRotatingIndex } from "../../hooks/useRotatingIndex";
import { TV_PLAYERS_PER_PAGE, paginate } from "../../utils/tvLayout";
import TvLayout from "./TvLayout";
import TvPodium from "./TvPodium";
import TvStandingsList from "./TvStandingsList";

/**
 * Game over: alternates between the podium and the full standings
 */
export default function TvFinalScene({
  standings,
  names,
}: {
  standings: Standing[];
  names: string[];
}) {
  const pages = paginate(standings, TV_PLAYERS_PER_PAGE);
  const viewIndex = useRotatingIndex(pages.length + 1);
  const pageIndex = viewIndex - 1;

  return (
    <TvLayout
      title={viewIndex === 0 ? "Game over" : "Final standings"}
      status="Old Heck"
    >
      {viewIndex === 0 ? (
        <TvPodium standings={standings} names={names} />
      ) : (
        <TvStandingsList
          key={pageIndex}
          standings={pages[pageIndex]}
          firstPosition={pageIndex * pages[0].length}
          playerCount={standings.length}
          names={names}
        />
      )}
    </TvLayout>
  );
}
