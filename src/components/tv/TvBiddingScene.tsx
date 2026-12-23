import type { ReactNode } from "react";
import type { Round } from "../../types";
import { useBiddingViewModel } from "../../hooks/useBiddingViewModel";
import { getForbiddenBid } from "../../utils/bidding";
import { TV_MAX_PLAYERS_WITH_SIDEBAR } from "../../utils/tvLayout";
import TvBidChip from "./TvBidChip";
import TvHero from "./TvHero";
import TvLayout from "./TvLayout";

const RECENT_BID_COUNT = 8;

function getChipColumns(playerCount: number): number {
  return playerCount > 12 && playerCount <= TV_MAX_PLAYERS_WITH_SIDEBAR ? 5 : 4;
}

export default function TvBiddingScene({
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
  const viewModel = useBiddingViewModel(round);
  if (!viewModel) return null;

  const { orderedIndices, nonBlindOrderedIndices, totalBids, tricksAvailable } =
    viewModel;
  const playerCount = round.scores.length;
  const [currentBidder, nextBidder] = nonBlindOrderedIndices.filter(
    (i) => round.scores[i].bid < 0
  );
  const allBidsIn = currentBidder === undefined;
  const forbiddenBid = getForbiddenBid(round.scores, tricksAvailable);

  // Big groups don't fit in full, so show only the most recent bids
  const chipIndices =
    playerCount > TV_MAX_PLAYERS_WITH_SIDEBAR
      ? nonBlindOrderedIndices
          .filter((i) => round.scores[i].bid >= 0)
          .slice(-RECENT_BID_COUNT)
      : orderedIndices;

  function renderNote() {
    if (allBidsIn && totalBids === tricksAvailable) {
      return <TvWarning text={`Bids can't total ${tricksAvailable}`} />;
    }
    if (forbiddenBid !== null) {
      return <TvWarning text={`Can't bid ${forbiddenBid}`} />;
    }
    if (allBidsIn) return null;
    return (
      <span className="text-[6vh] text-tv-soft truncate">
        {nextBidder === undefined ? "Last to bid" : `Next: ${names[nextBidder]}`}
      </span>
    );
  }

  return (
    <TvLayout
      title={`Round ${round.roundNumber} of ${maxRounds}`}
      status="Bidding"
    >
      <div className="flex-1 min-w-0 flex flex-col gap-[2.2vh]">
        <TvHero
          label={allBidsIn ? "Ready to play" : "Now bidding"}
          text={allBidsIn ? "Bids are in" : names[currentBidder]}
        />
        <div className="flex items-center justify-between gap-[3vw] leading-[1.05] whitespace-nowrap">
          <span data-testid="tv-bid-count" className="flex-none text-[15vh]">
            <span
              key={totalBids}
              className="inline-block animate-tv-pop motion-reduce:animate-none"
            >
              {totalBids}
            </span>{" "}
            of {tricksAvailable}{" "}
            <span className="text-[6vh] text-tv-soft">bid</span>
          </span>
          {renderNote()}
        </div>
        {chipIndices.length > 0 && (
          <div
            className="grid gap-x-[1vw] gap-y-[1vh]"
            style={{
              gridTemplateColumns: `repeat(${getChipColumns(
                playerCount
              )}, minmax(0, 1fr))`,
            }}
          >
            {chipIndices.map((i) => (
              <TvBidChip
                key={i}
                name={names[i]}
                player={round.scores[i]}
                isCurrentBidder={i === currentBidder}
              />
            ))}
          </div>
        )}
      </div>
      {sidebar}
    </TvLayout>
  );
}

function TvWarning({ text }: { text: string }) {
  return (
    <span className="rounded-[1.6vh] bg-tv-miss px-[2vw] py-[1vh] text-[7vh] text-white animate-tv-pop motion-reduce:animate-none">
      {text}
    </span>
  );
}
