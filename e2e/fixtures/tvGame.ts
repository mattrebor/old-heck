import type { Game, Round } from '../../src/types';
import { calculateOldHeckScore } from '../../src/scoring';
import { calculateStandings } from '../../src/utils/ranking';

export type TvState =
  | 'blind'
  | 'bidding'
  | 'overbid'
  | 'last-bid'
  | 'forbidden-total'
  | 'playing'
  | 'standings'
  | 'new-leader'
  | 'final'
  | 'tied'
  | 'tied-final';

const CURRENT_ROUND = 15;

function createScoredRound(roundNumber: number, players: string[]): Round {
  return {
    roundNumber,
    firstBidderIndex: (roundNumber - 1) % players.length,
    scores: players.map((name, i) => {
      const bid = (i + roundNumber) % 4;
      const met = (i * 7 + roundNumber) % 3 !== 0;
      const blindBid = i % 6 === 1;
      return { name, bid, met, blindBid, score: calculateOldHeckScore(bid, met, blindBid) };
    }),
  };
}

/** Build a game that has just reached the given TV scene, in round 15 of 17 */
export function buildTvGame(state: TvState, players: string[]): Omit<Game, 'id'> {
  const isPlaying = state === 'playing' || state === 'tied';
  const current = createScoredRound(CURRENT_ROUND, players);
  const lastBidder = (current.firstBidderIndex + players.length - 1) % players.length;

  // The widest suit name and status
  current.trump = '♦';
  current.isTrumpPlayed = isPlaying;

  // A two-digit blind bid is the widest thing a tile has to hold
  current.scores[0] = { ...current.scores[0], bid: 12, blindBid: true };
  current.scores = current.scores.map((ps, i) => ({
    ...ps,
    bid:
      (state === 'blind' && !ps.blindBid) || (state === 'bidding' && i === lastBidder)
        ? -1
        : ps.bid,
    blindBid: state === 'bidding' && i === lastBidder ? false : ps.blindBid,
    met: isPlaying && i % 4 !== 3 ? ps.met : null,
  }));

  // Bids of 5 and 10 use up all 15 tricks, which is the total nobody may reach
  if (state === 'last-bid' || state === 'forbidden-total') {
    current.scores = current.scores.map((ps, i) => ({
      ...ps,
      bid: i === current.firstBidderIndex ? 5 : 0,
      blindBid: false,
    }));
    current.scores[lastBidder].bid = state === 'last-bid' ? -1 : 10;
  }

  // The widest bid count and status, with the last two still to bid
  if (state === 'overbid') {
    current.scores = current.scores.map((ps, i) => ({
      ...ps,
      bid: i === current.firstBidderIndex ? 25 : 0,
      blindBid: false,
    }));
    current.scores[lastBidder].bid = -1;
    if (players.length > 2) {
      current.scores[(lastBidder + players.length - 1) % players.length].bid = -1;
    }
  }

  const hasRound = !['standings', 'new-leader', 'final', 'tied-final'].includes(state);
  let rounds = Array.from({ length: CURRENT_ROUND - 1 }, (_, i) =>
    createScoredRound(i + 1, players)
  );
  if (state === 'new-leader') {
    // Enough points to take whoever was last past everyone else
    const last = calculateStandings(rounds.slice(0, -1), players.length).at(-1)!;
    rounds[rounds.length - 1].scores[last.playerIndex].score = 200;
  }

  // Early games have few different scores: one or two at the bottom, a big tie
  // above them and, while playing, a single leader
  if (state === 'tied' || state === 'tied-final') {
    const round = createScoredRound(1, players);
    round.scores.forEach((ps, i) => {
      ps.score = i >= players.length - 2 ? -11 : state === 'tied' && i === 0 ? 11 : 10;
    });
    rounds = [round];
  }

  return {
    setup: { players, decks: 10, maxRounds: 17, firstPlayerIndex: 0 },
    rounds,
    ...(hasRound && { inProgressRound: current }),
    currentPhase:
      isPlaying ? 'results' : hasRound ? 'bidding' : 'score-review',
    biddingPhase: state === 'blind' ? 'blind-declaration-and-entry' : 'regular-bid-entry',
    status: state === 'final' || state === 'tied-final' ? 'completed' : 'in_progress',
  } as Omit<Game, 'id'>;
}
