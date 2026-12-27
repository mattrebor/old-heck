import { useEffect, useState } from "react";
import type { Round } from "../../types";
import { isRedSuit } from "../../utils/trump";
import SuitIcon from "../trump/SuitIcon";
import FitText from "./FitText";

const MOMENT_MS = 3500;

/**
 * Fills the screen for a moment when the first trump is played. Stays quiet when
 * the page opens after that. Give it a key per round.
 */
export default function TvTrumpMoment({
  round: { trump, isTrumpPlayed = false },
}: {
  round: Round;
}) {
  const [wasPlayed, setWasPlayed] = useState(isTrumpPlayed);
  const [isShowing, setIsShowing] = useState(false);
  // Adjusted while rendering, so the moment starts together with the new status
  if (wasPlayed !== isTrumpPlayed) {
    setWasPlayed(isTrumpPlayed);
    setIsShowing(isTrumpPlayed);
  }

  useEffect(() => {
    if (!isShowing) return;
    const timer = setTimeout(() => setIsShowing(false), MOMENT_MS);
    return () => clearTimeout(timer);
  }, [isShowing]);

  if (!isShowing || trump === undefined || trump === "none") return null;

  return (
    <div
      role="status"
      data-testid="tv-trump-moment"
      className="fixed inset-0 z-20 flex flex-col items-center justify-center gap-[4vmin] bg-tv-deep px-[4vw] text-center font-bold text-tv-ink animate-tv-fade motion-reduce:animate-none"
    >
      <SuitIcon
        suit={trump}
        className={`text-[48vmin] animate-tv-pop motion-reduce:animate-none ${
          isRedSuit(trump) ? "text-tv-suit" : ""
        }`}
      />
      <div className="w-full">
        <FitText text="Trump has been played!" className="text-[14vmin]" />
      </div>
    </div>
  );
}
