import { useState } from "react";
import type { HTMLAttributes, KeyboardEvent } from "react";
import PlayerAvatar from "../PlayerAvatar";

// Every row has this height, which dragging relies on
export const SEAT_ROW_HEIGHT = 52;

/**
 * One player in the seating list
 */
export default function SeatRow({
  name,
  seat,
  isStarter,
  isSelected,
  isRenaming,
  isDragging,
  isListDragging,
  offset,
  canInsertAfter,
  handleProps,
  onTap,
  onRename,
  onInsertAfter,
  onKeyMove,
}: {
  name: string;
  seat: number;
  isStarter: boolean;
  isSelected: boolean;
  isRenaming: boolean;
  isDragging: boolean;
  isListDragging: boolean;
  offset: number;
  canInsertAfter: boolean;
  handleProps: HTMLAttributes<HTMLElement>;
  onTap: () => void;
  onRename: (name: string | null) => void;
  onInsertAfter: () => void;
  onKeyMove: (step: number) => void;
}) {
  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    onKeyMove(event.key === "ArrowUp" ? -1 : 1);
  }

  return (
    <li
      data-testid={`setup-seat-${seat}`}
      className={`relative flex items-center border-b border-felt-200 first:rounded-t-xl last:rounded-b-xl last:border-b-0 ${
        isSelected ? "bg-bid-100" : "bg-white"
      } ${isDragging ? "z-20 shadow-xl" : ""} ${
        isListDragging && !isDragging ? "transition-transform duration-150" : ""
      }`}
      style={{
        height: SEAT_ROW_HEIGHT,
        transform: offset ? `translateY(${offset}px)` : undefined,
      }}
    >
      <button
        type="button"
        {...handleProps}
        onKeyDown={handleKeyDown}
        data-testid={`setup-seat-handle-${seat}`}
        aria-label={`Move ${name}. Drag, or use the arrow keys.`}
        className="flex h-full w-11 flex-none cursor-grab touch-none select-none items-center justify-center text-xl text-gray-500"
      >
        ☰
      </button>
      {isRenaming ? (
        <RenameInput name={name} onRename={onRename} />
      ) : (
        <button
          type="button"
          onClick={onTap}
          aria-pressed={isSelected}
          data-testid={`setup-seat-name-${seat}`}
          className="flex h-full min-w-0 flex-1 items-center gap-2 text-left"
        >
          <span className="w-6 flex-none text-right font-bold text-gray-500">
            {seat + 1}
          </span>
          <PlayerAvatar name={name} size="sm" />
          <span className="truncate text-lg font-semibold text-gray-800">{name}</span>
          {isStarter && (
            <span
              data-testid="setup-starter"
              className="flex-none rounded-full bg-gold-500 px-2 py-0.5 text-sm font-bold text-gray-900"
            >
              Starts
            </span>
          )}
        </button>
      )}
      <span className="w-12 flex-none" />
      {canInsertAfter && (
        <button
          type="button"
          onClick={onInsertAfter}
          data-testid={`setup-seat-insert-${seat}`}
          aria-label={`Add someone after ${name}`}
          // Sits on the line between two seats
          className="absolute -bottom-[22px] right-1 z-10 flex h-11 w-11 items-center justify-center"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-bid-500 bg-white text-lg font-bold leading-none text-bid-600">
            +
          </span>
        </button>
      )}
    </li>
  );
}

function RenameInput({
  name,
  onRename,
}: {
  name: string;
  onRename: (name: string | null) => void;
}) {
  const [draft, setDraft] = useState(name);

  return (
    <input
      autoFocus
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onFocus={(e) => e.target.select()}
      onBlur={() => onRename(draft)}
      onKeyDown={(e) => {
        if (e.key === "Enter") onRename(draft);
        if (e.key === "Escape") onRename(null);
      }}
      data-testid="setup-rename-input"
      aria-label={`New name for ${name}`}
      autoCapitalize="words"
      autoComplete="off"
      enterKeyHint="done"
      className="h-10 min-w-0 flex-1 rounded-lg border-2 border-bid-500 px-3 text-lg font-semibold focus:outline-none"
    />
  );
}
