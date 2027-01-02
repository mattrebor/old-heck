import { useState } from "react";
import type { ReactNode } from "react";
import { useFanfare } from "../../hooks/useFanfare";
import { useFullscreen } from "../../hooks/useFullscreen";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { usePointerActivity } from "../../hooks/usePointerActivity";
import { useStoredFlag } from "../../hooks/useStoredFlag";
import TvControlButton from "./TvControlButton";
import TvSoundButton from "./TvSoundButton";
import { TvShellContext } from "./tvShellContext";

const SHOW_SCORES_KEY = "tv-show-scores";

/**
 * Wraps every TV scene with the on-screen controls, and works out whether to
 * use the TV layout or the compact one for tablets. The controls and the cursor
 * hide when nobody uses them. State lives here, above the scenes, so a scene
 * change doesn't bring the controls back.
 */
export default function TvShell({
  isOffline,
  canToggleScores,
  isGameActive,
  canReplay,
  onChangeGame,
  children,
}: {
  /** What is shown may be out of date */
  isOffline: boolean;
  canToggleScores: boolean;
  /** The game is still being played, so the winner fanfare is yet to come */
  isGameActive: boolean;
  /** The podium is there to be revealed again */
  canReplay: boolean;
  /** Only when phones choose the game */
  onChangeGame?: () => void;
  children: ReactNode;
}) {
  const { isFullscreen, toggleFullscreen } = useFullscreen();
  const isPointerActive = usePointerActivity();
  const isTouch = useMediaQuery("(pointer: coarse)");
  const isPortrait = useMediaQuery("(orientation: portrait)");
  const isHomeScreenApp = useMediaQuery("(display-mode: standalone)");
  const [showScores, toggleScores] = useStoredFlag(SHOW_SCORES_KEY);

  const { isSoundOn, toggleSound, isBlocked, playFanfare, stopFanfare } =
    useFanfare();
  const [replayCount, setReplayCount] = useState(0);

  const isCompact = isTouch || isPortrait;
  const hasExitButton = isCompact && isFullscreen;
  const canFullscreen =
    document.fullscreenEnabled && !isHomeScreenApp && !hasExitButton;
  const buttonProps = { isVisible: isPointerActive, isCompact };

  const controls = (
    <div className="flex-none self-center flex items-center gap-[10px]">
      {isOffline && (
        <span
          role="status"
          data-testid="tv-offline"
          className="rounded-full bg-tv-gold px-[0.6em] py-[0.15em] text-[0.7em] text-tv-deep"
        >
          Offline
        </span>
      )}
      {isCompact && canToggleScores && (
        <TvControlButton
          {...buttonProps}
          onClick={toggleScores}
          testId="tv-scores-button"
        >
          {showScores ? "Hide scores" : "Show scores"}
        </TvControlButton>
      )}
      {canReplay && (
        <TvControlButton
          {...buttonProps}
          onClick={() => setReplayCount((count) => count + 1)}
          testId="tv-replay-button"
        >
          Replay
        </TvControlButton>
      )}
      {onChangeGame && (
        <TvControlButton
          {...buttonProps}
          onClick={onChangeGame}
          testId="tv-change-game-button"
        >
          Change game
        </TvControlButton>
      )}
      <TvSoundButton
        {...buttonProps}
        isSoundOn={isSoundOn}
        needsPress={isGameActive && isSoundOn && isBlocked}
        onToggle={toggleSound}
      />
      {canFullscreen && (
        <TvControlButton
          {...buttonProps}
          onClick={toggleFullscreen}
          testId="tv-fullscreen-button"
        >
          {isFullscreen ? "Exit full screen" : "Full screen"}
          {!isCompact && " (F)"}
        </TvControlButton>
      )}
    </div>
  );

  return (
    <TvShellContext.Provider
      value={{
        controls,
        isCompact,
        isPortrait,
        hasExitButton,
        showScores: showScores || !isCompact,
        playFanfare,
        stopFanfare,
        replayCount,
      }}
    >
      <div
        className={`${isCompact ? "tv-bright" : ""} ${
          isPointerActive ? "" : "cursor-none"
        }`}
      >{children}</div>
    </TvShellContext.Provider>
  );
}
