import { describe, it, expect } from "vitest";
import type { Round } from "../types";
import { fixPlayerScore, hasImpossibleResults } from "./roundFixes";

function createTestRound(players: [bid: number, met: boolean | null, score: number][]): Round {
  return {
    roundNumber: 3,
    firstBidderIndex: 0,
    trump: "♥",
    scores: players.map(([bid, met, score], i) => ({
      name: `Player ${i}`,
      bid,
      met,
      score,
      blindBid: false,
    })),
  };
}

describe("fixPlayerScore", () => {
  it("should score the changed player again and leave the rest alone", () => {
    // Player 1's score isn't what today's formula gives, and has to stay
    const round = createTestRound([[1, true, 11], [2, true, 99]]);
    const fixed = fixPlayerScore(round, 0, { met: false });
    expect(fixed.scores.map((player) => player.score)).toEqual([-11, 99]);
    expect(fixed.trump).toBe("♥");
    expect(round.scores[0].met).toBe(true);
  });

  it("should score a corrected bid and blind bid", () => {
    const round = createTestRound([[1, true, 11], [2, false, -14]]);
    expect(fixPlayerScore(round, 0, { bid: 3 }).scores[0].score).toBe(19);
    expect(fixPlayerScore(round, 0, { blindBid: true }).scores[0].score).toBe(22);
  });

  it("should use the game's own scoring", () => {
    const round = createTestRound([[1, true, 11], [3, true, 13]]);
    const scoring = { made: "plain", missed: "without-ten" } as const;
    expect(fixPlayerScore(round, 1, { bid: 2 }, scoring).scores[1].score).toBe(12);
    expect(fixPlayerScore(round, 1, { met: false }, scoring).scores[1].score).toBe(-3);
  });

  it("should not score a player without a result yet", () => {
    const round = createTestRound([[1, null, 0], [1, null, 0]]);
    expect(fixPlayerScore(round, 0, { bid: 2 }).scores[0]).toMatchObject({
      bid: 2,
      met: null,
      score: 0,
    });
  });
});

describe("hasImpossibleResults", () => {
  it("should notice when everyone made bids that don't match the tricks", () => {
    expect(hasImpossibleResults(createTestRound([[1, true, 11], [1, true, 11]]))).toBe(true);
  });

  it("should accept a miss, a missing result, or bids that match the tricks", () => {
    expect(hasImpossibleResults(createTestRound([[1, true, 11], [1, false, -11]]))).toBe(false);
    expect(hasImpossibleResults(createTestRound([[1, true, 11], [1, null, 0]]))).toBe(false);
    expect(hasImpossibleResults(createTestRound([[1, true, 11], [2, true, 14]]))).toBe(false);
  });
});
