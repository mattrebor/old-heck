import type { HostLeaderboard } from "../../utils/hostLeaderboard";
import PlayerRecordRow from "./PlayerRecordRow";

export default function LeaderboardList({ leaderboard }: { leaderboard: HostLeaderboard }) {
  const { gameCount, minGames, ranked, unranked } = leaderboard;
  return (
    <>
      <p className="mb-4 text-sm text-gray-600" data-testid="leaderboard-summary">
        {gameCount} {gameCount === 1 ? "game" : "games"}, ranked by the share of
        games won. A tie for first is a win for everyone tied.
      </p>
      <ol className="space-y-2" data-testid="leaderboard-ranked">
        {ranked.map((record) => (
          <PlayerRecordRow key={record.name} record={record} rank={record.rank} />
        ))}
      </ol>
      {unranked.length > 0 && (
        <section className="mt-8">
          <h3 className="mb-3 font-bold text-gray-700">
            Not ranked yet: fewer than {minGames} games
          </h3>
          <ul className="space-y-2" data-testid="leaderboard-unranked">
            {unranked.map((record) => (
              <PlayerRecordRow key={record.name} record={record} />
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
