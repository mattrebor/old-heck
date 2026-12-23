import type { ReactNode } from "react";
import type { Round } from "../../types";
import { TV_MAX_PLAYERS_WITH_SIDEBAR, getTileColumns } from "../../utils/tvLayout";
import TvBidChip from "./TvBidChip";
import TvHero from "./TvHero";
import TvLayout from "./TvLayout";

export default function TvBlindScene({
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
  const blindPlayers = round.scores
    .map((player, index) => ({ player, index }))
    .filter(({ player }) => player.blindBid);
  const columns = Math.max(
    4,
    blindPlayers.length > TV_MAX_PLAYERS_WITH_SIDEBAR
      ? getTileColumns(blindPlayers.length)
      : 4
  );

  return (
    <TvLayout
      title={`Round ${round.roundNumber} of ${maxRounds}`}
      status="Blind bidding"
    >
      <div className="flex-1 min-w-0 flex flex-col gap-[2.2vh]">
        <TvHero label="Double points" text="Blind bids?" />
        <p className="text-[6vh] leading-tight text-tv-soft truncate">
          {blindPlayers.length > 0
            ? "Going blind"
            : `${names[round.firstBidderIndex]} bids first`}
        </p>
        {blindPlayers.length > 0 && (
          <div
            className="grid gap-x-[1vw] gap-y-[1vh]"
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          >
            {blindPlayers.map(({ player, index }) => (
              <TvBidChip key={index} name={names[index]} player={player} />
            ))}
          </div>
        )}
      </div>
      {sidebar}
    </TvLayout>
  );
}
