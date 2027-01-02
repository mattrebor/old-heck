import type { RankedRecord } from "../../utils/hostLeaderboard";
import PlayerAvatar from "../PlayerAvatar";

function pluralize(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

export default function PlayerRecordRow({ record }: { record: RankedRecord }) {
  return (
    <li
      data-testid="leaderboard-row"
      className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 ${
        record.rank === 1 ? "bg-amber-100 border-gold-500" : "bg-white border-gray-200"
      }`}
    >
      <span className="w-7 flex-shrink-0 text-center text-lg font-bold text-gray-700">
        {record.rank}
      </span>
      <PlayerAvatar name={record.name} />
      <div className="min-w-0 flex-1">
        <div className="font-bold text-gray-800 break-words">{record.name}</div>
        <div className="text-sm text-gray-600">
          {pluralize(record.wins, "win")} in {pluralize(record.games, "game")}
        </div>
      </div>
      <span className="flex-shrink-0 text-xl font-bold text-felt-600">
        {Math.round(record.winRate * 100)}%
      </span>
    </li>
  );
}
