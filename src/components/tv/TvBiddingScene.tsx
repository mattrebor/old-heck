import type { ReactNode } from "react";
import type { Round } from "../../types";
import { useBiddingViewModel } from "../../hooks/useBiddingViewModel";
import { getForbiddenBid } from "../../utils/bidding";
import { TV_MAX_PLAYERS_WITH_SIDEBAR } from "../../utils/tvLayout";
import TvBidChip from "./TvBidChip";
import TvBidStatus from "./TvBidStatus";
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

  const {
    orderedIndices,
    nonBlindOrderedIndices,
    nextBidderIndex: currentBidder,
    totalBids,
    tricksAvailable,
  } = viewModel;
  const playerCount = round.scores.length;
  // The current bidder may already have a bid that is still being adjusted
  const isAdjusting =
    currentBidder !== null && round.scores[currentBidder].bid >= 0;
  const nextBidder = nonBlindOrderedIndices.find(
    (i) => i !== currentBidder && round.scores[i].bid < 0
  );
  const forbiddenBid = isAdjusting
    ? null
    : getForbiddenBid(round.scores, tricksAvailable);
  const isTotalForbidden =
    totalBids === tricksAvailable && round.scores.every((ps) => ps.bid >= 0);

  // Big groups don't fit in full, so show only the most recent bids
  const chipIndices =
    playerCount > TV_MAX_PLAYERS_WITH_SIDEBAR
      ? nonBlindOrderedIndices
          .filter((i) => round.scores[i].bid >= 0)
          .slice(-RECENT_BID_COUNT)
      : orderedIndices;

  function getHeroLabel() {
    if (currentBidder !== null) return "Now bidding";
    return isTotalForbidden ? "Not ready to play" : "Ready to play";
  }

  function renderNote() {
    if (isTotalForbidden) {
      return <TvWarning text={`Bids can't total ${tricksAvailable}`} />;
    }
    if (forbiddenBid !== null) {
      return <TvWarning text={`Can't bid ${forbiddenBid}`} />;
    }
    if (currentBidder === null) return null;
    return (
      <span className="text-[6vh] text-tv-soft truncate">
        {nextBidder === undefined ? "Last to bid" : `Next: ${names[nextBidder]}`}
      </span>
    );
  }

  return (
    <TvLayout
      title={`Round ${round.roundNumber} of ${maxRounds}`}
      status={
        <TvBidStatus
          key={round.roundNumber}
          totalBids={totalBids}
          tricksAvailable={tricksAvailable}
        />
      }
    >
      <div className="flex-1 min-w-0 flex flex-col gap-[2.2vh]">
        <TvHero
          label={getHeroLabel()}
          text={currentBidder === null ? "Bids are in" : names[currentBidder]}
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
    // Wraps so it never runs under the leaderboard
    <span className="rounded-[1.6vh] bg-tv-miss px-[2vw] py-[1vh] text-[6vh] text-center text-balance whitespace-normal text-white animate-tv-pop motion-reduce:animate-none">
      {text}
    </span>
  );
}
