import { describe, it, expect } from "vitest";
import type { Standing } from "./ranking";
import { calculateRanks } from "./ranking";
import { getLeaderboardRows, getTopAndBottom } from "./topAndBottom";

function createStandings(totals: number[]): Standing[] {
  const ranks = calculateRanks(totals);
  return totals.map((total, i) => ({
    playerIndex: i,
    total,
    previousTotal: 0,
    delta: total,
    rank: ranks[i],
    movement: 0,
  }));
}

function getGroups(totals: number[]) {
  const { top, bottom } = getTopAndBottom(createStandings(totals));
  return [top.map((s) => s.total), bottom.map((s) => s.total)];
}

describe("getTopAndBottom", () => {
  it("should find three on each side without ties", () => {
    expect(getGroups([8, 7, 6, 5, 4, 3, 2, 1])).toEqual([[8, 7, 6], [3, 2, 1]]);
  });

  it("should let in everyone tied for the last place in a group", () => {
    expect(getGroups([9, 8, 7, 7, 7, 5, 2, 2, 2, 1])).toEqual([
      [9, 8, 7, 7, 7],
      [2, 2, 2, 1],
    ]);
  });

  it("should never put a player in both groups", () => {
    expect(getGroups([11, 11, 11, 11, 11, 11, 11, -10])).toEqual([
      [11, 11, 11, 11, 11, 11, 11],
      [-10],
    ]);
  });

  it("should have no bottom when everyone is tied", () => {
    expect(getGroups(Array(9).fill(10))).toEqual([Array(9).fill(10), []]);
  });

  it("should have no bottom with fewer than 8 players", () => {
    expect(getGroups([7, 6, 5, 4, 3, 2, 1])).toEqual([[7, 6, 5], []]);
    expect(getGroups([2, 1])).toEqual([[2, 1], []]);
  });
});

describe("getLeaderboardRows", () => {
  const getRows = (totals: number[]) =>
    getLeaderboardRows(createStandings(totals), 3).map((r) => [
      r.rank,
      r.playerIndexes,
    ]);

  it("should list everyone when they fit, ties included", () => {
    expect(getRows([9, 7, 7])).toEqual([[1, [0]], [2, [1]], [2, [2]]]);
  });

  it("should put a tie in one row when they don't fit", () => {
    expect(getRows([9, 7, 7, 7])).toEqual([[1, [0]], [2, [1, 2, 3]]]);
  });
});
