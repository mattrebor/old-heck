import { useContext } from "react";
import type { ReactNode } from "react";
import type { Round } from "../../types";
import { TV_MAX_PLAYERS_WITH_SIDEBAR, getTileColumns } from "../../utils/tvLayout";
import TvBidChip from "./TvBidChip";
import TvHero from "./TvHero";
import TvLayout from "./TvLayout";
import { TvShellContext } from "./tvShellContext";

export default function TvBlindScene({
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
  const blindPlayers = round.scores
    .map((player, index) => ({ player, index }))
    .filter(({ player }) => player.blindBid);
  const wideColumns = Math.max(
    4,
    blindPlayers.length > TV_MAX_PLAYERS_WITH_SIDEBAR
      ? getTileColumns(blindPlayers.length)
      : 4
  );

  const compactColumns = isPortrait || sidebar ? 2 : 3;
  const columns = isCompact ? compactColumns : wideColumns;

  return (
    <TvLayout
      title={`Round ${round.roundNumber} of ${maxRounds}`}
      status="Blind bidding"
    >
      <div className="flex-1 min-w-0 flex flex-col gap-[2.2vmin]">
        {trumpStrip}
        <TvHero label="Double points" text="Blind bids?" />
        <p className="text-[6vmin] leading-tight text-tv-soft truncate">
          {blindPlayers.length > 0
            ? "Going blind"
            : `${names[round.firstBidderIndex]} bids first`}
        </p>
        {blindPlayers.length > 0 && (
          <div
            className="grid gap-x-[1vw] gap-y-[1vmin]"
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
