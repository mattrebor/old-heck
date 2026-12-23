import { useEffect, useState } from "react";
import { prefersReducedMotion } from "../../utils/motion";
import { formatScore } from "../../utils/tvLayout";

const START_DELAY_MS = 600;
const DURATION_MS = 900;

/**
 * Score that counts from its previous value to the new one after mounting
 */
export default function AnimatedScore({
  from,
  to,
}: {
  from: number;
  to: number;
}) {
  const [progress, setProgress] = useState(() =>
    prefersReducedMotion() ? 1 : 0
  );

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const startAt = performance.now() + START_DELAY_MS;
    let frame = requestAnimationFrame(function step(now) {
      const next = Math.min(1, Math.max(0, (now - startAt) / DURATION_MS));
      setProgress(next);
      if (next < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return <>{formatScore(Math.round(from + (to - from) * progress))}</>;
}
