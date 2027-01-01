import type { Standing } from "./ranking";

const GROUP_SIZE = 3;
const MIN_PLAYERS_FOR_BOTTOM = 8;

export type LeaderboardRow = {
  rank: number;
  total: number;
  /** More than one when a tie is too big to list */
  playerIndexes: number[];
};

/**
 * Find the top 3 and bottom 3. Players with the same score are always treated
 * the same, so a tie for the last place in a group lets everyone in it in.
 *
 * @param standings - Whole leaderboard, best score first
 * @returns Both groups, best score first. Nobody is in both. The bottom is
 * empty in small games, and when everyone is already in the top.
 */
export function getTopAndBottom(standings: Standing[]): {
  top: Standing[];
  bottom: Standing[];
} {
  const lowestTop = standings[GROUP_SIZE - 1]?.total ?? -Infinity;
  const highestBottom =
    standings.length >= MIN_PLAYERS_FOR_BOTTOM
      ? standings[standings.length - GROUP_SIZE].total
      : -Infinity;

  return {
    top: standings.filter((s) => s.total >= lowestTop),
    bottom: standings.filter(
      (s) => s.total <= highestBottom && s.total < lowestTop
    ),
  };
}

/**
 * List a few players, putting ties in one row each if there are too many
 *
 * @param standings - Players to list, best score first
 * @param maxRows - Most rows to use for listing everyone
 */
export function getLeaderboardRows(
  standings: Standing[],
  maxRows: number
): LeaderboardRow[] {
  const rows: LeaderboardRow[] = [];
  for (const { playerIndex, rank, total } of standings) {
    const last = rows.at(-1);
    if (standings.length > maxRows && last?.rank === rank) {
      last.playerIndexes.push(playerIndex);
    } else {
      rows.push({ rank, total, playerIndexes: [playerIndex] });
    }
  }
  return rows;
}
