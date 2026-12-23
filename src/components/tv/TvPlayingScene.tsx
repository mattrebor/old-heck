import type { ReactNode } from "react";
import type { Round } from "../../types";
import { useRotatingIndex } from "../../hooks/useRotatingIndex";
import { calculateBiddingValidation } from "../../utils/bidding";
import {
  TV_PLAYERS_PER_PAGE,
  getTileColumns,
  paginate,
} from "../../utils/tvLayout";
import TvLayout from "./TvLayout";
import TvPageMarker from "./TvPageMarker";
import TvPlayerTile from "./TvPlayerTile";

const MAX_PLAYERS_WITH_AVATARS = 8;

function describeBidTotal(difference: number): string {
  if (difference === 0) return "Bids match tricks";
  return `${difference > 0 ? "Overbid" : "Underbid"} by ${Math.abs(difference)}`;
}

export default function TvPlayingScene({
  round,
  maxRounds,
  names,
  sidebar,
}: {
  round: Round;
  maxRounds: number;
  names: string[];
  sidebar: ReactNode;
}) {
  const pages = paginate(
    round.scores.map((player, index) => ({ player, index })),
    TV_PLAYERS_PER_PAGE
  );
  const pageIndex = useRotatingIndex(pages.length);
  const page = pages[pageIndex];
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
        <span className="text-tv-gold">
          {describeBidTotal(totalBids - round.roundNumber)}
        </span>
      }
    >
      <div className="flex-1 min-w-0 flex flex-col gap-[1.6vh]">
        <p
          data-testid="tv-starting-player"
          className="flex-none text-[7vh] leading-[1.15] text-tv-gold truncate"
        >
          Starting: {names[round.firstBidderIndex]}
        </p>
        <div
          key={pageIndex}
          className="flex-1 min-h-0 grid auto-rows-fr gap-x-[1.1vw] gap-y-[1.6vh]"
          style={{
            gridTemplateColumns: `repeat(${getTileColumns(
              page.length
            )}, minmax(0, 1fr))`,
          }}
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
