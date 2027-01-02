import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useFinishedGames } from "../hooks/useFinishedGames";
import Header from "../components/Header";
import LeaderboardList from "../components/leaderboard/LeaderboardList";
import YearPicker from "../components/leaderboard/YearPicker";
import { buildHostLeaderboard, getYears } from "../utils/hostLeaderboard";

export default function LeaderboardPage() {
  const { user, loading } = useAuth();
  const { games, hasFailed } = useFinishedGames(user?.uid);
  const [year, setYear] = useState<number | undefined>(undefined);

  if (!loading && !user) return <Navigate to="/" replace />;

  function renderContent() {
    if (hasFailed) {
      return (
        <p role="alert" className="py-12 text-center font-semibold text-red-700">
          Could not load your games. Check your connection and reload the page.
        </p>
      );
    }
    if (!games) {
      return <p className="py-12 text-center text-xl font-semibold">Loading leaderboard...</p>;
    }
    if (games.length === 0) {
      return (
        <p className="bg-white rounded-xl shadow-card p-8 text-center text-gray-600">
          No finished games yet. Players show up here after your first one.
        </p>
      );
    }
    return (
      <>
        <YearPicker years={getYears(games)} selected={year} onSelect={setYear} />
        <LeaderboardList leaderboard={buildHostLeaderboard(games, year)} />
      </>
    );
  }

  return (
    <div className="max-w-xl mx-auto p-6">
      <Header />
      <div className="bg-gradient-to-br from-felt-300 to-felt-200 rounded-2xl p-6 mb-6 border-4 border-felt-500 shadow-card-hover">
        <h2 className="text-2xl sm:text-3xl font-bold text-felt-600 mb-2 flex items-center gap-2 sm:gap-3">
          <span className="text-3xl sm:text-4xl">🏆</span>
          Leaderboard
        </h2>
        <p className="text-gray-700">Everyone in the games you've hosted</p>
      </div>
      {renderContent()}
    </div>
  );
}
