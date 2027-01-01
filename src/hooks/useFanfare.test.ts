import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useFanfare } from "./useFanfare";

let isAllowed = true;
let isStuck = false;
const sounds: FakeAudio[] = [];

class FakeAudio {
  src: string;
  muted = false;
  paused = true;
  currentTime = 5;
  preload = "";
  pause = vi.fn(() => {
    this.paused = true;
  });
  constructor(src: string) {
    this.src = src;
    sounds.push(this);
  }
  play = vi.fn(() => {
    if (isStuck) return new Promise<void>(() => {});
    if (isAllowed) {
      this.paused = false;
      return Promise.resolve();
    }
    return Promise.reject(new DOMException("Blocked", "NotAllowedError"));
  });
}

const getFanfare = () => sounds.find((s) => s.src.includes("fanfare"))!;

describe("useFanfare", () => {
  beforeEach(() => {
    isAllowed = true;
    isStuck = false;
    sounds.length = 0;
    const stored = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => stored.get(key) ?? null,
      setItem: (key: string, value: string) => stored.set(key, value),
    });
    vi.stubGlobal("Audio", FakeAudio);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  async function setup() {
    const hook = renderHook(() => useFanfare());
    await act(async () => {});
    return hook.result;
  }

  it("should play from the start when the browser allows sound", async () => {
    const result = await setup();
    expect(result.current.isBlocked).toBe(false);
    expect(await result.current.playFanfare()).toBe(true);
    expect(getFanfare().currentTime).toBe(0);
    expect(getFanfare().muted).toBe(false);
  });

  it("should stay blocked until a press the browser accepts", async () => {
    isAllowed = false;
    const result = await setup();
    expect(result.current.isBlocked).toBe(true);
    expect(await result.current.playFanfare()).toBe(false);

    await act(async () => document.body.click());
    expect(result.current.isBlocked).toBe(true);

    isAllowed = true;
    await act(async () => document.body.click());
    expect(result.current.isBlocked).toBe(false);
    expect(getFanfare().muted).toBe(true); // The press itself makes no sound
    expect(await result.current.playFanfare()).toBe(true);
    expect(getFanfare().muted).toBe(false);
  });

  it("should keep playing when the first press is the one that starts it", async () => {
    isAllowed = false;
    const result = await setup();
    isAllowed = true;
    await act(async () => {
      const isPlaying = result.current.playFanfare();
      document.body.click();
      expect(await isPlaying).toBe(true);
    });
    expect(result.current.isBlocked).toBe(false);
    expect(getFanfare().paused).toBe(false);
    expect(getFanfare().muted).toBe(false);
  });

  it("should not play when sound is off, and remember that", async () => {
    const result = await setup();
    act(() => result.current.toggleSound());
    expect(getFanfare().muted).toBe(true);
    expect(result.current.isSoundOn).toBe(false);
    expect(await result.current.playFanfare()).toBe(false);
    expect((await setup()).current.isSoundOn).toBe(false);
  });

  it("should give up if the sound does not start in time", async () => {
    const result = await setup();
    vi.useFakeTimers();
    isStuck = true;
    const isPlaying = result.current.playFanfare();
    await vi.advanceTimersByTimeAsync(2000);
    expect(await isPlaying).toBe(false);
    expect(getFanfare().pause).toHaveBeenCalled();
  });
});
