import {
  Timestamp,
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  writeBatch,
} from "firebase/firestore";
import { db } from "./firebase";
import { generateTvCode, isTvCodeExpired } from "./utils/tvCode";
import { getLastTvId } from "./utils/tvDevice";

// A TV shows a short code that leads to its long, random ID. The phone uses the
// code once, then writes the game to show under that ID. A code never leads to
// a game, because codes are short enough to try them all.

const MAX_CODE_TRIES = 5;

export type SentGame = { gameId: string; sentAt: number };

/**
 * Reserve a code for a TV for an hour
 *
 * @param tvId - The TV's own ID
 * @param currentCode - Code already on the screen, to keep it if possible
 * @returns The code to show
 */
export async function reserveTvCode(
  tvId: string,
  currentCode: string | null
): Promise<string> {
  for (let attempt = 1; ; attempt++) {
    const code = (attempt === 1 && currentCode) || generateTvCode();
    try {
      await setDoc(doc(db, "tvCodes", code), {
        tvId,
        createdAt: serverTimestamp(),
      });
      return code;
    } catch (error) {
      // Refused when another TV is using the code
      if (attempt === MAX_CODE_TRIES) throw error;
    }
  }
}

/**
 * Show a game on a TV that was used before
 */
export async function sendGameToTv(tvId: string, gameId: string): Promise<void> {
  await setDoc(doc(db, "tvs", tvId), { gameId, sentAt: Timestamp.now() });
}

/**
 * Show a game on the TV with this code
 *
 * @returns The TV's ID for next time, or null if no TV has the code
 */
export async function sendGameToTvCode(
  code: string,
  gameId: string
): Promise<string | null> {
  const codeRef = doc(db, "tvCodes", code);
  const snapshot = await getDoc(codeRef);
  if (!snapshot.exists()) return null;

  const { tvId, createdAt } = snapshot.data() as {
    tvId: string;
    createdAt: Timestamp;
  };
  if (isTvCodeExpired(createdAt.toMillis(), Date.now())) return null;

  const batch = writeBatch(db);
  batch.set(doc(db, "tvs", tvId), { gameId, sentAt: Timestamp.now() });
  batch.delete(codeRef);
  await batch.commit();
  return tvId;
}

/**
 * Show a new game on this phone's last TV, but only if the TV was still set to
 * the previous one. Someone else may be using the TV by now.
 */
export async function moveLastTvToGame(
  previousGameId: string,
  gameId: string
): Promise<void> {
  const tvId = getLastTvId();
  if (!tvId) return;
  const tv = await getDoc(doc(db, "tvs", tvId));
  if (tv.data()?.gameId === previousGameId) await sendGameToTv(tvId, gameId);
}

/**
 * Follow which game a TV should show
 *
 * @returns Function that stops following
 */
export function watchTv(
  tvId: string,
  onChange: (sent: SentGame | null) => void,
  onError: (error: Error) => void
): () => void {
  return onSnapshot(
    doc(db, "tvs", tvId),
    (snapshot) => {
      if (!snapshot.exists()) {
        // Offline, a missing document only means that it isn't known yet
        if (!snapshot.metadata.fromCache) onChange(null);
        return;
      }
      const { gameId, sentAt } = snapshot.data() as {
        gameId: string;
        sentAt: Timestamp;
      };
      onChange({ gameId, sentAt: sentAt.toMillis() });
    },
    onError
  );
}
