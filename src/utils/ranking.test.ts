import { describe, it, expect } from "vitest";
import type { Round } from "../types";
import { calculateRanks, calculateStandings } from "./ranking";

function createRoundWithScores(roundNumber: number, scores: number[]): Round {
  return {
    roundNumber,
    firstBidderIndex: 0,
    scores: scores.map((score, i) => ({
      name: `Player ${i + 1}`,
      bid: 1,
      met: score > 0,
      score,
      blindBid: false,
    })),
  };
}

describe("calculateRanks", () => {
  it("should give tied scores the same rank without skipping the next", () => {
    expect(calculateRanks([10, 30, 30, 5])).toEqual([2, 1, 1, 3]);
  });

  it("should rank negative scores", () => {
    expect(calculateRanks([-11, 0, -22])).toEqual([2, 1, 3]);
  });
});

describe("calculateStandings", () => {
  it("should sort by total and report movement and latest points", () => {
    const rounds = [
      createRoundWithScores(1, [11, 10, -11]),
      createRoundWithScores(2, [-14, 10, 28]),
    ];
    const standings = calculateStandings(rounds, 3);

    expect(standings.map((s) => s.playerIndex)).toEqual([1, 2, 0]);
    expect(standings[1]).toEqual({
      playerIndex: 2,
      total: 17,
      previousTotal: -11,
      delta: 28,
      rank: 2,
      movement: 1,
    });
    expect(standings[2].movement).toBe(-2);
  });

  it("should show no movement after the first round", () => {
    const standings = calculateStandings(
      [createRoundWithScores(1, [-11, 11])],
      2
    );
    expect(standings.map((s) => s.movement)).toEqual([0, 0]);
  });

  it("should put everyone at zero before any round is complete", () => {
    const standings = calculateStandings([], 2);
    expect(standings.map((s) => [s.rank, s.total])).toEqual([
      [1, 0],
      [1, 0],
    ]);
  });
});
