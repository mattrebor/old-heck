import type { Suit, Trump } from "../types";

export const SUITS: { suit: Suit; name: string }[] = [
  { suit: "♠", name: "Spades" },
  { suit: "♥", name: "Hearts" },
  { suit: "♦", name: "Diamonds" },
  { suit: "♣", name: "Clubs" },
];

/**
 * Name to show for a round's trump
 */
export function getTrumpName(trump: Trump | undefined): string {
  if (trump === undefined) return "Not set";
  return SUITS.find(({ suit }) => suit === trump)?.name ?? "No trump";
}

export function isRedSuit(trump: Trump): boolean {
  return trump === "♥" || trump === "♦";
}
