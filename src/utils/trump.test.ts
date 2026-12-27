import { describe, it, expect } from "vitest";
import { getTrumpName, isRedSuit } from "./trump";

describe("getTrumpName", () => {
  it("should name suits, no trump and a trump that isn't picked yet", () => {
    expect(getTrumpName("♦")).toBe("Diamonds");
    expect(getTrumpName("none")).toBe("No trump");
    expect(getTrumpName(undefined)).toBe("Not set");
  });
});

describe("isRedSuit", () => {
  it("should be true for hearts and diamonds only", () => {
    expect((["♠", "♥", "♦", "♣", "none"] as const).filter(isRedSuit)).toEqual(["♥", "♦"]);
  });
});
