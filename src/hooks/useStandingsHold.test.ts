import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useStandingsHold } from "./useStandingsHold";

describe("useStandingsHold", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("should not hold when a game in progress is first opened", () => {
    const { result } = renderHook(() => useStandingsHold(3));
    expect(result.current).toBe(false);
  });

  it("should hold for 8 seconds after a round completes", () => {
    const { result, rerender } = renderHook(
      ({ count }) => useStandingsHold(count),
      { initialProps: { count: 3 } }
    );
    rerender({ count: 4 });
    expect(result.current).toBe(true);

    act(() => vi.advanceTimersByTime(7900));
    expect(result.current).toBe(true);
    act(() => vi.advanceTimersByTime(200));
    expect(result.current).toBe(false);
  });
});
