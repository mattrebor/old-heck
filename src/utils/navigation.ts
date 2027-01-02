import type { GameSetup } from "../types";

/** What the setup page receives when a game is played again */
export type RematchState = {
  setup: GameSetup;
  /** The finished game, so that a TV showing it can follow to the new one */
  previousGameId?: string;
};

export function navigateToNewGameWithSetup(
  navigate: (path: string, options?: { state?: unknown }) => void,
  setup: GameSetup,
  previousGameId?: string
) {
  const state: RematchState = { setup, previousGameId };
  navigate("/", { state });
}
