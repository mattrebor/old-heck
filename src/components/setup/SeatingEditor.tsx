import { Fragment, useState } from "react";
import type { Seating } from "../../utils/seating";
import { useDragReorder } from "../../hooks/useDragReorder";
import {
  addPlayers,
  findSeat,
  movePlayer,
  removePlayer,
  swapPlayers,
} from "../../utils/seating";
import PlayerPicker from "./PlayerPicker";
import SeatActions from "./SeatActions";
import SeatRow, { SEAT_ROW_HEIGHT } from "./SeatRow";

type Focus = { kind: "selected" | "renaming" | "insert-after"; seat: number };

// Outside the component so that it runs once, when the element appears
function scrollIntoView(element: HTMLElement | null) {
  element?.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

/**
 * Choose who is playing, where they sit and who starts
 */
export default function SeatingEditor({
  seating,
  regulars,
  onChange,
}: {
  seating: Seating;
  regulars: string[];
  onChange: (seating: Seating) => void;
}) {
  const { players, firstPlayerIndex } = seating;
  const [focus, setFocus] = useState<Focus | null>(null);
  const [message, setMessage] = useState("");
  const { drag, getHandleProps, getRowOffset } = useDragReorder({
    count: players.length,
    onStart: () => setFocus(null),
    onMove: (from, to) => update(movePlayer(seating, from, to)),
  });
  const selectedSeat = focus?.kind === "selected" ? focus.seat : null;

  function update(next: Seating) {
    setFocus(null);
    setMessage("");
    onChange(next);
  }

  function handleAdd(names: string[], seat?: number) {
    const result = addPlayers(seating, names, seat);
    update(result.seating);
    if (result.duplicates.length > 0) {
      setMessage(`Already seated: ${result.duplicates.join(", ")}`);
    }
  }

  function handleRemove(seat: number) {
    update(removePlayer(seating, seat));
  }

  function handleTap(seat: number) {
    if (selectedSeat === null) setFocus({ kind: "selected", seat });
    else if (selectedSeat === seat) setFocus(null);
    else update(swapPlayers(seating, selectedSeat, seat));
  }

  function handleRename(seat: number, name: string | null) {
    const newName = name?.trim();
    setFocus(null);
    if (!newName || newName === players[seat]) return;
    const existingSeat = findSeat(players, newName);
    if (existingSeat >= 0 && existingSeat !== seat) {
      setMessage(`Already seated: ${newName}`);
      return;
    }
    update({ ...seating, players: players.map((name, i) => (i === seat ? newName : name)) });
  }

  function handleKeyMove(seat: number, step: number) {
    const to = seat + step;
    if (to >= 0 && to < players.length) update(movePlayer(seating, seat, to));
  }

  return (
    <div className={selectedSeat !== null ? "pb-32" : ""}>
      <h3 className="text-base font-bold text-gray-800">
        Players{players.length > 0 && ` (${players.length})`}
      </h3>
      <p className="mb-3 text-base text-gray-700">
        Go around the table and add each person in seat order.
      </p>
      <PlayerPicker
        regulars={regulars}
        players={players}
        testId="setup-picker"
        onAdd={handleAdd}
        onRemove={handleRemove}
      />
      <p role="status" className="mt-2 text-base font-semibold text-red-700 empty:hidden">
        {message}
      </p>

      {players.length > 0 && (
        <>
          <ol className="mt-4 rounded-xl border-2 border-felt-400 bg-white">
            {players.map((name, seat) => (
              <Fragment key={seat}>
                <SeatRow
                  name={name}
                  seat={seat}
                  isStarter={seat === firstPlayerIndex}
                  isSelected={seat === selectedSeat}
                  isRenaming={focus?.kind === "renaming" && focus.seat === seat}
                  isDragging={drag?.from === seat}
                  isListDragging={drag !== null}
                  offset={getRowOffset(seat, SEAT_ROW_HEIGHT)}
                  canInsertAfter={!drag && seat < players.length - 1}
                  handleProps={getHandleProps(seat)}
                  onTap={() => handleTap(seat)}
                  onRename={(newName) => handleRename(seat, newName)}
                  onInsertAfter={() =>
                    setFocus(
                      focus?.kind === "insert-after" && focus.seat === seat
                        ? null
                        : { kind: "insert-after", seat }
                    )
                  }
                  onKeyMove={(step) => handleKeyMove(seat, step)}
                />
                {focus?.kind === "insert-after" && focus.seat === seat && (
                  <li
                    ref={scrollIntoView}
                    className="border-b border-felt-200 bg-bid-50 px-3 pb-4 pt-6"
                  >
                    <p className="mb-2 text-base font-bold text-gray-800">
                      Who sits after {name}?
                    </p>
                    <PlayerPicker
                      regulars={regulars}
                      players={players}
                      hideSeated
                      testId="setup-insert"
                      onAdd={(names) => handleAdd(names, seat + 1)}
                      onRemove={handleRemove}
                    />
                  </li>
                )}
              </Fragment>
            ))}
          </ol>
          <p className="mt-2 text-sm text-gray-700">
            Tap a player to swap, rename, remove or have them start. Drag ☰ to
            move them, or tap + to add someone in between.
          </p>
        </>
      )}

      {selectedSeat !== null && (
        <SeatActions
          name={players[selectedSeat]}
          isStarter={selectedSeat === firstPlayerIndex}
          onStarter={() => update({ ...seating, firstPlayerIndex: selectedSeat })}
          onRename={() => setFocus({ kind: "renaming", seat: selectedSeat })}
          onRemove={() => handleRemove(selectedSeat)}
          onClose={() => setFocus(null)}
        />
      )}
    </div>
  );
}
