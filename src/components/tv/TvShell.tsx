import type { ReactNode } from "react";
import { useFullscreen } from "../../hooks/useFullscreen";
import { usePointerActivity } from "../../hooks/usePointerActivity";
import { TvControlsContext } from "./tvControlsContext";

/**
 * Wraps every TV scene with the fullscreen control. The button and the cursor
 * hide when the mouse is idle. State lives here, above the scenes, so a scene
 * change doesn't bring the button back.
 */
export default function TvShell({ children }: { children: ReactNode }) {
  const { isFullscreen, toggleFullscreen } = useFullscreen();
  const isPointerActive = usePointerActivity();

  // Hidden rather than removed, so the top bar never shifts
  const controls = (
    <button
      onClick={toggleFullscreen}
      data-testid="tv-fullscreen-button"
      className={`flex-none self-center rounded-[1vh] bg-tv-tile px-[1.6vh] py-[0.8vh] text-[2.6vh] leading-tight text-tv-ink hover:bg-tv-ink hover:text-tv-deep focus-visible:outline focus-visible:outline-4 focus-visible:outline-tv-gold ${
        isPointerActive ? "" : "invisible"
      }`}
    >
      {isFullscreen ? "Exit full screen (F)" : "Full screen (F)"}
    </button>
  );

  return (
    <TvControlsContext.Provider value={controls}>
      <div className={isPointerActive ? "" : "cursor-none"}>{children}</div>
    </TvControlsContext.Provider>
  );
}
