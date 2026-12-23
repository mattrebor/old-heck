import { describe, it, expect } from "vitest";
import { createRound } from "./rounds";
import { getTvScene, hasBidActivity } from "./tvScene";

const round = createRound(
  { players: ["Alice", "Bob"], decks: 1, maxRounds: 25, firstPlayerIndex: 0 },
  3
);
const baseState = {
  gameStatus: "in_progress",
  currentPhase: "bidding",
  biddingPhase: "regular-bid-entry",
  currentRound: round,
  completedRoundCount: 2,
};

describe("getTvScene", () => {
  it("should follow the phases of a round", () => {
    expect(
      getTvScene({ ...baseState, biddingPhase: "blind-declaration-and-entry" })
    ).toBe("blind");
    expect(getTvScene(baseState)).toBe("bidding");
    expect(getTvScene({ ...baseState, currentPhase: "results" })).toBe("playing");
  });

  it.each(["completed", "score-review"])(
    "should show standings between rounds when the phase is %s",
    (currentPhase) => {
      expect(
        getTvScene({ ...baseState, currentPhase, currentRound: null })
      ).toBe("standings");
    }
  );

  it("should show the final scene once the game is complete", () => {
    expect(getTvScene({ ...baseState, gameStatus: "completed" })).toBe("final");
  });

  it("should wait when no round has started", () => {
    expect(
      getTvScene({ ...baseState, currentRound: null, completedRoundCount: 0 })
    ).toBe("waiting");
  });
});

describe("hasBidActivity", () => {
  it("should be false for no round or an untouched round", () => {
    expect(hasBidActivity(null)).toBe(false);
    expect(hasBidActivity(round)).toBe(false);
  });

  it("should count a bid of zero and a blind declaration", () => {
    const [first, second] = round.scores;
    expect(
      hasBidActivity({ ...round, scores: [{ ...first, bid: 0 }, second] })
    ).toBe(true);
    expect(
      hasBidActivity({ ...round, scores: [first, { ...second, blindBid: true }] })
    ).toBe(true);
  });
});
