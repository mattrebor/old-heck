import { useEffect, useState } from "react";

const ROTATE_MS = 8000;

/**
 * Cycle through a number of pages on a timer. Stays on 0 with a single page.
 */
export function useRotatingIndex(count: number): number {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (count <= 1) return;
    const timer = setInterval(() => setIndex((i) => i + 1), ROTATE_MS);
    return () => clearInterval(timer);
  }, [count]);

  return count > 0 ? index % count : 0;
}
