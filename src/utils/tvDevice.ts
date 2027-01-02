import { nanoid } from "nanoid";

const OWN_ID_KEY = "tv-id";
const LAST_TV_KEY = "last-tv-id";

// Used when the browser blocks storage, so the TV works until it is reloaded
let fallbackId: string | null = null;

/**
 * This screen's own ID. It is long and random because anyone who knows it can
 * see which game the TV shows.
 */
export function getOwnTvId(): string {
  try {
    const stored = localStorage.getItem(OWN_ID_KEY);
    if (stored) return stored;
    const id = nanoid();
    localStorage.setItem(OWN_ID_KEY, id);
    return id;
  } catch {
    fallbackId ??= nanoid();
    return fallbackId;
  }
}

/**
 * The TV this phone last sent a game to
 */
export function getLastTvId(): string | null {
  try {
    return localStorage.getItem(LAST_TV_KEY);
  } catch {
    return null;
  }
}

export function saveLastTvId(tvId: string): void {
  try {
    localStorage.setItem(LAST_TV_KEY, tvId);
  } catch (error) {
    console.error("Could not remember the TV:", error);
  }
}
