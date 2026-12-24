import { useContext } from "react";
import type { GameSetup, Round } from "../../types";
import type { GameSubscriptionState } from "../../hooks/useGameSubscription";
import { calculateStandings } from "../../utils/ranking";
import {
  TV_MAX_PLAYERS_WITH_SIDEBAR,
  getDisplayNames,
} from "../../utils/tvLayout";
import { getTvScene } from "../../utils/tvScene";
import TvBiddingScene from "./TvBiddingScene";
import TvBlindScene from "./TvBlindScene";
import TvFinalScene from "./TvFinalScene";
import TvMessage from "./TvMessage";
import TvMiniLeaderboard from "./TvMiniLeaderboard";
import TvPlayingScene from "./TvPlayingScene";
import TvStandingsScene from "./TvStandingsScene";
import { TvShellContext } from "./tvShellContext";

const ROUND_SCENES = {
  blind: TvBlindScene,
  bidding: TvBiddingScene,
  playing: TvPlayingScene,
};

/**
 * Picks the scene for a loaded game. Scenes change only when the game does.
 */
export default function TvStage({
  setup,
  completedRounds,
  currentRound,
  currentPhase,
  biddingPhase,
  gameStatus,
}: Pick<
  GameSubscriptionState,
  "currentPhase" | "biddingPhase" | "gameStatus"
> & {
  setup: GameSetup;
  completedRounds: Round[];
  currentRound: Round | null;
}) {
  const { isCompact, showScores } = useContext(TvShellContext);
  const names = getDisplayNames(setup.players);
  const standings = calculateStandings(completedRounds, setup.players.length);

  const scene = getTvScene({
    gameStatus,
    currentPhase,
    biddingPhase,
    currentRound,
    completedRoundCount: completedRounds.length,
  });

  if (scene === "waiting") {
    return <TvMessage message="Waiting for the game to start" />;
  }

  if (scene === "final") {
    return completedRounds.length > 0 ? (
      <TvFinalScene standings={standings} names={names} />
    ) : (
      <TvMessage message="Game over" />
    );
  }

  if (scene === "standings" || !currentRound) {
    return (
      <TvStandingsScene
        key={completedRounds.length}
        standings={standings}
        roundNumber={completedRounds.length}
        names={names}
      />
    );
  }

  const RoundScene = ROUND_SCENES[scene];
  const showSidebar =
    showScores &&
    completedRounds.length > 0 &&
    (isCompact || setup.players.length <= TV_MAX_PLAYERS_WITH_SIDEBAR);

  return (
    <RoundScene
      key={currentRound.roundNumber}
      round={currentRound}
      maxRounds={setup.maxRounds}
      names={names}
      sidebar={
        showSidebar && <TvMiniLeaderboard standings={standings} names={names} />
      }
    />
  );
}
