import { useEffect, useState } from "react";

/**
 * True once a condition has lasted for a while, so short blips don't show.
 * It turns off again right away.
 */
export function useDelayedFlag(isOn: boolean, delayMs: number): boolean {
  const [hasLasted, setHasLasted] = useState(false);

  useEffect(() => {
    if (!isOn) return;
    const timer = setTimeout(() => setHasLasted(true), delayMs);
    return () => {
      clearTimeout(timer);
      setHasLasted(false);
    };
  }, [isOn, delayMs]);

  return isOn && hasLasted;
}
