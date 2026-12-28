import { test, expect } from '@playwright/test';
import { GameSetupPage } from '../pages/GameSetupPage';
import { GamePlayPage } from '../pages/GamePlayPage';
import { signInWithTestUser } from '../fixtures/auth';
import { deleteGame } from '../fixtures/firebase';

test.describe('Trump', () => {
  test('should record trump on the phone and show it on the TV and view-only page', async ({
    page,
    browser,
  }) => {
    test.setTimeout(60000);
    const setupPage = new GameSetupPage(page);
    const gamePage = new GamePlayPage(page);
    await setupPage.goto();
    await signInWithTestUser(page);
    await setupPage.setupGame({ decks: 1, players: ['Alice', 'Bob'], firstPlayerIndex: 0 });
    await setupPage.waitForGamePage();
    const gameId = await setupPage.getGameId();

    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
    const tv = await context.newPage();
    const view = await context.newPage();
    await tv.goto(`/game/${gameId}/tv`);
    await view.goto(`/game/${gameId}/view`);
    await expect(tv.getByTestId('tv-trump')).toHaveText('Trump: not set');
    await expect(view.getByTestId('view-trump')).toHaveText('Trump: Not set');

    // Pick, then correct it
    await page.getByTestId('trump-pick-spades').click();
    await expect(tv.getByTestId('tv-trump')).toContainText('Spades');
    await page.getByTestId('trump-change').click();
    await page.getByTestId('trump-pick-hearts').click();
    await expect(tv.getByTestId('tv-trump')).toContainText('Hearts');
    await expect(page.getByTestId('trump-mark-played')).toHaveCount(0);

    // Changing the setup keeps it
    await page.getByTestId('game-edit-setup-button').click();
    await page.getByTestId('edit-setup-save-button').click();
    await expect(page.getByTestId('edit-setup-save-button')).toHaveCount(0);
    await expect(page.getByTestId('trump-name')).toHaveText('Hearts');

    // Bidding keeps it
    await gamePage.continueFromBlindBidding();
    await gamePage.setRegularBid(0, 0);
    await gamePage.setRegularBid(1, 0);
    await gamePage.completeRegularBidding();
    await expect(tv.getByTestId('tv-starting-player')).toBeVisible();
    await expect(tv.getByTestId('tv-trump-status')).toHaveCount(0);

    // The TV announces the first trump, then goes back to the bids
    await page.getByTestId('trump-mark-played').click();
    await expect(tv.getByTestId('tv-trump-moment')).toBeVisible();
    await expect(tv.getByTestId('tv-trump-status')).toHaveText('Played');
    await expect(view.getByTestId('view-trump')).toContainText('Played');
    await expect(tv.getByTestId('tv-trump-moment')).toHaveCount(0);

    // Opening the TV later doesn't announce it again
    await tv.reload();
    await expect(tv.getByTestId('tv-trump-status')).toHaveText('Played');
    await expect(tv.getByTestId('tv-trump-moment')).toHaveCount(0);

    await page.getByTestId('trump-undo-played').click();
    await expect(tv.getByTestId('tv-trump-status')).toHaveCount(0);
    await page.getByTestId('trump-mark-played').click();

    // Recording results keeps it, also after a refresh
    await gamePage.markPlayerMade(0);
    await expect(tv.getByTestId('tv-tile-0')).toHaveAttribute('data-result', 'made');
    await page.reload();
    await expect(page.getByTestId('trump-name')).toHaveText('Hearts');
    await expect(page.getByTestId('trump-status')).toHaveText('Trump played');
    await gamePage.markPlayerMissed(1);
    await gamePage.completeRound();
    await expect(page.getByTestId('trump-bar')).toHaveCount(0);

    // Each round starts without one, and can be played without trump
    await gamePage.startNextRound();
    await expect(page.getByTestId('trump-pick-hearts')).toBeVisible();
    await expect(tv.getByTestId('tv-trump')).toHaveText('Trump: not set');
    await page.getByTestId('trump-pick-none').click();
    await expect(tv.getByTestId('tv-trump')).toHaveText('No trump');

    await context.close();
    await deleteGame(gameId);
  });
});
