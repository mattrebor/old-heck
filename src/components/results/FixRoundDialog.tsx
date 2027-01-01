import { useState } from "react";
import type { Round, Scoring } from "../../types";
import { calculateBiddingValidation } from "../../utils/bidding";
import { fixPlayerScore, hasImpossibleResults } from "../../utils/roundFixes";
import FixPlayerRow from "./FixPlayerRow";
import ImpossibleResultsNote from "./ImpossibleResultsNote";

/**
 * Correct bids and results that were entered wrong. Nothing changes until the
 * fixes are saved.
 */
export default function FixRoundDialog({
  round,
  scoring,
  onSave,
  onCancel,
}: {
  round: Round;
  scoring?: Scoring;
  onSave: (round: Round) => Promise<void>;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState<Round>(round);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const isImpossible = hasImpossibleResults(draft);
  const { bidsEqualTricks } = calculateBiddingValidation(draft.scores, draft.roundNumber);

  async function handleSave() {
    setIsSaving(true);
    setError("");
    try {
      await onSave(draft);
    } catch (saveError) {
      console.error("Error fixing round:", saveError);
      setError("Failed to save the changes. Please try again.");
      setIsSaving(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="fix-round-title"
      className="fixed inset-0 z-50 overflow-y-auto bg-black/50 p-3 sm:p-4"
    >
      <div className="mx-auto my-4 w-full max-w-xl rounded-2xl bg-white p-4 shadow-2xl sm:p-6">
        <h2 id="fix-round-title" className="mb-4 text-2xl font-bold text-gray-800">
          Fix round {round.roundNumber}
        </h2>
        <ul>
          {draft.scores.map((player, i) => (
            <FixPlayerRow
              key={player.name}
              player={player}
              index={i}
              maxBid={round.roundNumber}
              onChange={(changes) => setDraft(fixPlayerScore(draft, i, changes, scoring))}
            />
          ))}
        </ul>
        {bidsEqualTricks && (
          <p role="alert" className="mt-4 text-base font-bold text-red-700">
            Bids can't total {draft.roundNumber}, the number of tricks. Change a bid to save.
          </p>
        )}
        {isImpossible && (
          <div className="mt-4">
            <ImpossibleResultsNote />
          </div>
        )}
        {error && (
          <p role="alert" className="mt-4 text-base font-bold text-red-700">
            {error}
          </p>
        )}
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            data-testid="fix-round-cancel"
            className="flex-1 rounded-xl bg-gray-200 px-4 py-3 font-bold text-gray-800 hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving || bidsEqualTricks || isImpossible}
            data-testid="fix-round-save"
            className="flex-1 rounded-xl bg-blue-600 px-4 py-3 font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
          >
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
