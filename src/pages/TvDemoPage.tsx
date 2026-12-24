import { useState } from "react";
import { buildTvGame } from "../../e2e/fixtures/tvGame";
import type { TvState } from "../../e2e/fixtures/tvGame";
import TvShell from "../components/tv/TvShell";
import TvStage from "../components/tv/TvStage";
import { usePointerActivity } from "../hooks/usePointerActivity";

const NAMES = [
  "Alexandria", "Bob", "Charlie", "Danielle", "Ed", "Fernanda", "George", "Hannah",
  "Isabella", "Jo", "Katherine", "Liam", "Maximilian", "Nora", "Oliver", "Priya",
  "Quentin", "Rosa", "Sebastian", "Tess", "Uma", "Victoria", "Will", "Ximena",
  "Yusuf", "Zoe", "Annabelle", "Ben", "Christopher", "Dot",
];
const SCENES: { state: TvState; label: string }[] = [
  { state: "blind", label: "Blind bids" },
  { state: "bidding", label: "Bidding" },
  { state: "overbid", label: "Overbid" },
  { state: "last-bid", label: "Last bid" },
  { state: "forbidden-total", label: "Bad total" },
  { state: "playing", label: "Playing" },
  { state: "standings", label: "Standings" },
  { state: "new-leader", label: "New leader" },
  { state: "final", label: "Game over" },
];

/**
 * Temporary: the TV view with made-up games, to try any number of players
 * without playing one. Tap the screen to bring up the controls.
 */
export default function TvDemoPage() {
  const [playerCount, setPlayerCount] = useState(13);
  const [sceneIndex, setSceneIndex] = useState(1);
  const isPointerActive = usePointerActivity();
  const { state, label } = SCENES[sceneIndex];
  const game = buildTvGame(state, NAMES.slice(0, playerCount));

  function handleSceneChange(step: number) {
    setSceneIndex((sceneIndex + step + SCENES.length) % SCENES.length);
  }

  const buttonClass = "min-h-[48px] min-w-[48px] rounded-lg bg-white/20 px-3";
  return (
    <>
      <TvShell canToggleScores={Boolean(game.inProgressRound)}>
        <TvStage
          key={`${playerCount}-${state}`}
          setup={game.setup}
          completedRounds={game.rounds}
          currentRound={game.inProgressRound ?? null}
          currentPhase={game.currentPhase ?? null}
          biddingPhase={game.biddingPhase ?? null}
          gameStatus={game.status}
        />
      </TvShell>
      <div
        className={`fixed bottom-3 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-xl bg-black/90 p-3 text-lg font-bold text-white ${
          isPointerActive ? "" : "invisible"
        }`}
      >
        <button
          className={buttonClass}
          aria-label="Fewer players"
          onClick={() => setPlayerCount(Math.max(2, playerCount - 1))}
        >
          −
        </button>
        <span data-testid="demo-players">{playerCount} players</span>
        <button
          className={buttonClass}
          aria-label="More players"
          onClick={() => setPlayerCount(Math.min(NAMES.length, playerCount + 1))}
        >
          +
        </button>
        <button
          className={buttonClass}
          aria-label="Previous screen"
          onClick={() => handleSceneChange(-1)}
        >
          ◀
        </button>
        <span className="w-28 text-center">{label}</span>
        <button
          className={buttonClass}
          aria-label="Next screen"
          onClick={() => handleSceneChange(1)}
        >
          ▶
        </button>
      </div>
    </>
  );
}
