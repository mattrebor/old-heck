import { describe, it, expect } from "vitest";
import { getCompactTileColumns } from "./tvLayout";
import {
  formatDelta,
  formatScore,
  getDisplayNames,
  getStandingsColumns,
  getTileColumns,
  paginate,
} from "./tvLayout";

describe("getDisplayNames", () => {
  it("should use first names and add an initial only for duplicates", () => {
    expect(getDisplayNames(["Mike Reyes", "Mike Tran", "Ann Lee"])).toEqual([
      "Mike R",
      "Mike T",
      "Ann",
    ]);
  });

  it("should fall back to full names when initials also match", () => {
    expect(getDisplayNames(["Mike Tran", "Mike Tate"])).toEqual([
      "Mike Tran",
      "Mike Tate",
    ]);
  });

  it("should keep default names distinct", () => {
    expect(getDisplayNames(["Player 1", "Player 10", "Player 2"])).toEqual([
      "Player 1",
      "Player 10",
      "Player 2",
    ]);
  });
});

describe("paginate", () => {
  it("should keep everything on one page when it fits", () => {
    expect(paginate([1, 2, 3], 24)).toEqual([[1, 2, 3]]);
  });

  it("should balance pages instead of leaving a short last one", () => {
    const pages = paginate(Array.from({ length: 30 }, (_, i) => i), 24);
    expect(pages.map((p) => p.length)).toEqual([15, 15]);
  });
});

describe("grid columns", () => {
  it("should add columns as the group grows", () => {
    expect([2, 4, 6, 13, 20, 24].map(getTileColumns)).toEqual([2, 2, 3, 4, 5, 6]);
    expect([5, 13, 24].map(getStandingsColumns)).toEqual([1, 2, 3]);
  });
});

describe("score formatting", () => {
  it("should use a true minus sign and explicit plus for changes", () => {
    expect(formatScore(-14)).toBe("−14");
    expect(formatDelta(11)).toBe("+11");
    expect(formatDelta(-11)).toBe("−11");
    expect(formatDelta(0)).toBe("0");
  });
});

describe("getCompactTileColumns", () => {
  it("should keep a full page to four rows, or six when narrow", () => {
    for (let count = 1; count <= 16; count++) {
      expect(Math.ceil(count / getCompactTileColumns(count, false))).toBeLessThanOrEqual(4);
      expect(Math.ceil(count / getCompactTileColumns(count, true))).toBeLessThanOrEqual(6);
    }
  });
});
