import { useEffect } from "react";

/**
 * Keep the screen awake while mounted. Browsers drop the lock when the tab is
 * hidden, so it is requested again whenever the page becomes visible.
 */
export function useWakeLock(): void {
  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    let isActive = true;

    async function requestLock() {
      if (!("wakeLock" in navigator) || document.visibilityState !== "visible") {
        return;
      }
      try {
        const newLock = await navigator.wakeLock.request("screen");
        if (isActive) {
          lock = newLock;
        } else {
          await newLock.release();
        }
      } catch (error) {
        // Refused, e.g. in low-power mode. The view still works without it.
        console.error("Could not keep the screen awake:", error);
      }
    }

    requestLock();
    document.addEventListener("visibilitychange", requestLock);
    return () => {
      isActive = false;
      document.removeEventListener("visibilitychange", requestLock);
      lock?.release().catch(() => {});
    };
  }, []);
}
