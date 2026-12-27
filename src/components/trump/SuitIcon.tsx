import type { Suit } from "../../types";

const PATHS: Record<Suit, string> = {
  "♠": "M12 1.5C9 6 3 9 3 14a4.5 4.5 0 0 0 7.9 2.9C10.7 19 10 21 8.5 22.5h7C14 21 13.3 19 13.1 16.9A4.5 4.5 0 0 0 21 14c0-5-6-8-9-12.5Z",
  "♥": "M12 21.5 10.5 20.1C5.4 15.4 2 12.3 2 8.5 2 5.4 4.4 3 7.5 3c1.7 0 3.4.8 4.5 2.1C13.1 3.8 14.8 3 16.5 3 19.6 3 22 5.4 22 8.5c0 3.8-3.4 6.9-8.5 11.6Z",
  "♦": "M12 1 20.5 12 12 23 3.5 12Z",
  "♣": "M12 1.5a4.6 4.6 0 0 0-4 7 4.6 4.6 0 1 0 2.9 7.9C10.7 18.8 10 21 8.5 22.5h7C14 21 13.3 18.8 13.1 16.4A4.6 4.6 0 1 0 16 8.5a4.6 4.6 0 0 0-4-7Z",
};

/**
 * Suit symbol in the current text color and size. Drawn, because iPhones and
 * iPads can show the characters as emoji, which ignore the color.
 */
export default function SuitIcon({
  suit,
  className = "",
}: {
  suit: Suit;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="currentColor"
      className={`h-[1em] w-[1em] flex-none ${className}`}
    >
      <path d={PATHS[suit]} />
    </svg>
  );
}
