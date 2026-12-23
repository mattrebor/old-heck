import { useEffect, useState } from "react";

const IDLE_MS = 3000;

/**
 * True for a few seconds after the mouse moves or the screen is touched, and
 * on first load. Used to hide on-screen controls when nobody needs them.
 */
export function usePointerActivity(): boolean {
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    let timer = setTimeout(() => setIsActive(false), IDLE_MS);

    function handleActivity() {
      setIsActive(true);
      clearTimeout(timer);
      timer = setTimeout(() => setIsActive(false), IDLE_MS);
    }

    document.addEventListener("pointermove", handleActivity);
    document.addEventListener("pointerdown", handleActivity);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("pointermove", handleActivity);
      document.removeEventListener("pointerdown", handleActivity);
    };
  }, []);

  return isActive;
}
