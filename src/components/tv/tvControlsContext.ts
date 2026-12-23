import { createContext } from "react";
import type { ReactNode } from "react";

/** Controls that TvLayout places in the top bar of whichever scene is showing */
export const TvControlsContext = createContext<ReactNode>(null);
