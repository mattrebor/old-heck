import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, renderHook } from "@testing-library/react";
import type { Round } from "../types";
import { BID_SETTLE_MS } from "../utils/bidding";
import { useSettledBidder } from "./useSettledBidder";

function buildRound(bids: number[], roundNumber = 5): Round {
  return {
    roundNumber,
    firstBidderIndex: 0,
    scores: bids.map((bid, i) => ({
      name: `Player ${i}`,
      bid,
      met: null,
      score: 0,
      blindBid: false,
    })),
  };
}

function render(bids: number[]) {
  const nextOf = (values: number[]) => {
    const index = values.indexOf(-1);
    return index === -1 ? null : index;
  };
  const hook = renderHook(
    ({ round }) => useSettledBidder(round, nextOf(round.scores.map((ps) => ps.bid))),
    { initialProps: { round: buildRound(bids) } }
  );
  return {
    result: hook.result,
    update: (values: number[], roundNumber?: number) =>
      hook.rerender({ round: buildRound(values, roundNumber) }),
  };
}

function wait(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

describe("useSettledBidder", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("should stay on a player until their bid stops changing", () => {
    const { result, update } = render([-1, -1, -1]);
    update([1, -1, -1]);
    wait(BID_SETTLE_MS - 100);
    update([2, -1, -1]);
    wait(BID_SETTLE_MS - 100);
    expect(result.current).toBe(0);

    wait(100);
    expect(result.current).toBe(1);
  });

  it("should show the latest bidder when two bids arrive close together", () => {
    const { result, update } = render([-1, -1, -1]);
    update([1, -1, -1]);
    update([1, 0, -1]);
    expect(result.current).toBe(1);
  });

  it("should stay on the current player when an earlier bid is corrected", () => {
    const { result, update } = render([1, -1, -1]);
    update([2, -1, -1]);
    expect(result.current).toBe(1);
  });

  it("should finish once the last bid settles", () => {
    const { result, update } = render([1, 1, -1]);
    update([1, 1, 0]);
    expect(result.current).toBe(2);
    wait(BID_SETTLE_MS);
    expect(result.current).toBeNull();
  });

  it("should not wait when a new round starts", () => {
    const { result, update } = render([1, 1, -1]);
    update([-1, -1, -1], 6);
    expect(result.current).toBe(0);
  });
});
