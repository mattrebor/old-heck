import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useDelayedFlag } from "./useDelayedFlag";

describe("useDelayedFlag", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  function wait(ms: number) {
    act(() => {
      vi.advanceTimersByTime(ms);
    });
  }

  it("should turn on only after the delay, and off right away", () => {
    const { result, rerender } = renderHook(({ isOn }) => useDelayedFlag(isOn, 1000), {
      initialProps: { isOn: true },
    });
    wait(999);
    expect(result.current).toBe(false);
    wait(1);
    expect(result.current).toBe(true);
    rerender({ isOn: false });
    expect(result.current).toBe(false);
  });

  it("should start the delay again after a short blip", () => {
    const { result, rerender } = renderHook(({ isOn }) => useDelayedFlag(isOn, 1000), {
      initialProps: { isOn: true },
    });
    wait(900);
    rerender({ isOn: false });
    rerender({ isOn: true });
    wait(900);
    expect(result.current).toBe(false);
    wait(100);
    expect(result.current).toBe(true);
  });
});
