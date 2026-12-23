/**
 * Check whether a browser must read Firestore updates over XHR
 *
 * Safari (WebKit) can receive a live update and then hold it until Firestore's
 * next keep-alive, up to 30 seconds later. Saving still works, so only the
 * screens that are watching fall behind. The Firestore team's workaround is to
 * turn off fetch streams on WebKit:
 * https://github.com/firebase/firebase-js-sdk/issues/9789
 *
 * @param nav - The browser's navigator
 * @returns True for Safari and for every browser on iOS and iPadOS
 */
export function prefersXhrTransport(nav: {
  userAgent: string;
  platform: string;
  maxTouchPoints: number;
}): boolean {
  // iPads report themselves as Macs, so touch support is what tells them apart
  const isIOS =
    /iPad|iPhone|iPod/.test(nav.userAgent) ||
    (nav.platform === "MacIntel" && nav.maxTouchPoints > 1);

  // Chrome, Edge and Android browsers also have "Safari" in their user agent
  const isSafari = /^((?!chrome|android|crios|fxios).)*safari/i.test(
    nav.userAgent
  );

  return isIOS || isSafari;
}
