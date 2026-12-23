import { useParams } from "react-router-dom";
import { useGameSubscription } from "../hooks/useGameSubscription";
import { useWakeLock } from "../hooks/useWakeLock";
import TvControls from "../components/tv/TvControls";
import TvMessage from "../components/tv/TvMessage";
import TvStage from "../components/tv/TvStage";

export default function GameTvPage() {
  const { gameId } = useParams<{ gameId: string }>();
  const { setup, loading, error, ...game } = useGameSubscription(gameId);
  useWakeLock();

  if (loading) return <TvMessage message="Loading game..." />;
  if (error || !setup) return <TvMessage message={error || "Game not found"} />;

  return (
    <>
      <TvStage setup={setup} {...game} />
      <TvControls />
    </>
  );
}
