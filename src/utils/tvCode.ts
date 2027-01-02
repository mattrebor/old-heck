// Consonants only: one phone keyboard is enough, nothing looks like a digit,
// and no words come out
const LETTERS = "BCDFGHJKMNPQRSTVWXZ";

export const TV_CODE_LENGTH = 4;

/** Must match `tvCodeExpired` in firestore.rules */
const TV_CODE_LIFETIME_MS = 60 * 60 * 1000;

/**
 * Make up a code for a TV to show
 */
export function generateTvCode(): string {
  return Array.from(
    { length: TV_CODE_LENGTH },
    () => LETTERS[Math.floor(Math.random() * LETTERS.length)]
  ).join("");
}

/**
 * Clean up a code as it is typed
 *
 * @example
 * normalizeTvCode("kq 7pt") // returns "KQPT"
 */
export function normalizeTvCode(input: string): string {
  return input
    .toUpperCase()
    .replace(/[^A-Z]/g, "")
    .slice(0, TV_CODE_LENGTH);
}

/**
 * Check whether a code is too old to use
 */
export function isTvCodeExpired(createdAtMs: number, nowMs: number): boolean {
  return nowMs - createdAtMs > TV_CODE_LIFETIME_MS;
}
