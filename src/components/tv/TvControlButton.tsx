import type { ReactNode } from "react";

/**
 * Button in the TV top bar. Hidden rather than removed when nobody is touching
 * the screen, so the top bar never shifts.
 */
export default function TvControlButton({
  onClick,
  isVisible,
  isCompact,
  isHighlighted = false,
  label,
  testId,
  children,
}: {
  onClick: () => void;
  isVisible: boolean;
  isCompact: boolean;
  isHighlighted?: boolean;
  /** For screen readers, when the button shows only a symbol */
  label?: string;
  testId: string;
  children: ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      data-testid={testId}
      aria-label={label}
      title={label}
      className={`flex-none rounded-[1vmin] leading-tight hover:bg-tv-ink hover:text-tv-deep focus-visible:outline focus-visible:outline-4 focus-visible:outline-tv-gold ${
        isHighlighted ? "bg-tv-gold text-tv-on-gold" : "bg-tv-tile text-tv-ink"
      } ${
        isCompact
          ? "min-h-[44px] px-[14px] text-[17px]"
          : "px-[1.6vmin] py-[0.8vmin] text-[2.6vmin]"
      } ${isVisible ? "" : "invisible"}`}
    >
      {children}
    </button>
  );
}
