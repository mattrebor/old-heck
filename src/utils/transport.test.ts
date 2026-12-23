import { describe, it, expect } from "vitest";
import { prefersXhrTransport } from "./transport";

const MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)";
const SAFARI = `${MAC} AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.4 Safari/605.1.15`;
const CHROME = "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36";
const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 26_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)";

describe("prefersXhrTransport", () => {
  it.each([
    ["Safari on a Mac", SAFARI, "MacIntel", 0],
    ["an iPad, which claims to be a Mac", SAFARI, "MacIntel", 5],
    ["Safari on an iPhone", `${IPHONE} Version/26.5 Mobile/15E148 Safari/604.1`, "iPhone", 5],
    ["Chrome on an iPhone", `${IPHONE} CriOS/141.0.0.0 Mobile/15E148 Safari/604.1`, "iPhone", 5],
  ])("should use XHR for %s", (_name, userAgent, platform, maxTouchPoints) => {
    expect(prefersXhrTransport({ userAgent, platform, maxTouchPoints })).toBe(true);
  });

  it.each([
    ["Chrome on a Mac", `${MAC} ${CHROME}`, "MacIntel", 0],
    ["Chrome on Android", `Mozilla/5.0 (Linux; Android 15; Pixel 9) ${CHROME}`, "Linux armv8l", 5],
    ["Firefox", `${MAC} Gecko/20100101 Firefox/145.0`, "MacIntel", 0],
    ["Edge on a touchscreen", `Mozilla/5.0 (Windows NT 10.0; Win64; x64) ${CHROME} Edg/141.0.0.0`, "Win32", 10],
  ])("should keep the default for %s", (_name, userAgent, platform, maxTouchPoints) => {
    expect(prefersXhrTransport({ userAgent, platform, maxTouchPoints })).toBe(false);
  });
});
