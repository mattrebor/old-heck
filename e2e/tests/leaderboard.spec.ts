import { test, expect } from '@playwright/test';
import { GameSetupPage } from '../pages/GameSetupPage';
import { signInWithTestUser } from '../fixtures/auth';
import { deleteGame } from '../fixtures/firebase';
import { seedTvGame } from '../fixtures/seedGame';
import { buildTvGame } from '../fixtures/tvGame';

test('should rank players in the games the user hosted', async ({ page, request }) => {
  test.skip(process.env.VITE_USE_FIREBASE_EMULATOR !== 'true', 'Seeds games in the emulator');
  const setupPage = new GameSetupPage(page);
  await setupPage.goto();
  await signInWithTestUser(page);
  await setupPage.setupGame({ decks: 1, players: ['Alice', 'Bob'] });
  await setupPage.waitForGamePage();
  const gameId = await setupPage.getGameId();
  const game = await request.get(
    `http://127.0.0.1:8080/v1/projects/demo-old-heck/databases/(default)/documents/games/${gameId}`
  );
  const uid = (await game.json()).fields.createdBy.mapValue.fields.uid.stringValue;

  // Years no other test uses. The first player wins every game
  const seed = (id: string, date: string, players: string[], owner = uid) => {
    const [first, ...others] = players;
    const score = (name: string, points: number) => ({
      name, bid: 1, met: points > 0, score: points, blindBid: false,
    });
    return seedTvGame(id, {
      ...buildTvGame('final', players),
      status: 'completed',
      createdAt: new Date(date),
      updatedAt: new Date(date),
      createdBy: { uid: owner, displayName: 'Host' },
      rounds: [{
        roundNumber: 1,
        firstBidderIndex: 0,
        scores: [score(first, 11), ...others.map((name) => score(name, -11))],
      }],
    });
  };
  const longName = 'Penelope Featherstonehaugh-Montgomery';
  await seed('board-1', '2019-03-01T12:00:00Z', ['Nora', 'Omar', longName, 'Winless']);
  await seed('board-2', '2019-04-01T12:00:00Z', ['Omar', 'Nora']);
  await seed('board-3', '2019-05-01T12:00:00Z', ['nora', 'Omar']);
  await seed('board-4', '2018-05-01T12:00:00Z', ['Omar', 'Nora']);
  await seed('board-6', '2018-06-01T12:00:00Z', [longName, 'Omar']);
  await seed('board-5', '2019-06-01T12:00:00Z', ['Stranger', 'Nora'], 'someone-else');

  await page.getByTestId('header-menu-toggle').click();
  await page.getByTestId('header-leaderboard-link-mobile').click();
  await page.getByTestId('leaderboard-year-2019').click();

  await expect(page.getByTestId('leaderboard-summary')).toContainText('3 games');
  const ranked = page.getByTestId('leaderboard-ranked').getByTestId('leaderboard-row');
  await expect(ranked).toHaveCount(2);
  await expect(ranked.nth(0)).toContainText('2 wins');
  await expect(ranked.nth(0)).toContainText('3 games played');
  await expect(ranked.nth(1)).toContainText('1 win');
  await expect(page.getByText(/Stranger|Winless/)).toHaveCount(0);

  // One win in one game is enough
  await page.getByTestId('leaderboard-year-2018').click();
  await expect(ranked.nth(0)).toContainText(longName);
  await expect(ranked.nth(0)).toContainText('1 game played');

  // Long names don't make the page scroll sideways
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBeLessThanOrEqual(0);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT, fullPage: true });

  // All time counts both years
  await page.getByTestId('leaderboard-year-all').click();
  const omar = page.getByTestId('leaderboard-row').filter({ hasText: 'Omar' });
  await expect(omar).toContainText('2 wins');
  await expect(omar).toContainText('5 games played');

  for (const id of ['board-1', 'board-2', 'board-3', 'board-4', 'board-5', 'board-6', gameId!]) {
    await deleteGame(id);
  }
});
