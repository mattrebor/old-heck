import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "../firebase";
import { useDelayedFlag } from "./useDelayedFlag";

const WARN_AFTER_MS = 3000;

/**
 * Whether a game is in touch with the server. Firestore keeps changes and
 * retries on its own without reporting an error, so this is the only sign that
 * they haven't arrived.
 */
export function useGameConnection(gameId: string | undefined): {
  isOffline: boolean;
  hasUnsavedChanges: boolean;
} {
  const [isBrowserOnline, setIsBrowserOnline] = useState(navigator.onLine);
  const [isFromCache, setIsFromCache] = useState(false);
  const [hasPendingWrites, setHasPendingWrites] = useState(false);

  useEffect(() => {
    const update = () => setIsBrowserOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  useEffect(() => {
    if (!gameId) return;
    return onSnapshot(
      doc(db, "games", gameId),
      { includeMetadataChanges: true },
      ({ metadata }) => {
        setIsFromCache(metadata.fromCache);
        setHasPendingWrites(metadata.hasPendingWrites);
      },
      (error) => console.error("Error watching the connection:", error)
    );
  }, [gameId]);

  return {
    isOffline: useDelayedFlag(!isBrowserOnline || isFromCache, WARN_AFTER_MS),
    hasUnsavedChanges: useDelayedFlag(hasPendingWrites, WARN_AFTER_MS),
  };
}
