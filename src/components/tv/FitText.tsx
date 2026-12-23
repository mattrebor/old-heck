import { useLayoutEffect, useRef } from "react";

// Shrinking further would be unreadable across a room; ellipsis takes over
const DEFAULT_MIN_SCALE = 0.55;

/**
 * Single line of text that shrinks to fit its box, down to `minScale` of its
 * full size, and is then cut off with an ellipsis. Set the full size with a
 * font-size class. The size is applied directly to the DOM node because it
 * depends on measured layout and shouldn't trigger another render.
 */
export default function FitText({
  text,
  className = "",
  minScale = DEFAULT_MIN_SCALE,
}: {
  text: string;
  minScale?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    function fit() {
      if (!element) return;
      element.style.fontSize = "";
      if (element.scrollWidth <= element.clientWidth) return;
      const fullSize = parseFloat(getComputedStyle(element).fontSize);
      const scale = (element.clientWidth / element.scrollWidth) * 0.97;
      element.style.fontSize = `${fullSize * Math.max(minScale, scale)}px`;
    }

    fit();
    window.addEventListener("resize", fit);
    document.fonts?.ready.then(fit); // Widths change once the web font loads
    return () => window.removeEventListener("resize", fit);
  });

  return (
    <span
      ref={ref}
      data-fit
      className={`block min-w-0 max-w-full truncate leading-[1.18] ${className}`}
    >
      {text}
    </span>
  );
}
