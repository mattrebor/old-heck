import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useStoredFlag } from "./useStoredFlag";

describe("useStoredFlag", () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("should start off", () => {
    const { result } = renderHook(() => useStoredFlag("flag"));
    expect(result.current[0]).toBe(false);
  });

  it("should still work when storage is blocked", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("localStorage", {
      getItem: () => { throw new Error("blocked"); },
      setItem: () => { throw new Error("blocked"); },
    });
    const { result } = renderHook(() => useStoredFlag("flag"));
    act(() => result.current[1]());
    expect(result.current[0]).toBe(true);
    vi.restoreAllMocks();
  });

  it("should remember the setting", () => {
    const { result } = renderHook(() => useStoredFlag("flag"));
    act(() => result.current[1]());
    expect(result.current[0]).toBe(true);
    expect(renderHook(() => useStoredFlag("flag")).result.current[0]).toBe(true);

    act(() => result.current[1]());
    expect(renderHook(() => useStoredFlag("flag")).result.current[0]).toBe(false);
  });
});
