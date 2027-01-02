import { describe, it, expect } from "vitest";
import { getTvAddress } from "./tvAddress";

describe("getTvAddress", () => {
  it("should use the short address in production only", () => {
    expect(getTvAddress("oheck-ce403.web.app")).toBe("oldheck.web.app");
    expect(getTvAddress("old-heck-staging.web.app")).toBe(
      "old-heck-staging.web.app/tv"
    );
  });
});
