import type { Round } from "../../types";
import { getTrumpName, isRedSuit } from "../../utils/trump";
import SuitIcon from "../trump/SuitIcon";

export default function ViewOnlyTrump({
  round: { trump, isTrumpPlayed },
  isPlaying,
}: {
  round: Round;
  isPlaying: boolean;
}) {
  const isSuit = trump !== undefined && trump !== "none";

  return (
    <div
      data-testid="view-trump"
      className="mb-4 flex items-center gap-3 rounded-lg border-2 border-blue-400 bg-white p-3 text-gray-900"
    >
      {isSuit && (
        <SuitIcon
          suit={trump}
          className={`text-3xl ${isRedSuit(trump) ? "text-red-600" : ""}`}
        />
      )}
      <span className="flex-1 text-lg font-bold">
        {trump === "none" ? "No trump" : `Trump: ${getTrumpName(trump)}`}
      </span>
      {isSuit && isPlaying && (
        <span className="text-base font-semibold text-gray-700">
          {isTrumpPlayed ? "Played" : "Not played yet"}
        </span>
      )}
    </div>
  );
}
