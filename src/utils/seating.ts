export type Seating = {
  /** In order around the table */
  players: string[];
  firstPlayerIndex: number;
};

function isSameName(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

/**
 * Seat number of a player, ignoring upper and lower case, or -1
 */
export function findSeat(players: string[], name: string): number {
  return players.findIndex((player) => isSameName(player, name));
}

/**
 * Split typed or pasted text into names. Accepts commas, new lines and
 * numbered lists.
 */
export function parseNames(text: string): string[] {
  return text
    .split(/[\n\r\t,;]+/)
    .map((name) => name.trim().replace(/^\d+[.)]\s*/, ""))
    .filter((name) => name !== "");
}

/**
 * Seat new players, at the end or at a given seat
 *
 * @returns The new seating, and the names left out because they already have a seat
 */
export function addPlayers(
  seating: Seating,
  names: string[],
  seat: number = seating.players.length
): { seating: Seating; duplicates: string[] } {
  const added: string[] = [];
  const duplicates: string[] = [];
  for (const name of names) {
    const isSeated =
      findSeat(seating.players, name) >= 0 || findSeat(added, name) >= 0;
    (isSeated ? duplicates : added).push(name);
  }

  const { players, firstPlayerIndex } = seating;
  const shiftsStarter = players.length > 0 && seat <= firstPlayerIndex;
  return {
    seating: {
      players: [...players.slice(0, seat), ...added, ...players.slice(seat)],
      firstPlayerIndex: firstPlayerIndex + (shiftsStarter ? added.length : 0),
    },
    duplicates,
  };
}

/**
 * Remove a player. If they were starting, the next one around the table does.
 */
export function removePlayer(seating: Seating, seat: number): Seating {
  const players = seating.players.filter((_, i) => i !== seat);
  const first = seating.firstPlayerIndex - (seat < seating.firstPlayerIndex ? 1 : 0);
  return { players, firstPlayerIndex: first < players.length ? first : 0 };
}

/**
 * Move a player to another seat. The same person still starts.
 */
export function movePlayer(seating: Seating, from: number, to: number): Seating {
  const order = seating.players.map((_, i) => i);
  order.splice(to, 0, ...order.splice(from, 1));
  return reorder(seating, order);
}

/**
 * Let two players trade seats. The same person still starts.
 */
export function swapPlayers(seating: Seating, a: number, b: number): Seating {
  const order = seating.players.map((_, i) => (i === a ? b : i === b ? a : i));
  return reorder(seating, order);
}

function reorder(seating: Seating, order: number[]): Seating {
  return {
    players: order.map((i) => seating.players[i]),
    firstPlayerIndex: Math.max(0, order.indexOf(seating.firstPlayerIndex)),
  };
}
