import { test, expect } from '@playwright/test';
import { GameSetupPage } from '../pages/GameSetupPage';
import { GamePlayPage } from '../pages/GamePlayPage';
import { signInWithTestUser } from '../fixtures/auth';
import { deleteGame } from '../fixtures/firebase';

test('should fix bids and results after they were entered', async ({ page, browser }) => {
  test.setTimeout(60000);
  const setupPage = new GameSetupPage(page);
  const gamePage = new GamePlayPage(page);
  const impossible = page.getByTestId('results-impossible');
  const save = page.getByTestId('fix-round-save');
  await setupPage.goto();
  await signInWithTestUser(page);
  await setupPage.setupGame({ decks: 1, players: ['Alice', 'Bob'] });
  await setupPage.waitForGamePage();
  const gameId = await setupPage.getGameId();

  await gamePage.continueFromBlindBidding();
  await gamePage.setRegularBid(0, 0);
  await gamePage.setRegularBid(1, 0);
  await gamePage.completeRegularBidding();

  // Everyone can't have made it
  await page.getByTestId('results-set-all-made').click();
  await expect(impossible).toBeVisible();
  await expect(gamePage.completeRoundButton).toBeDisabled();
  await gamePage.markPlayerMissed(1);
  await expect(impossible).toHaveCount(0);

  // Fix a bid before completing the round, without breaking the bidding rule
  await page.getByTestId('results-fix-bid').click();
  await page.getByTestId('fix-bid-increase-0').click();
  await expect(save).toBeDisabled();
  await page.getByTestId('fix-bid-increase-1').click();
  await expect(page.getByTestId('fix-score-0')).toHaveText('+11');
  await save.click();
  await expect(save).toHaveCount(0);
  await gamePage.completeRound();

  const context = await browser.newContext();
  const view = await context.newPage();
  await view.goto(`/game/${gameId}/view`);
  const viewTotals = view.getByTestId('totals-summary-mobile').or(view.getByTestId('totals-summary-desktop'));
  await expect(viewTotals.filter({ visible: true })).toContainText('-11');
  await expect(view.getByTestId(/^totals-fix-round/)).toHaveCount(0);

  // Fix the completed round while the next one is being played
  // (its scores are still open from the review)
  await gamePage.startNextRound();
  await page.getByTestId('totals-fix-round-mobile-1').click();
  await page.getByTestId('fix-made-1').click();
  await expect(save).toBeDisabled(); // Everyone made it again
  await page.getByTestId('fix-missed-0').click();
  await page.getByTestId('fix-blind-1').check();
  await save.click();
  await expect(save).toHaveCount(0);
  await expect(page.getByTestId('mobile-round-1-delta-player0')).toHaveText('(-11)');
  await expect(page.getByTestId('mobile-round-1-delta-player1')).toHaveText('(+22)');
  await expect(viewTotals.filter({ visible: true })).toContainText('22');

  // It is saved, and the round being played is untouched
  await page.reload();
  await expect(page.getByTestId('totals-summary-mobile')).toContainText('22');
  await expect(page.getByText(/Blind Bid Phase/i)).toBeVisible();

  await context.close();
  await deleteGame(gameId!);
});
