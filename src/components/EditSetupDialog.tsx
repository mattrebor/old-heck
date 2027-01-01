import { useState } from "react";
import type { GameSetup, Scoring } from "../types";
import type { Seating } from "../utils/seating";
import { useFrequentPlayers } from "../hooks/useFrequentPlayers";
import { calculateMaxRounds } from "../utils/rounds";
import { DEFAULT_SCORING } from "../scoring";
import ScoringPicker from "./setup/ScoringPicker";
import SeatingEditor from "./setup/SeatingEditor";

/**
 * Change the players, seats, starter, decks and scoring before the first bid
 */
export default function EditSetupDialog({
  setup,
  userId,
  onSave,
  onCancel,
}: {
  setup: GameSetup;
  userId: string | undefined;
  onSave: (setup: GameSetup) => Promise<void>;
  onCancel: () => void;
}) {
  const [decks, setDecks] = useState<number | "">(setup.decks);
  const [seating, setSeating] = useState<Seating>({
    players: setup.players,
    firstPlayerIndex: setup.firstPlayerIndex || 0,
  });
  const [scoring, setScoring] = useState<Scoring>(setup.scoring ?? DEFAULT_SCORING);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const regulars = useFrequentPlayers(userId);
  const isValid = seating.players.length >= 2 && decks !== "" && decks >= 1;

  async function handleSave() {
    if (!isValid) return;
    setIsSaving(true);
    setError("");
    try {
      await onSave({
        decks,
        maxRounds: calculateMaxRounds(decks, seating.players.length),
        ...seating,
        scoring,
      });
    } catch (saveError) {
      console.error("Error updating setup:", saveError);
      setError("Failed to update game setup. Please try again.");
      setIsSaving(false);
    }
  }

  return (
    <div
      data-scroll-container
      className="fixed inset-0 z-50 overflow-y-auto bg-black/50 p-3 sm:p-4"
    >
      <div className="mx-auto my-4 w-full max-w-xl rounded-2xl bg-white p-4 shadow-2xl sm:p-6">
        <h2 className="mb-2 text-2xl font-bold text-gray-800">Edit Game Setup</h2>
        <p className="mb-6 text-base text-gray-700">
          You can change this until the first bid is entered.
        </p>

        <SeatingEditor seating={seating} regulars={regulars} onChange={setSeating} />

        <label className="mt-6 block">
          <span className="mb-2 block text-base font-bold text-gray-800">
            Number of decks
          </span>
          <input
            type="number"
            min={1}
            value={decks}
            onChange={(e) =>
              setDecks(e.target.value === "" ? "" : Number(e.target.value))
            }
            className="w-full rounded-xl border-2 border-felt-500 bg-white px-4 py-3 text-lg font-semibold transition-all focus:border-gold-500 focus:outline-none focus:ring-4 focus:ring-gold-500/30"
          />
        </label>

        <div className="mt-6">
          <ScoringPicker scoring={scoring} onChange={setScoring} />
        </div>

        {error && (
          <p role="alert" className="mt-4 text-base font-semibold text-red-700">
            {error}
          </p>
        )}
        <div className="mt-6 flex gap-3">
          <button
            onClick={onCancel}
            data-testid="edit-setup-cancel-button"
            className="flex-1 rounded-xl bg-gray-200 px-4 py-3 font-bold text-gray-800 transition-all hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving || !isValid}
            data-testid="edit-setup-save-button"
            className="flex-1 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 px-4 py-3 font-bold text-white transition-all hover:from-blue-600 hover:to-blue-700 disabled:cursor-not-allowed disabled:from-gray-400 disabled:to-gray-400"
          >
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
