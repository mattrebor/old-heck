import type { Game, Round } from '../../src/types';
import { calculateOldHeckScore } from '../../src/scoring';
import { calculateStandings } from '../../src/utils/ranking';

export type TvState =
  | 'blind'
  | 'bidding'
  | 'last-bid'
  | 'forbidden-total'
  | 'playing'
  | 'standings'
  | 'new-leader'
  | 'final';

const CURRENT_ROUND = 15;

type FirestoreValue = Record<string, unknown>;

const FIRESTORE_HOST = `${process.env.VITE_FIRESTORE_EMULATOR_HOST || '127.0.0.1'}:${
  process.env.VITE_FIRESTORE_EMULATOR_PORT || '8080'
}`;

function encode(value: unknown): FirestoreValue {
  if (value === null || value === undefined) return { nullValue: null };
  if (typeof value === 'string') return { stringValue: value };
  if (typeof value === 'boolean') return { booleanValue: value };
  if (typeof value === 'number') return { integerValue: String(value) };
  if (Array.isArray(value)) return { arrayValue: { values: value.map(encode) } };
  return { mapValue: { fields: encodeFields(value) } };
}

function encodeFields(value: object): Record<string, FirestoreValue> {
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, encode(v)]));
}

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
  const current = createScoredRound(CURRENT_ROUND, players);
  const lastBidder = (current.firstBidderIndex + players.length - 1) % players.length;

  // A two-digit blind bid is the widest thing a tile has to hold
  current.scores[0] = { ...current.scores[0], bid: 12, blindBid: true };
  current.scores = current.scores.map((ps, i) => ({
    ...ps,
    bid:
      (state === 'blind' && !ps.blindBid) || (state === 'bidding' && i === lastBidder)
        ? -1
        : ps.bid,
    blindBid: state === 'bidding' && i === lastBidder ? false : ps.blindBid,
    met: state === 'playing' && i % 4 !== 3 ? ps.met : null,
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

  const hasRound = !['standings', 'new-leader', 'final'].includes(state);
  const rounds = Array.from({ length: CURRENT_ROUND - 1 }, (_, i) =>
    createScoredRound(i + 1, players)
  );
  if (state === 'new-leader') {
    // Enough points to take whoever was last past everyone else
    const last = calculateStandings(rounds.slice(0, -1), players.length).at(-1)!;
    rounds[rounds.length - 1].scores[last.playerIndex].score = 200;
  }

  return {
    setup: { players, decks: 10, maxRounds: 17, firstPlayerIndex: 0 },
    rounds,
    ...(hasRound && { inProgressRound: current }),
    currentPhase:
      state === 'playing' ? 'results' : hasRound ? 'bidding' : 'score-review',
    biddingPhase: state === 'blind' ? 'blind-declaration-and-entry' : 'regular-bid-entry',
    status: state === 'final' ? 'completed' : 'in_progress',
  } as Omit<Game, 'id'>;
}

/** Write a game straight to the Firestore emulator, bypassing security rules */
export async function seedTvGame(gameId: string, game: object): Promise<void> {
  const projectId = 'demo-old-heck';
  const response = await fetch(
    `http://${FIRESTORE_HOST}/v1/projects/${projectId}/databases/(default)/documents/games/${gameId}`,
    {
      method: 'PATCH',
      headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: encodeFields(game) }),
    }
  );
  if (!response.ok) throw new Error(`Seeding failed: ${await response.text()}`);
}
