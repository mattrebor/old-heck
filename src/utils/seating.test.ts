import { describe, it, expect } from "vitest";
import {
  addPlayers,
  findSeat,
  movePlayer,
  parseNames,
  removePlayer,
  swapPlayers,
} from "./seating";
import type { Seating } from "./seating";

const seating: Seating = { players: ["Ann", "Bob", "Cy", "Dee"], firstPlayerIndex: 2 };

function getStarter({ players, firstPlayerIndex }: Seating): string {
  return players[firstPlayerIndex];
}

describe("parseNames", () => {
  it("should split lists and drop blanks and numbering", () => {
    expect(parseNames("1. Ann\n2) Bob Lee\n\n Cy , Dee,")).toEqual([
      "Ann", "Bob Lee", "Cy", "Dee",
    ]);
    expect(parseNames("  ")).toEqual([]);
  });
});

describe("addPlayers", () => {
  it("should add to the end", () => {
    const result = addPlayers(seating, ["Eve"]);
    expect(result.seating.players).toEqual(["Ann", "Bob", "Cy", "Dee", "Eve"]);
    expect(getStarter(result.seating)).toBe("Cy");
  });

  it("should keep the starter when seating someone before them", () => {
    const result = addPlayers(seating, ["Eve"], 1);
    expect(result.seating.players).toEqual(["Ann", "Eve", "Bob", "Cy", "Dee"]);
    expect(getStarter(result.seating)).toBe("Cy");
  });

  it("should leave out anyone already seated", () => {
    const result = addPlayers(seating, ["ann", "Eve", "EVE"]);
    expect(result.seating.players).toHaveLength(5);
    expect(result.duplicates).toEqual(["ann", "EVE"]);
  });

  it("should start with the first person added to an empty table", () => {
    const empty = { players: [], firstPlayerIndex: 0 };
    expect(getStarter(addPlayers(empty, ["Ann", "Bob"]).seating)).toBe("Ann");
  });
});

describe("removePlayer", () => {
  it("should keep the starter", () => {
    expect(getStarter(removePlayer(seating, 0))).toBe("Cy");
    expect(getStarter(removePlayer(seating, 3))).toBe("Cy");
  });

  it("should pass the start on when the starter leaves", () => {
    expect(getStarter(removePlayer(seating, 2))).toBe("Dee");
    expect(getStarter(removePlayer({ ...seating, firstPlayerIndex: 3 }, 3))).toBe("Ann");
  });
});

describe("movePlayer and swapPlayers", () => {
  it("should move a player and keep the starter", () => {
    expect(movePlayer(seating, 3, 0)).toEqual({
      players: ["Dee", "Ann", "Bob", "Cy"],
      firstPlayerIndex: 3,
    });
    expect(movePlayer(seating, 0, 2).players).toEqual(["Bob", "Cy", "Ann", "Dee"]);
  });

  it("should swap two players and keep the starter", () => {
    expect(swapPlayers(seating, 0, 2)).toEqual({
      players: ["Cy", "Bob", "Ann", "Dee"],
      firstPlayerIndex: 0,
    });
  });
});

describe("findSeat", () => {
  it("should ignore case", () => {
    expect(findSeat(seating.players, " bob ")).toBe(1);
    expect(findSeat(seating.players, "Zed")).toBe(-1);
  });
});
