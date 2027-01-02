import { describe, it, expect } from "vitest";
import { Timestamp } from "firebase/firestore";
import { buildHostLeaderboard, getGamesWithResults, getYears } from "./hostLeaderboard";
import type { Game } from "../types";

/** A finished game with one round, given as each player's score */
function createGame(date: string, scores: Record<string, number>): Game {
  const players = Object.keys(scores);
  return {
    createdAt: Timestamp.fromDate(new Date(`${date}T20:00:00`)),
    status: "completed",
    setup: { players, decks: 1, maxRounds: 1, firstPlayerIndex: 0 },
    rounds: [
      {
        roundNumber: 1,
        firstBidderIndex: 0,
        scores: players.map((name) => ({
          name,
          bid: 0,
          met: true,
          score: scores[name],
          blindBid: false,
        })),
      },
    ],
  };
}

const threeGames = [
  createGame("2026-03-01", { Ann: 20, Bob: 10, Cy: 5 }),
  createGame("2026-02-01", { Ann: 20, Bob: 20 }),
  createGame("2025-12-31", { ann: 5, "BOB ": 30 }),
];

describe("buildHostLeaderboard", () => {
  it("should give everyone tied for first a win, and leave out people without one", () => {
    const { ranked } = buildHostLeaderboard(threeGames);
    expect(ranked).toEqual([
      { name: "Ann", games: 3, wins: 2, rank: 1 },
      { name: "Bob", games: 3, wins: 2, rank: 1 },
    ]);
  });

  it("should only count the chosen year", () => {
    const { gameCount, ranked } = buildHostLeaderboard(threeGames, 2026);
    expect(gameCount).toBe(2);
    expect(ranked.map((r) => [r.name, r.wins, r.rank])).toEqual([
      ["Ann", 2, 1],
      ["Bob", 1, 2],
    ]);
  });

  it("should rank by wins, and share a rank when wins are equal", () => {
    const games = [
      createGame("2026-01-01", { Once: 1, Ann: 0 }),
      ...Array.from({ length: 2 }, () => createGame("2026-01-01", { Ann: 1, Bob: 0 })),
      createGame("2026-01-01", { Bob: 1, Ann: 0 }),
    ];
    expect(buildHostLeaderboard(games).ranked.map((r) => [r.name, r.wins, r.rank])).toEqual([
      ["Ann", 2, 1],
      ["Once", 1, 2],
      ["Bob", 1, 2],
    ]);
  });

  it("should leave out placeholder names and count a repeated name once", () => {
    const game = createGame("2026-01-01", { "Player 1": 30, Mike: 30, mike: 30 });
    expect(buildHostLeaderboard([game]).ranked).toEqual([
      { name: "Mike", games: 1, wins: 1, rank: 1 },
    ]);
  });

  it("should handle having no games", () => {
    expect(buildHostLeaderboard([])).toEqual({ gameCount: 0, ranked: [] });
  });
});

describe("getGamesWithResults", () => {
  it("should skip unfinished and empty games, and put the newest first", () => {
    const [newest, middle, oldest] = threeGames;
    const unfinished: Game = { ...newest, status: "in_progress" };
    const empty: Game = { ...newest, rounds: [] };
    const games = getGamesWithResults([oldest, unfinished, newest, empty, middle]);
    expect(games).toEqual([newest, middle, oldest]);
    expect(getYears(games)).toEqual([2026, 2025]);
  });
});
