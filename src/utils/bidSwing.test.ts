import { describe, it, expect } from "vitest";
import type { BidSwing } from "./bidSwing";
import { getBidSide, trackBidSwing } from "./bidSwing";

function getSwings(totals: number[], tricksAvailable: number): boolean[] {
  let state: BidSwing | null = null;
  return totals.map((total) => {
    state = trackBidSwing(state, total, tricksAvailable);
    return state.hasSwung;
  });
}

describe("getBidSide", () => {
  it("should compare the bids with the tricks", () => {
    expect(getBidSide(4, 5)).toBe("under");
    expect(getBidSide(5, 5)).toBe("match");
    expect(getBidSide(6, 5)).toBe("over");
  });
});

describe("trackBidSwing", () => {
  it("should not swing on the first total or while staying on one side", () => {
    expect(getSwings([0, 2, 4], 5)).toEqual([false, false, false]);
  });

  it("should swing when going from under to over and back", () => {
    expect(getSwings([4, 7, 3], 5)).toEqual([false, true, true]);
  });

  it("should swing once when passing through a match", () => {
    expect(getSwings([4, 5, 6, 7], 5)).toEqual([false, false, true, false]);
  });

  it("should not swing when returning from a match to the same side", () => {
    expect(getSwings([4, 5, 4], 5)).toEqual([false, false, false]);
  });
});
