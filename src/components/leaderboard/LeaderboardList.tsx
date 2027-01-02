import type { HostLeaderboard } from "../../utils/hostLeaderboard";
import PlayerRecordRow from "./PlayerRecordRow";

export default function LeaderboardList({ leaderboard }: { leaderboard: HostLeaderboard }) {
  const { gameCount, ranked } = leaderboard;
  return (
    <>
      <p className="mb-4 text-sm text-gray-600" data-testid="leaderboard-summary">
        {gameCount} {gameCount === 1 ? "game" : "games"}, ranked by the share of
        games won. A tie for first is a win for everyone tied.
      </p>
      <ol className="space-y-2" data-testid="leaderboard-ranked">
        {ranked.map((record) => (
          <PlayerRecordRow key={record.name} record={record} />
        ))}
      </ol>
    </>
  );
}
