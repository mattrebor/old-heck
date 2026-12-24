import { describe, it, expect } from "vitest";
import { getFrequentPlayers } from "./frequentPlayers";

describe("getFrequentPlayers", () => {
  it("should put the most frequent first, then the most recent", () => {
    expect(getFrequentPlayers([["Cy", "Ann"], ["Bob", "Ann"]])).toEqual(["Ann", "Cy", "Bob"]);
  });

  it("should merge spellings and skip placeholders", () => {
    expect(getFrequentPlayers([["Ann ", "Player 2"], ["ANN", ""]])).toEqual(["Ann"]);
  });
});
