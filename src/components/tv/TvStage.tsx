import { useContext, useState } from "react";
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
import TvTrump from "./TvTrump";
import TvTrumpMoment from "./TvTrumpMoment";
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
  const { isCompact, isPortrait, showScores, replayCount } = useContext(TvShellContext);
  // A game that was over when the page opened only gets the fanfare from Replay
  const [wasOverAtOpen] = useState(gameStatus === "completed");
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
      <TvFinalScene
        key={replayCount}
        standings={standings}
        names={names}
        shouldPlay={!wasOverAtOpen || replayCount > 0}
      />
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
  const hasRoomForSidebar =
    isCompact || setup.players.length <= TV_MAX_PLAYERS_WITH_SIDEBAR;
  const leaderboard = showScores &&
    completedRounds.length > 0 &&
    hasRoomForSidebar && <TvMiniLeaderboard standings={standings} names={names} />;
  // A small screen has a side column only while it shows the scores
  const hasSideColumn =
    !isPortrait && hasRoomForSidebar && (!isCompact || Boolean(leaderboard));
  const trumpProps = { round: currentRound, isPlaying: scene === "playing" };

  return (
    <>
      <RoundScene
        key={currentRound.roundNumber}
        round={currentRound}
        maxRounds={setup.maxRounds}
        names={names}
        trumpStrip={!hasSideColumn && <TvTrump {...trumpProps} variant="strip" />}
        sidebar={
          hasSideColumn ? (
            <div
              className={`flex-none flex flex-col gap-[1.6vmin] ${
                isCompact ? "w-[31vw]" : "w-[25vw]"
              }`}
            >
              <TvTrump {...trumpProps} variant={leaderboard ? "card" : "tall"} />
              {leaderboard}
            </div>
          ) : (
            leaderboard
          )
        }
      />
      <TvTrumpMoment key={`trump-${currentRound.roundNumber}`} round={currentRound} />
    </>
  );
}
