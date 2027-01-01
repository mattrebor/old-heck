import { useParams } from "react-router-dom";
import { useGameSubscription } from "../hooks/useGameSubscription";
import { useGameConnection } from "../hooks/useGameConnection";
import { useWakeLock } from "../hooks/useWakeLock";
import TvMessage from "../components/tv/TvMessage";
import TvShell from "../components/tv/TvShell";
import TvStage from "../components/tv/TvStage";

export default function GameTvPage() {
  const { gameId } = useParams<{ gameId: string }>();
  const { setup, loading, error, ...game } = useGameSubscription(gameId);
  const { isOffline } = useGameConnection(gameId);
  useWakeLock();

  function renderContent() {
    if (loading) return <TvMessage message="Loading game..." />;
    if (error || !setup) {
      return <TvMessage message={error || "Game not found"} />;
    }
    return <TvStage setup={setup} {...game} />;
  }

  const isGameActive = setup !== null && game.gameStatus !== "completed";
  const isInRound = game.currentRound !== null && isGameActive;

  return (
    <>
      {/* Only here, so the rest of the app doesn't open without browser bars,
          where the Google sign-in popup may not work */}
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-title" content="Old Heck" />
      <TvShell
        isOffline={isOffline}
        isGameActive={isGameActive}
        canReplay={
          game.gameStatus === "completed" && game.completedRounds.length > 0
        }
        canToggleScores={isInRound && game.completedRounds.length > 0}
      >
        {renderContent()}
      </TvShell>
    </>
  );
}
