import type { Game } from "../types";
import { isPlaceholderName } from "./frequentPlayers";
import { calculateStandings } from "./ranking";

/** Keeps someone who won their only game from being first with 100% */
const MIN_GAMES_TO_RANK = 3;

export type PlayerRecord = {
  name: string;
  games: number;
  wins: number;
  /** Share of games won, from 0 to 1 */
  winRate: number;
};

export type RankedRecord = PlayerRecord & { rank: number };

export type HostLeaderboard = {
  gameCount: number;
  /** Games needed to be ranked */
  minGames: number;
  ranked: RankedRecord[];
  /** People with too few games, most games first */
  unranked: PlayerRecord[];
};

function getNameKey(name: string): string {
  return name.trim().replace(/\s+/g, " ").toLowerCase();
}

function getYear(game: Game): number {
  return game.createdAt.toDate().getFullYear();
}

function compareRecords(a: PlayerRecord, b: PlayerRecord): number {
  return b.winRate - a.winRate || b.wins - a.wins;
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

      const record = records.get(key) ?? { name, games: 0, wins: 0, winRate: 0 };
      record.games++;
      if (rank === 1) record.wins++;
      record.winRate = record.wins / record.games;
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
 * Rank players by the share of their games they won. Everyone tied for first
 * in a game won it. Names are matched without looking at capitals or spaces.
 *
 * @param games - Games with results, newest first
 * @param year - Only count games started in this year
 */
export function buildHostLeaderboard(games: Game[], year?: number): HostLeaderboard {
  const counted = year === undefined ? games : games.filter((game) => getYear(game) === year);
  const records = countResults(counted);
  // Early in a year nobody has enough games yet, so ask for what is possible
  const minGames = Math.min(MIN_GAMES_TO_RANK, Math.max(0, ...records.map((r) => r.games)));

  const ranked: RankedRecord[] = [];
  for (const record of records.filter((r) => r.games >= minGames).sort(compareRecords)) {
    const last = ranked.at(-1);
    const isTied = last !== undefined && compareRecords(last, record) === 0;
    ranked.push({ ...record, rank: isTied ? last.rank : (last?.rank ?? 0) + 1 });
  }

  return {
    gameCount: counted.length,
    minGames,
    ranked,
    unranked: records
      .filter((r) => r.games < minGames)
      .sort((a, b) => b.games - a.games || b.wins - a.wins),
  };
}
