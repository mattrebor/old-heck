import type { Timestamp } from "firebase/firestore";

export type Suit = "♠" | "♥" | "♦" | "♣";

/** "none" is a round played without trump */
export type Trump = Suit | "none";

export type PlayerScore = {
  name: string;
  bid: number;
  met: boolean | null; // null = not yet recorded, true/false = result
  score: number;
  blindBid: boolean;
};

// Helper function to check if a player's result has been recorded
export function hasResultRecorded(player: PlayerScore): boolean {
  // met must be explicitly true or false (not null)
  // null = not recorded, true/false = recorded
  return player.met !== null;
}

export type Round = {
  roundNumber: number;
  scores: PlayerScore[];
  firstBidderIndex: number;
  /** Missing until it is picked, and in rounds from before trump was recorded */
  trump?: Trump;
  /** Whether anyone has played a trump yet this round */
  isTrumpPlayed?: boolean;
};

export type Scoring = {
  /** "squared" is 10 + bid × bid, "plain" is 10 + bid */
  made: "squared" | "plain";
  /** Lose what a made bid is worth, lose it without the 10, or score nothing */
  missed: "same" | "without-ten" | "zero";
};

export type GameSetup = {
  players: string[];
  decks: number;
  maxRounds: number;
  firstPlayerIndex: number;
  /** Missing in older games, which use DEFAULT_SCORING */
  scoring?: Scoring;
};

export type ShareToken = {
  token: string; // 32-char cryptographically random string
  createdAt: number; // Unix timestamp
  usedAt: number | null; // null = unused, timestamp = used
  usedBy: string | null; // session ID of user who claimed it
};

export type Game = {
  id?: string;
  createdAt: Timestamp;
  updatedAt?: Timestamp;
  status: "in_progress" | "completed";
  createdBy?: {
    uid: string;
    displayName: string | null;
    /** Only in older games, until their owner opens My Games */
    email?: string | null;
  };
  setup: GameSetup;
  rounds: Round[];
  inProgressRound?: Round;
  currentPhase?: "bidding" | "results" | "score-review" | "completed";
  biddingPhase?: "blind-declaration-and-entry" | "regular-bid-entry";
  shareToken?: ShareToken;
};
