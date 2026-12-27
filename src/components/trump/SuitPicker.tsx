import type { Trump } from "../../types";
import { SUITS, isRedSuit } from "../../utils/trump";
import SuitIcon from "./SuitIcon";

export default function SuitPicker({
  trump,
  onPick,
}: {
  trump: Trump | undefined;
  onPick: (trump: Trump) => void;
}) {
  function getButtonClass(option: Trump) {
    return `flex min-h-[52px] items-center justify-center rounded-xl border-2 bg-white ${
      option === trump ? "border-bid-600 ring-4 ring-bid-300" : "border-gray-300"
    } ${isRedSuit(option) ? "text-red-600" : "text-gray-900"}`;
  }

  return (
    <div className="grid grid-cols-5 gap-2">
      {SUITS.map(({ suit, name }) => (
        <button
          key={suit}
          type="button"
          onClick={() => onPick(suit)}
          aria-label={name}
          aria-pressed={suit === trump}
          data-testid={`trump-pick-${name.toLowerCase()}`}
          className={getButtonClass(suit)}
        >
          <SuitIcon suit={suit} className="text-3xl" />
        </button>
      ))}
      <button
        type="button"
        onClick={() => onPick("none")}
        aria-pressed={trump === "none"}
        data-testid="trump-pick-none"
        className={`${getButtonClass("none")} text-sm font-bold leading-tight`}
      >
        No trump
      </button>
    </div>
  );
}
