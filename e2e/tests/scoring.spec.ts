import { test, expect } from '@playwright/test';
import { GameSetupPage } from '../pages/GameSetupPage';
import { GamePlayPage } from '../pages/GamePlayPage';
import { signInWithTestUser } from '../fixtures/auth';
import { deleteGame } from '../fixtures/firebase';

test('should score a game by the rules chosen at setup', async ({ page }) => {
  test.setTimeout(60000);
  const setupPage = new GameSetupPage(page);
  const gamePage = new GamePlayPage(page);
  const example = page.getByTestId('setup-scoring-example');
  await setupPage.goto();
  await signInWithTestUser(page);

  await expect(example).toContainText('+19 / −19');
  await page.getByTestId('setup-scoring-toggle').click();
  await page.getByTestId('setup-scoring-made-plain').check();
  await page.getByTestId('setup-scoring-missed-zero').check();
  await expect(example).toContainText('+13 / 0');
  await setupPage.setupGame({ decks: 1, players: ['Alice', 'Bob'] });
  await setupPage.waitForGamePage();
  const gameId = await setupPage.getGameId();
  await expect(page.getByTestId('game-scoring')).toContainText('+13 / 0');

  // The choice can be changed until the first bid
  await page.getByTestId('game-edit-setup-button').click();
  await expect(example).toContainText('+13 / 0');
  await page.getByTestId('setup-scoring-toggle').click();
  await page.getByTestId('setup-scoring-missed-without-ten').check();
  await page.getByTestId('edit-setup-save-button').click();
  await expect(page.getByTestId('game-scoring')).toContainText('+13 / −3');

  // Also after the game is loaded again
  await page.reload();
  await expect(page.getByTestId('game-scoring')).toContainText('+13 / −3');
  await gamePage.completeFullRound({
    regularBids: [
      { playerIndex: 0, bid: 1 },
      { playerIndex: 1, bid: 1 },
    ],
    results: [
      { playerIndex: 0, made: true },
      { playerIndex: 1, made: false },
    ],
  });
  const delta = (player: number) =>
    page.getByTestId(`mobile-round-1-delta-player${player}`);
  await expect(delta(0)).toContainText('+11');
  await expect(delta(1)).toContainText('-1');

  // Fixing a result uses the same rules
  await page.getByTestId('totals-fix-round-mobile-1').click();
  await page.getByTestId('fix-missed-0').click();
  await expect(page.getByTestId('fix-score-0')).toHaveText(/^[-−]1$/);
  await page.getByTestId('fix-round-save').click();
  await expect(delta(0)).toContainText('-1');

  // A rematch starts with the same rules
  await page.getByTestId('game-end-early-button').click();
  await page.getByTestId('end-game-confirm-button').click();
  await page.waitForURL(/\/view$/);
  await expect(page.getByTestId('view-scoring')).toContainText('+13 / −3');
  await page.getByRole('button', { name: /Same Settings/ }).first().click();
  await expect(example).toContainText('+13 / −3');

  await deleteGame(gameId!);
});
