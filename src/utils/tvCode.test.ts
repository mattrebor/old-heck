import { describe, it, expect } from "vitest";
import { generateTvCode, isTvCodeExpired, normalizeTvCode } from "./tvCode";

describe("generateTvCode", () => {
  it("should use four consonants, which the security rules require", () => {
    for (let i = 0; i < 200; i++) {
      expect(generateTvCode()).toMatch(/^[BCDFGHJKMNPQRSTVWXZ]{4}$/);
    }
  });
});

describe("normalizeTvCode", () => {
  it("should accept small letters, spaces and extra characters", () => {
    expect(normalizeTvCode(" kq-pt ")).toBe("KQPT");
    expect(normalizeTvCode("kqptx")).toBe("KQPT");
  });
});

describe("isTvCodeExpired", () => {
  it("should expire after an hour", () => {
    const hour = 60 * 60 * 1000;
    expect(isTvCodeExpired(0, hour)).toBe(false);
    expect(isTvCodeExpired(0, hour + 1)).toBe(true);
  });
});
