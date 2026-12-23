import { useCallback, useEffect, useState } from "react";

/**
 * Track and toggle fullscreen. The F key also toggles it.
 */
export function useFullscreen(): {
  isFullscreen: boolean;
  toggleFullscreen: () => Promise<void>;
} {
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch (error) {
      console.error("Could not change fullscreen:", error);
    }
  }, []);

  useEffect(() => {
    function handleChange() {
      setIsFullscreen(document.fullscreenElement !== null);
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== "f") return;
      if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
      toggleFullscreen();
    }

    document.addEventListener("fullscreenchange", handleChange);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("fullscreenchange", handleChange);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [toggleFullscreen]);

  return { isFullscreen, toggleFullscreen };
}
