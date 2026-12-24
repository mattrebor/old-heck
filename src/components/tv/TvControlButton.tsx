import type { ReactNode } from "react";

/**
 * Button in the TV top bar. Hidden rather than removed when nobody is touching
 * the screen, so the top bar never shifts.
 */
export default function TvControlButton({
  onClick,
  isVisible,
  isCompact,
  testId,
  children,
}: {
  onClick: () => void;
  isVisible: boolean;
  isCompact: boolean;
  testId: string;
  children: ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      data-testid={testId}
      className={`flex-none rounded-[1vmin] bg-tv-tile leading-tight text-tv-ink hover:bg-tv-ink hover:text-tv-deep focus-visible:outline focus-visible:outline-4 focus-visible:outline-tv-gold ${
        isCompact
          ? "min-h-[44px] px-[14px] text-[17px]"
          : "px-[1.6vmin] py-[0.8vmin] text-[2.6vmin]"
      } ${isVisible ? "" : "invisible"}`}
    >
      {children}
    </button>
  );
}
