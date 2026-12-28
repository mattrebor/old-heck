import type { PlayerScore } from "../../types";
import PlayerAvatar from "../PlayerAvatar";

const STEP_BUTTON =
  "h-11 w-11 flex-none rounded-xl bg-bid-600 text-2xl font-bold text-white disabled:bg-gray-300";

/**
 * One player's bid and result, both of which can be corrected
 */
export default function FixPlayerRow({
  player,
  index,
  maxBid,
  onChange,
}: {
  player: PlayerScore;
  index: number;
  maxBid: number;
  onChange: (changes: Partial<Pick<PlayerScore, "bid" | "blindBid" | "met">>) => void;
}) {
  const results = [
    { label: "Made", met: true, selected: "border-green-700 bg-green-700 text-white" },
    { label: "Missed", met: false, selected: "border-red-700 bg-red-700 text-white" },
  ];

  return (
    <li className="border-t border-gray-300 py-3" data-testid={`fix-player-${index}`}>
      <div className="flex items-center gap-3">
        <PlayerAvatar name={player.name} size="sm" />
        <span className="min-w-0 flex-1 truncate font-bold text-gray-800">{player.name}</span>
        <label className="flex min-h-[44px] flex-none cursor-pointer items-center gap-2 text-base text-gray-800">
          <input
            type="checkbox"
            checked={player.blindBid}
            onChange={(e) => onChange({ blindBid: e.target.checked })}
            data-testid={`fix-blind-${index}`}
            className="h-5 w-5"
          />
          Blind
        </label>
        <span
          data-testid={`fix-score-${index}`}
          className="w-14 flex-none text-right font-mono text-lg font-bold text-gray-800"
        >
          {player.met === null ? "" : `${player.score > 0 ? "+" : ""}${player.score}`}
        </span>
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onChange({ bid: player.bid - 1 })}
          disabled={player.bid <= 0}
          aria-label={`Lower ${player.name}'s bid`}
          data-testid={`fix-bid-decrease-${index}`}
          className={STEP_BUTTON}
        >
          −
        </button>
        <span
          data-testid={`fix-bid-${index}`}
          className="w-7 flex-none text-center text-xl font-bold text-gray-800"
        >
          {player.bid}
        </span>
        <button
          type="button"
          onClick={() => onChange({ bid: player.bid + 1 })}
          disabled={player.bid >= maxBid}
          aria-label={`Raise ${player.name}'s bid`}
          data-testid={`fix-bid-increase-${index}`}
          className={STEP_BUTTON}
        >
          +
        </button>
        <div className="ml-auto flex min-w-0 gap-2">
          {results.map(({ label, met, selected }) => (
            <button
              key={label}
              type="button"
              onClick={() => onChange({ met })}
              aria-pressed={player.met === met}
              data-testid={`fix-${label.toLowerCase()}-${index}`}
              className={`min-h-[44px] rounded-xl border-2 px-3 text-base font-bold ${
                player.met === met ? selected : "border-gray-400 bg-white text-gray-800"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </li>
  );
}
