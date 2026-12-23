import { useEffect, useState } from "react";

const STANDINGS_HOLD_MS = 8000;

/**
 * Hold the standings on screen for a moment after a round completes, so they
 * don't vanish when the scorekeeper starts the next round straight away.
 *
 * Mount only once the game has loaded: the initial round count is the baseline.
 */
export function useStandingsHold(completedRoundCount: number): boolean {
  const [lastCount, setLastCount] = useState(completedRoundCount);
  const [isHolding, setIsHolding] = useState(false);

  // Adjusting state during render avoids a flash of the next scene
  if (completedRoundCount !== lastCount) {
    setLastCount(completedRoundCount);
    setIsHolding(completedRoundCount > lastCount);
  }

  useEffect(() => {
    if (!isHolding) return;
    const timer = setTimeout(() => setIsHolding(false), STANDINGS_HOLD_MS);
    return () => clearTimeout(timer);
  }, [isHolding, completedRoundCount]);

  return isHolding;
}
