import { useFullscreen } from "../../hooks/useFullscreen";
import { usePointerActivity } from "../../hooks/usePointerActivity";

/**
 * Fullscreen button that hides, along with the cursor, when the mouse is idle
 */
export default function TvControls() {
  const { isFullscreen, toggleFullscreen } = useFullscreen();
  const isPointerActive = usePointerActivity();

  if (!isPointerActive) {
    return <div className="fixed inset-0 z-20 cursor-none" />;
  }

  return (
    <button
      onClick={toggleFullscreen}
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-20 rounded-xl bg-tv-ink px-6 py-3 text-lg font-bold text-tv-deep shadow-2xl hover:bg-white focus-visible:outline focus-visible:outline-4 focus-visible:outline-tv-gold"
    >
      {isFullscreen ? "Exit full screen (F)" : "Full screen (F)"}
    </button>
  );
}
