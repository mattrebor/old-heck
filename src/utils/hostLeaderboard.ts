import type { Game } from "../types";
import { isPlaceholderName } from "./frequentPlayers";
import { calculateStandings } from "./ranking";

export type PlayerRecord = {
  name: string;
  games: number;
  wins: number;
};

export type RankedRecord = PlayerRecord & { rank: number };

export type HostLeaderboard = {
  gameCount: number;
  /** Everyone with at least one win, best first */
  ranked: RankedRecord[];
};

function getNameKey(name: string): string {
  return name.trim().replace(/\s+/g, " ").toLowerCase();
}

function getYear(game: Game): number {
  return game.createdAt.toDate().getFullYear();
}

function countResults(games: Game[]): PlayerRecord[] {
  const records = new Map<string, PlayerRecord>();
  for (const { setup, rounds } of games) {
    const seen = new Set<string>();
    // Best score first, so a name used twice in a game counts once, at its best
    for (const { playerIndex, rank } of calculateStandings(rounds, setup.players.length)) {
      const name = setup.players[playerIndex].trim();
      const key = getNameKey(name);
      if (key === "" || isPlaceholderName(name) || seen.has(key)) continue;
      seen.add(key);

      const record = records.get(key) ?? { name, games: 0, wins: 0 };
      record.games++;
      if (rank === 1) record.wins++;
      records.set(key, record);
    }
  }
  return [...records.values()];
}

/**
 * Keep the games that have a result, including those ended early
 *
 * @returns Games with at least one finished round, newest first
 */
export function getGamesWithResults(games: Game[]): Game[] {
  return games
    .filter((game) => game.status === "completed" && game.createdAt && game.rounds?.length > 0)
    .sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis());
}

/**
 * List the years that have games, newest first
 */
export function getYears(games: Game[]): number[] {
  return [...new Set(games.map(getYear))].sort((a, b) => b - a);
}

/**
 * Rank players by wins. The same number of wins shares a rank, fewest
 * games first. Everyone tied for first in a game won it. People without
 * a win are left out. Names are matched without looking at capitals or spaces.
 *
 * @param games - Games with results, newest first
 * @param year - Only count games started in this year
 */
export function buildHostLeaderboard(games: Game[], year?: number): HostLeaderboard {
  const counted = year === undefined ? games : games.filter((game) => getYear(game) === year);
  const winners = countResults(counted).filter((record) => record.wins > 0);

  const ranked: RankedRecord[] = [];
  for (const record of winners.sort((a, b) => b.wins - a.wins || a.games - b.games)) {
    const last = ranked.at(-1);
    const isTied = last?.wins === record.wins;
    ranked.push({ ...record, rank: isTied ? last.rank : (last?.rank ?? 0) + 1 });
  }

  return { gameCount: counted.length, ranked };
}
