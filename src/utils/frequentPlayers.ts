const PLACEHOLDER_NAME = /^player \d+$/i;

/**
 * Check for a name like "Player 2", which older games used for empty seats
 */
export function isPlaceholderName(name: string): boolean {
  return PLACEHOLDER_NAME.test(name.trim());
}

/**
 * List everyone from past games, those who played most first
 *
 * @param games - Player names of each game, newest game first
 * @returns Each name once, spelled as in the newest game
 */
export function getFrequentPlayers(games: string[][]): string[] {
  const counts = new Map<string, { name: string; count: number }>();
  for (const name of games.flat().map((player) => player.trim())) {
    if (name === "" || isPlaceholderName(name)) continue;
    const entry = counts.get(name.toLowerCase());
    if (entry) entry.count++;
    else counts.set(name.toLowerCase(), { name, count: 1 });
  }
  // Sorting is stable, so ties keep the most recent players first
  return [...counts.values()]
    .sort((a, b) => b.count - a.count)
    .map(({ name }) => name);
}
