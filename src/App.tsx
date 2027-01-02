import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import GameSetupPage from "./pages/GameSetupPage";
import GamePlayPage from "./pages/GamePlayPage";
import GameViewPage from "./pages/GameViewPage";
import GameTvPage from "./pages/GameTvPage";
import TvHomePage from "./pages/TvHomePage";
import MyGamesPage from "./pages/MyGamesPage";
import LeaderboardPage from "./pages/LeaderboardPage";
import "./index.css";

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<GameSetupPage />} />
          <Route path="/my-games" element={<MyGamesPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/tv" element={<TvHomePage />} />
          <Route path="/game/:gameId" element={<GamePlayPage />} />
          <Route path="/game/:gameId/shared/:token" element={<GamePlayPage isSharedAccess={true} />} />
          <Route path="/game/:gameId/view" element={<GameViewPage />} />
          <Route path="/game/:gameId/tv" element={<GameTvPage />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
