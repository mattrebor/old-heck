import { createContext } from "react";
import type { ReactNode } from "react";

export type TvShellState = {
  /** Controls that TvLayout places in the top bar of whichever scene is showing */
  controls: ReactNode;
  /** Small screen, such as an iPad: show fewer things, much bigger */
  isCompact: boolean;
  isPortrait: boolean;
  /** Safari on an iPad draws its own exit button over the top left corner */
  hasExitButton: boolean;
  /** Whether rounds show the small leaderboard */
  showScores: boolean;
  /** Resolves to whether the winner fanfare is now playing out loud */
  playFanfare: () => Promise<boolean>;
  stopFanfare: () => void;
  /** How often Replay was pressed on the game over screen */
  replayCount: number;
};

export const TvShellContext = createContext<TvShellState>({
  controls: null,
  isCompact: false,
  isPortrait: false,
  hasExitButton: false,
  showScores: true,
  playFanfare: () => Promise.resolve(false),
  stopFanfare: () => {},
  replayCount: 0,
});
