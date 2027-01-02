import { useParams } from "react-router-dom";
import TvScreen from "../components/tv/TvScreen";

export default function GameTvPage() {
  const { gameId } = useParams<{ gameId: string }>();
  return <TvScreen gameId={gameId} />;
}
