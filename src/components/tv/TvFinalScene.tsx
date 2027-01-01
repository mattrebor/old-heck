import { useContext } from "react";
import type { Standing } from "../../utils/ranking";
import { useRotatingIndex } from "../../hooks/useRotatingIndex";
import { useWinnerReveal } from "../../hooks/useWinnerReveal";
import {
  TV_PLAYERS_PER_PAGE,
  getCompactPageSizes,
  paginate,
} from "../../utils/tvLayout";
import TvLayout from "./TvLayout";
import TvPodium from "./TvPodium";
import TvStandingsList from "./TvStandingsList";
import { TvShellContext } from "./tvShellContext";

/**
 * Game over: alternates between the podium and the full standings. The podium
 * stays until the fanfare is over.
 */
export default function TvFinalScene({
  standings,
  names,
  hasJustEnded,
}: {
  standings: Standing[];
  names: string[];
  hasJustEnded: boolean;
}) {
  const { isCompact, isPortrait } = useContext(TvShellContext);
  const pages = paginate(
    standings,
    isCompact ? getCompactPageSizes(isPortrait).standings : TV_PLAYERS_PER_PAGE
  );
  const reveal = useWinnerReveal(hasJustEnded);
  const viewIndex = useRotatingIndex(reveal === "quiet" ? pages.length + 1 : 1);
  const pageIndex = viewIndex - 1;

  return (
    <TvLayout
      title={viewIndex === 0 ? "Game over" : "Final standings"}
      status="Old Heck"
    >
      {viewIndex === 0 ? (
        reveal !== "starting" && (
          <TvPodium
            standings={standings}
            names={names}
            hasMusic={reveal === "music"}
          />
        )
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
