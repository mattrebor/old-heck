/** When standings rows have reached their new places and a new leader is shown */
export const TV_LEADER_REVEAL_MS = 2600;

export const TV_PLAYERS_PER_PAGE = 24;
export const TV_MAX_PLAYERS_WITH_SIDEBAR = 16;
export const TV_MIN_PLAYERS_FOR_BOTTOM_THREE = 8;

function countOf(names: string[], name: string): number {
  return names.filter((other) => other === name).length;
}

/**
 * Shorten player names for large type while keeping every name distinct
 *
 * Uses the first name, then first name plus initial, then the full name.
 *
 * @example
 * getDisplayNames(["Mike Reyes", "Mike Tran", "Ann Lee"])
 * // returns ["Mike R", "Mike T", "Ann"]
 */
export function getDisplayNames(names: string[]): string[] {
  const parts = names.map((name) => name.trim().split(/\s+/));
  const firstNames = parts.map((p) => p[0]);
  const withInitial = parts.map((p) =>
    p.length > 1 ? `${p[0]} ${p[p.length - 1][0]}` : p[0]
  );

  return names.map((name, i) => {
    if (countOf(firstNames, firstNames[i]) === 1) return firstNames[i];
    if (countOf(withInitial, withInitial[i]) === 1) return withInitial[i];
    return name.trim();
  });
}

/**
 * Split items into evenly filled pages
 *
 * @example
 * paginate(thirtyPlayers, 24) // returns two pages of 15
 */
export function paginate<T>(items: T[], maxPerPage: number): T[][] {
  const pageCount = Math.max(1, Math.ceil(items.length / maxPerPage));
  const perPage = Math.ceil(items.length / pageCount);
  return Array.from({ length: pageCount }, (_, page) =>
    items.slice(page * perPage, (page + 1) * perPage)
  );
}

/**
 * Number of columns in the grid of bid tiles
 */
export function getTileColumns(tileCount: number): number {
  if (tileCount <= 2) return Math.max(1, tileCount);
  if (tileCount <= 4) return 2;
  if (tileCount <= 6) return 3;
  if (tileCount <= 16) return 4;
  if (tileCount <= 20) return 5;
  return 6;
}

/**
 * Number of columns in the standings list
 */
export function getStandingsColumns(rowCount: number): number {
  if (rowCount <= 5) return 1;
  return rowCount <= 16 ? 2 : 3;
}

/**
 * Format a number with a true minus sign, which reads better at large sizes
 */
export function formatScore(value: number): string {
  return value < 0 ? `−${Math.abs(value)}` : `${value}`;
}

/**
 * Format a point change with an explicit sign
 */
export function formatDelta(value: number): string {
  return value > 0 ? `+${value}` : formatScore(value);
}
