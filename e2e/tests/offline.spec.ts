import { test, expect } from '@playwright/test';
import { GameSetupPage } from '../pages/GameSetupPage';
import { GamePlayPage } from '../pages/GamePlayPage';
import { signInWithTestUser } from '../fixtures/auth';
import { deleteGame } from '../fixtures/firebase';

test('should warn while changes are not saved, and save them after reconnecting', async ({
  page,
  context,
  browser,
}) => {
  test.setTimeout(90000);
  const setupPage = new GameSetupPage(page);
  const gamePage = new GamePlayPage(page);
  const unsaved = page.getByTestId('game-unsaved');
  await setupPage.goto();
  await signInWithTestUser(page);
  await setupPage.setupGame({ decks: 1, players: ['Alice', 'Bob'] });
  await setupPage.waitForGamePage();
  const gameId = await setupPage.getGameId();

  const tvContext = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const tv = await tvContext.newPage();
  await tv.goto(`/game/${gameId}/tv`);
  await expect(tv.getByTestId('tv-trump')).toHaveText('Trump: not set');

  await gamePage.continueFromBlindBidding();
  await expect(unsaved).toHaveCount(0);
  await context.setOffline(true);
  await page.getByTestId('trump-pick-hearts').click();
  await expect(unsaved).toBeVisible({ timeout: 10000 });

  await tvContext.setOffline(true);
  await expect(tv.getByTestId('tv-offline')).toBeVisible({ timeout: 10000 });
  await tvContext.setOffline(false);
  await context.setOffline(false);
  await expect(unsaved).toHaveCount(0, { timeout: 45000 });
  await expect(tv.getByTestId('tv-offline')).toHaveCount(0, { timeout: 45000 });
  await expect(tv.getByTestId('tv-trump')).toContainText('Hearts', { timeout: 15000 });

  await tvContext.close();
  await deleteGame(gameId!);
});
