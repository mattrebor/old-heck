import type { ReactNode } from "react";
import { useGameSubscription } from "../../hooks/useGameSubscription";
import { useGameConnection } from "../../hooks/useGameConnection";
import { useWakeLock } from "../../hooks/useWakeLock";
import TvMessage from "./TvMessage";
import TvShell from "./TvShell";
import TvStage from "./TvStage";

/**
 * Whole TV page for one game, or for none yet. Stays in place when the game
 * changes, because browsers allow sound only after a press on the page.
 */
export default function TvScreen({
  gameId,
  emptyContent,
  onChangeGame,
}: {
  gameId: string | undefined;
  /** Shown while there is no game */
  emptyContent?: ReactNode;
  onChangeGame?: () => void;
}) {
  const { setup, loading, error, ...game } = useGameSubscription(gameId);
  const { isOffline } = useGameConnection(gameId);
  useWakeLock();

  function renderContent() {
    if (!gameId && emptyContent) return emptyContent;
    if (loading) return <TvMessage message="Loading game..." />;
    if (error || !setup) {
      return <TvMessage message={error || "Game not found"} />;
    }
    return <TvStage key={gameId} setup={setup} {...game} />;
  }

  const isGameActive = setup !== null && game.gameStatus !== "completed";
  const isInRound = game.currentRound !== null && isGameActive;
  const isWaitingForGame = !gameId && Boolean(emptyContent);

  return (
    <>
      {/* Only here, so the rest of the app doesn't open without browser bars,
          where the Google sign-in popup may not work */}
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-title" content="Old Heck" />
      <TvShell
        isOffline={isOffline}
        isGameActive={isGameActive || isWaitingForGame}
        canReplay={
          game.gameStatus === "completed" && game.completedRounds.length > 0
        }
        canToggleScores={isInRound && game.completedRounds.length > 0}
        onChangeGame={gameId ? onChangeGame : undefined}
      >
        {renderContent()}
      </TvShell>
    </>
  );
}
