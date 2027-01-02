import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import Header from "../components/Header";
import EmailPasswordSignIn from "../components/EmailPasswordSignIn";
import ScoringPicker from "../components/setup/ScoringPicker";
import SeatingEditor from "../components/setup/SeatingEditor";
import { useFrequentPlayers } from "../hooks/useFrequentPlayers";
import { calculateMaxRounds } from "../utils/rounds";
import { createGame } from "../firebase";
import { moveLastTvToGame } from "../tvPairing";
import { DEFAULT_SCORING } from "../scoring";
import type { GameSetup, Scoring } from "../types";
import type { RematchState } from "../utils/navigation";
import type { Seating } from "../utils/seating";

export default function GameSetupPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, signInWithGoogle, loading } = useAuth();

  // Check if we received prefill data from location state
  const rematch = location.state as RematchState | null;
  const prefillSetup = rematch?.setup;

  const [decks, setDecks] = useState<number | "">(prefillSetup?.decks ?? 1);
  const [seating, setSeating] = useState<Seating>({
    players: prefillSetup?.players ?? [],
    firstPlayerIndex: prefillSetup?.firstPlayerIndex ?? 0,
  });
  const [scoring, setScoring] = useState<Scoring>(prefillSetup?.scoring ?? DEFAULT_SCORING);
  const [error, setError] = useState("");
  const regulars = useFrequentPlayers(user?.uid);

  async function startGame() {
    // User is guaranteed to be authenticated at this point
    if (!user) return;

    const deckCount = typeof decks === "number" ? decks : 1;

    const setup: GameSetup = {
      decks: deckCount,
      maxRounds: calculateMaxRounds(deckCount, seating.players.length),
      ...seating,
      scoring,
    };

    setError("");
    try {
      const gameId = await createGame(setup, {
        uid: user.uid,
        displayName: user.displayName,
      });
      if (rematch?.previousGameId) {
        // The game can start without it, so don't wait or stop if it fails
        moveLastTvToGame(rematch.previousGameId, gameId).catch((error) =>
          console.error("Could not show the new game on the TV:", error)
        );
      }
      navigate(`/game/${gameId}`);
    } catch (error) {
      console.error("Error creating game:", error);
      setError("Failed to create game. Please try again.");
    }
  }

  // Show loading state
  if (loading) {
    return (
      <div className="max-w-xl mx-auto p-6">
        <Header />
        <div className="text-center py-12">
          <div className="text-xl font-semibold">Loading...</div>
        </div>
      </div>
    );
  }

  // Show sign-in prompt for unauthenticated users
  if (!user) {
    return (
      <div className="max-w-xl mx-auto p-6">
        <Header />
        <div className="bg-gradient-to-br from-felt-200 to-felt-300 rounded-2xl p-8 shadow-card-hover mb-8 border-4 border-felt-500">
          <h2 className="text-2xl sm:text-3xl font-bold text-felt-600 mb-6 sm:mb-8 flex items-center gap-2 sm:gap-3">
            <span className="text-3xl sm:text-5xl">🃏</span>
            Set Up Your Game
          </h2>
          <div className="py-6">
            <div className="text-xl font-semibold mb-8 text-center text-gray-700">
              🔐 Sign in to create a new game
            </div>

            {/* Email/Password Sign In */}
            <div className="flex justify-center mb-6">
              <EmailPasswordSignIn />
            </div>

            {/* Divider */}
            <div className="flex items-center gap-3 my-6">
              <div className="flex-1 border-t-2 border-gray-300"></div>
              <span className="text-sm text-gray-500 font-medium">OR</span>
              <div className="flex-1 border-t-2 border-gray-300"></div>
            </div>

            {/* Google Sign In */}
            <div className="text-center">
              <button
                onClick={signInWithGoogle}
                data-testid="setup-signin-button"
                className="bg-white border-2 border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-semibold shadow-md hover:shadow-lg hover:scale-[1.02] transition-all inline-flex items-center gap-3"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Sign in with Google
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto p-6">
      <Header />

      <div className="bg-gradient-to-br from-felt-200 to-felt-300 rounded-2xl p-4 sm:p-8 shadow-card-hover mb-8 border-4 border-felt-500">
        <h2 className="text-2xl sm:text-3xl font-bold text-felt-600 mb-6 sm:mb-8 flex items-center gap-2 sm:gap-3">
          <span className="text-3xl sm:text-5xl">🃏</span>
          Set Up Your Game
        </h2>

        <div className="mb-8">
          <span className="text-base font-bold text-gray-800 mb-3 block">
            Number of decks
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setDecks(Math.max(1, (typeof decks === "number" ? decks : 1) - 1))}
              data-testid="setup-decks-decrease-button"
              className="bg-felt-500 hover:bg-felt-600 text-white font-bold text-2xl w-14 h-14 rounded-xl transition-all shadow-card hover:shadow-card-hover"
            >
              −
            </button>
            <input
              type="number"
              min={1}
              value={decks}
              onChange={(e) =>
                setDecks(e.target.value === "" ? "" : Number(e.target.value))
              }
              data-testid="setup-decks-input"
              className="border-3 border-felt-400 rounded-xl px-5 py-4 w-20 text-center text-xl font-bold focus:border-gold-500 focus:outline-none focus:ring-4 focus:ring-gold-500/30 transition-all bg-white"
            />
            <button
              onClick={() => setDecks((typeof decks === "number" ? decks : 1) + 1)}
              data-testid="setup-decks-increase-button"
              className="bg-felt-500 hover:bg-felt-600 text-white font-bold text-2xl w-14 h-14 rounded-xl transition-all shadow-card hover:shadow-card-hover"
            >
              +
            </button>
          </div>
        </div>

        <div className="mb-8">
          <SeatingEditor seating={seating} regulars={regulars} onChange={setSeating} />
        </div>

        <div className="mb-8">
          <ScoringPicker scoring={scoring} onChange={setScoring} />
        </div>

        {error && (
          <p role="alert" className="mb-4 text-base font-semibold text-red-700">
            {error}
          </p>
        )}
        <button
          onClick={startGame}
          disabled={seating.players.length < 2 || typeof decks !== "number" || decks < 1}
          data-testid="setup-start-button"
          className="bg-gradient-to-r from-felt-500 to-felt-400 text-white px-8 py-5 rounded-xl text-xl font-bold shadow-card-hover hover:shadow-2xl hover:scale-105 disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed disabled:hover:scale-100 transition-all w-full"
        >
          🎮 Start Game
        </button>
      </div>
    </div>
  );
}
