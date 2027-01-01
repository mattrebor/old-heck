import { useState } from "react";
import type { Standing } from "../../utils/ranking";
import { FANFARE_REVEAL_MS } from "../../utils/fanfare";
import { getLeaderboardRows } from "../../utils/topAndBottom";
import { formatScore } from "../../utils/tvLayout";
import FitText from "./FitText";
import TvConfetti from "./TvConfetti";
import TvWinnerNames from "./TvWinnerNames";

const MAX_RUNNER_UP_CARDS = 4;
const MAX_NAMES_PER_CARD = 3;

// Third place appears first and the winner last
const QUIET_REVEAL_MS: Record<number, number> = { 3: 200, 2: 1200, 1: 2400 };

export default function TvPodium({
  standings,
  names,
  hasMusic,
}: {
  standings: Standing[];
  names: string[];
  /** Reveal each place in time with the fanfare */
  hasMusic: boolean;
}) {
  // Kept when the music ends, so that the confetti doesn't jump
  const [revealMs] = useState(hasMusic ? FANFARE_REVEAL_MS : QUIET_REVEAL_MS);
  const winners = standings.filter((s) => s.rank === 1);
  const runnersUp = getLeaderboardRows(
    standings.filter((s) => s.rank === 2 || s.rank === 3),
    MAX_RUNNER_UP_CARDS
  );

  return (
    <div className="flex-1 min-w-0 flex flex-col gap-[2.2vmin]">
      <TvConfetti delayMs={revealMs[1]} />
      <div
        data-testid="tv-winner"
        className="flex-1 min-h-0 flex flex-col justify-center items-center rounded-[2.4vmin] bg-tv-gold text-tv-on-gold px-[3vw] text-center animate-tv-rise motion-reduce:animate-none"
        style={{ animationDelay: `${revealMs[1]}ms` }}
      >
        <span className="text-[6vmin] leading-tight">
          {winners.length > 1 ? "Winners" : "Winner"}
        </span>
        <TvWinnerNames names={winners.map((s) => names[s.playerIndex])} />
        <span className="text-[9vmin] leading-tight">
          {formatScore(winners[0].total)} points
        </span>
      </div>
      {runnersUp.length > 0 && (
        <div className="flex portrait:grid portrait:grid-cols-2 gap-[1.6vw]">
          {runnersUp.map(({ playerIndexes, rank, total }) => (
            <div
              key={playerIndexes[0]}
              className="flex-1 min-w-0 flex items-center gap-[1.2vw] rounded-[1.8vmin] bg-tv-tile px-[1.6vw] py-[2vmin] text-[7vmin] leading-[1.18] animate-tv-rise motion-reduce:animate-none"
              style={{ animationDelay: `${revealMs[rank]}ms` }}
            >
              <span className="flex-none text-tv-gold">{rank}</span>
              <FitText
                text={
                  playerIndexes.length > MAX_NAMES_PER_CARD
                    ? `${playerIndexes.length} tied`
                    : playerIndexes.map((i) => names[i]).join(", ")
                }
                className="flex-1"
                minScale={playerIndexes.length > 1 ? 0.3 : undefined}
              />
              <span className="flex-none">{formatScore(total)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
