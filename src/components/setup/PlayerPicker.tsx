import { useState } from "react";
import type { ClipboardEvent, FormEvent } from "react";
import { findSeat, parseNames } from "../../utils/seating";

const MAX_CHIPS = 20;

/**
 * Pick people from past games, or type or paste new names
 */
export default function PlayerPicker({
  regulars,
  players,
  hideSeated = false,
  testId,
  onAdd,
  onRemove,
}: {
  regulars: string[];
  players: string[];
  hideSeated?: boolean;
  testId: string;
  onAdd: (names: string[]) => void;
  onRemove: (seat: number) => void;
}) {
  const [draft, setDraft] = useState("");
  const [showAll, setShowAll] = useState(false);

  const search = draft.trim().toLowerCase();
  const matches = regulars.filter(
    (name) =>
      name.toLowerCase().includes(search) &&
      !(hideSeated && findSeat(players, name) >= 0)
  );
  const chips = showAll || search ? matches : matches.slice(0, MAX_CHIPS);

  function addDraft() {
    const names = parseNames(draft);
    setDraft("");
    if (names.length > 0) onAdd(names);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    addDraft();
  }

  function handleBlur() {
    // Part of a known name is a search, not someone new
    if (matches.length === 0) addDraft();
  }

  function handlePaste(event: ClipboardEvent) {
    const names = parseNames(event.clipboardData.getData("text"));
    if (names.length < 2) return;
    event.preventDefault();
    setDraft("");
    onAdd(names);
  }

  function handleChipClick(name: string, seat: number) {
    setDraft("");
    if (seat >= 0) onRemove(seat);
    else onAdd([name]);
  }

  return (
    <div data-testid={testId}>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onPaste={handlePaste}
          onBlur={handleBlur}
          data-testid={`${testId}-input`}
          aria-label="Player name"
          placeholder={regulars.length > 0 ? "Find or add a name" : "Type a name"}
          autoCapitalize="words"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="next"
          className="min-w-0 flex-1 rounded-xl border-2 border-felt-500 bg-white px-4 py-3 text-lg font-semibold transition-all focus:border-gold-500 focus:outline-none focus:ring-4 focus:ring-gold-500/30"
        />
        <button
          type="submit"
          // Keeps the keyboard open for the next name
          onMouseDown={(e) => e.preventDefault()}
          data-testid={`${testId}-add`}
          className="flex-none rounded-xl bg-bid-600 px-5 text-lg font-bold text-white hover:bg-bid-700"
        >
          Add
        </button>
      </form>
      {chips.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {chips.map((name) => {
            const seat = findSeat(players, name);
            const isSeated = seat >= 0;
            return (
              <button
                key={name}
                type="button"
                // Stops a half-typed name from being added on blur
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handleChipClick(name, seat)}
                aria-pressed={isSeated}
                className={`flex min-h-[44px] min-w-0 max-w-full items-center gap-2 rounded-full border-2 px-4 text-base font-bold ${
                  isSeated
                    ? "border-felt-600 bg-felt-600 text-white"
                    : "border-felt-500 bg-white text-gray-800"
                }`}
              >
                <span className="truncate">{name}</span>
                {isSeated && (
                  <span className="flex-none text-sm text-felt-100">{seat + 1}</span>
                )}
              </button>
            );
          })}
          {chips.length < matches.length && (
            <button
              type="button"
              onClick={() => setShowAll(true)}
              className="min-h-[44px] px-3 text-base font-bold text-bid-600"
            >
              Show all {matches.length}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
