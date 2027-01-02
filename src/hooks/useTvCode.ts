import { useEffect, useState } from "react";
import { reserveTvCode } from "../tvPairing";
import { getOwnTvId } from "../utils/tvDevice";

// Well within the hour that a code lasts
const RENEW_MS = 30 * 60 * 1000;

/**
 * Code for a phone to send a game to this TV, kept valid while it is shown
 */
export function useTvCode(): { code: string | null; hasFailed: boolean } {
  const [code, setCode] = useState<string | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    let isActive = true;
    let currentCode: string | null = null;

    async function renew() {
      try {
        const reserved = await reserveTvCode(getOwnTvId(), currentCode);
        if (!isActive) return;
        currentCode = reserved;
        setCode(reserved);
        setHasFailed(false);
      } catch (error) {
        console.error("Could not get a TV code:", error);
        if (isActive) setHasFailed(true);
      }
    }

    renew();
    const timer = setInterval(renew, RENEW_MS);
    return () => {
      isActive = false;
      clearInterval(timer);
    };
  }, []);

  return { code, hasFailed };
}
