import { useContext } from "react";
import type { ReactNode } from "react";
import type { Round } from "../../types";
import { useRotatingIndex } from "../../hooks/useRotatingIndex";
import { calculateBiddingValidation } from "../../utils/bidding";
import {
  TV_PLAYERS_PER_PAGE,
  getCompactPageSizes,
  getCompactTileColumns,
  getTileColumns,
  paginate,
} from "../../utils/tvLayout";
import FitText from "./FitText";
import TvBidStatus from "./TvBidStatus";
import TvLayout from "./TvLayout";
import TvPageMarker from "./TvPageMarker";
import TvPlayerTile from "./TvPlayerTile";
import { TvShellContext } from "./tvShellContext";

const MAX_PLAYERS_WITH_AVATARS = 8;

export default function TvPlayingScene({
  round,
  maxRounds,
  names,
  trumpStrip,
  sidebar,
}: {
  round: Round;
  maxRounds: number;
  names: string[];
  trumpStrip: ReactNode;
  sidebar: ReactNode;
}) {
  const { isCompact, isPortrait } = useContext(TvShellContext);
  const pages = paginate(
    round.scores.map((player, index) => ({ player, index })),
    isCompact ? getCompactPageSizes(isPortrait).tiles : TV_PLAYERS_PER_PAGE
  );
  const pageIndex = useRotatingIndex(pages.length);
  const page = pages[pageIndex];
  const columns = isCompact
    ? getCompactTileColumns(page.length, isPortrait || Boolean(sidebar))
    : getTileColumns(page.length);
  const { totalBids } = calculateBiddingValidation(
    round.scores,
    round.roundNumber
  );

  return (
    <TvLayout
      title={
        <>
          Round {round.roundNumber} of {maxRounds}
          <TvPageMarker index={pageIndex} count={pages.length} />
        </>
      }
      status={
        <TvBidStatus
          key={round.roundNumber}
          totalBids={totalBids}
          tricksAvailable={round.roundNumber}
        />
      }
    >
      <div className="flex-1 min-w-0 flex flex-col gap-[1.6vmin]">
        <div className="flex-none flex portrait:flex-col items-center portrait:items-stretch justify-between gap-x-[2vw] gap-y-[1vmin]">
          <div
            data-testid="tv-starting-player"
            className="flex-1 portrait:flex-none min-w-0 text-tv-gold"
          >
            <FitText
              text={`Starting: ${names[round.firstBidderIndex]}`}
              className="text-[7vmin]"
            />
          </div>
          {trumpStrip}
        </div>
        <div
          key={pageIndex}
          className="flex-1 min-h-0 grid auto-rows-fr gap-x-[1.1vw] gap-y-[1.6vmin]"
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
        >
          {/* The result is part of the key so a new one replays the flip */}
          {page.map(({ player, index }, position) => (
            <TvPlayerTile
              key={`${index}-${player.met}`}
              name={names[index]}
              player={player}
              position={position}
              isStarting={index === round.firstBidderIndex}
              showAvatar={round.scores.length <= MAX_PLAYERS_WITH_AVATARS}
            />
          ))}
        </div>
      </div>
      {sidebar}
    </TvLayout>
  );
}
