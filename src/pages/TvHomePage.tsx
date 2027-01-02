import { useSentGame } from "../hooks/useSentGame";
import TvCodeScene from "../components/tv/TvCodeScene";
import TvMessage from "../components/tv/TvMessage";
import TvScreen from "../components/tv/TvScreen";

/**
 * Fixed page to bookmark on a TV. Phones choose which game it shows.
 */
export default function TvHomePage() {
  const { gameId, loading, hasFailed, dismissGame } = useSentGame();

  function renderEmpty() {
    if (loading) return <TvMessage message="Connecting..." />;
    if (hasFailed) {
      return <TvMessage message="Couldn't connect. Reload this page to try again." />;
    }
    return <TvCodeScene />;
  }

  return (
    <TvScreen
      gameId={gameId}
      emptyContent={renderEmpty()}
      onChangeGame={dismissGame}
    />
  );
}
