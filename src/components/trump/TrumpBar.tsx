import { useState } from "react";
import type { Trump } from "../../types";
import { getTrumpName, isRedSuit } from "../../utils/trump";
import SuitIcon from "./SuitIcon";
import SuitPicker from "./SuitPicker";

/**
 * Records the round's trump, and when the first one is played. Once trump can be
 * marked as played, it stays at the top of the screen while scrolling through the
 * results. Give it a key per round.
 */
export default function TrumpBar({
  trump,
  isTrumpPlayed,
  canMarkPlayed,
  onTrumpChange,
  onPlayedChange,
}: {
  trump: Trump | undefined;
  isTrumpPlayed: boolean;
  /** Only once bidding is done */
  canMarkPlayed: boolean;
  onTrumpChange: (trump: Trump) => void;
  onPlayedChange: (isPlayed: boolean) => void;
}) {
  const [isChanging, setIsChanging] = useState(false);
  const hasPlayedState = canMarkPlayed && trump !== undefined && trump !== "none";
  const linkClass = "min-h-[44px] flex-none px-2 text-base font-bold text-bid-700";

  function handlePick(newTrump: Trump) {
    setIsChanging(false);
    if (newTrump !== trump) onTrumpChange(newTrump);
  }

  return (
    <div
      data-testid="trump-bar"
      className={`mb-4 rounded-xl border-2 border-bid-400 bg-white p-3 shadow-card-hover ${
        hasPlayedState ? "sticky top-2 z-20" : ""
      }`}
    >
      {trump === undefined || isChanging ? (
        <>
          <p className="mb-2 text-base font-bold text-gray-800">What's trump?</p>
          <SuitPicker trump={trump} onPick={handlePick} />
        </>
      ) : (
        <div className="flex items-center gap-2">
          {trump !== "none" && (
            <SuitIcon
              suit={trump}
              className={`text-4xl ${isRedSuit(trump) ? "text-red-600" : "text-gray-900"}`}
            />
          )}
          <p className="min-w-0 flex-1 leading-tight text-gray-900">
            <span data-testid="trump-name" className="block text-lg font-bold">
              {getTrumpName(trump)}
            </span>
            {trump !== "none" && (
              <span data-testid="trump-status" className="block text-sm font-semibold text-gray-700">
                {!hasPlayedState && "Trump"}
                {hasPlayedState && (isTrumpPlayed ? "Trump played" : "Trump not played yet")}
              </span>
            )}
          </p>
          {hasPlayedState && isTrumpPlayed && (
            <button
              type="button"
              onClick={() => onPlayedChange(false)}
              data-testid="trump-undo-played"
              aria-label="Undo trump played"
              className={linkClass}
            >
              Undo
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsChanging(true)}
            data-testid="trump-change"
            aria-label="Change trump"
            className={linkClass}
          >
            Change
          </button>
        </div>
      )}
      {hasPlayedState && !isTrumpPlayed && !isChanging && (
        <button
          type="button"
          onClick={() => onPlayedChange(true)}
          data-testid="trump-mark-played"
          className="mt-2 min-h-[52px] w-full rounded-xl bg-bid-600 px-4 text-lg font-bold text-white hover:bg-bid-700"
        >
          Trump has been played
        </button>
      )}
    </div>
  );
}
