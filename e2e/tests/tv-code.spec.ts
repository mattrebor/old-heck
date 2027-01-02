import { test, expect, type Page } from '@playwright/test';
import { GameSetupPage } from '../pages/GameSetupPage';
import { signInWithTestUser } from '../fixtures/auth';
import { deleteGame } from '../fixtures/firebase';
import { seedTvGame } from '../fixtures/seedGame';
import { buildTvGame } from '../fixtures/tvGame';

const isEmulator = process.env.VITE_USE_FIREBASE_EMULATOR === 'true';

async function openShare(page: Page) {
  // Small screens keep Share in the menu
  const menu = page.getByRole('button', { name: 'Menu' });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('button', { name: /Share/ }).click();
  await expect(page.getByTestId('share-tv-code-input')).toBeVisible();
}

test.describe('TV code', () => {
  test('should send games to a TV from the phone', async ({ page, browser, request }) => {
    test.setTimeout(90000);
    const setupPage = new GameSetupPage(page);
    await setupPage.goto();
    await signInWithTestUser(page);
    await setupPage.setupGame({ decks: 1, players: ['Alice', 'Bob'] });
    await setupPage.waitForGamePage();
    const gameId = await setupPage.getGameId();

    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
    const tv = await context.newPage();
    await tv.goto('/tv');
    const codeOnTv = tv.getByTestId('tv-code');
    await expect(codeOnTv).toHaveText(/^[A-Z]{4}$/);
    const code = (await codeOnTv.textContent())!;

    await openShare(page);
    await expect(page.getByTestId('share-send-last-tv')).toHaveCount(0);

    // A code that no TV shows: vowels are never used
    await page.getByTestId('share-tv-code-input').fill('AEIO');
    await page.getByTestId('share-send-tv-code').click();
    await expect(page.getByTestId('share-tv-status')).toContainText('No TV is showing that code');

    // The right one, in small letters
    await page.getByTestId('share-tv-code-input').fill(code.toLowerCase());
    await page.getByTestId('share-send-tv-code').click();
    await expect(page.getByTestId('share-tv-status')).toContainText('Sent');
    await expect(tv.getByText('Alice').first()).toBeVisible();

    // It survives a reload, because the game is still going
    await tv.reload();
    await expect(tv.getByText('Alice').first()).toBeVisible();

    // The TV can let go of the game, and the phone needs no code the second time
    await tv.mouse.move(300, 300);
    await tv.getByTestId('tv-change-game-button').click();
    await expect(codeOnTv).toHaveText(/^[A-Z]{4}$/);
    await page.getByTestId('share-send-last-tv').click();
    await expect(tv.getByText('Alice').first()).toBeVisible();

    if (isEmulator) {
      const project = process.env.VITE_FIREBASE_PROJECT_ID || 'demo-old-heck';
      const documents = `http://127.0.0.1:8080/v1/projects/${project}/databases/(default)/documents`;
      const admin = { Authorization: 'Bearer owner' };
      const used = await request.get(`${documents}/tvCodes/${code}`, { headers: admin });
      expect(used.status()).toBe(404);

      // Visitors can't look up codes, list TVs or choose what a TV shows
      const tvId = await tv.evaluate(() => localStorage.getItem('tv-id'));
      expect((await request.get(`${documents}/tvCodes/${code}`)).status()).toBe(403);
      expect((await request.get(`${documents}/tvCodes`)).status()).toBe(403);
      expect((await request.get(`${documents}/tvs`)).status()).toBe(403);
      const hijack = await request.patch(`${documents}/tvs/${tvId}`, {
        data: { fields: { gameId: { stringValue: 'other' } } },
      });
      expect(hijack.status()).toBe(403);

      // Opening the TV page the next day starts with a code, not an old podium
      await seedTvGame(gameId!, buildTvGame('final', ['Alice', 'Bob', 'Cleo']));
      await expect(tv.getByText('Game over')).toBeVisible();
      await tv.reload();
      await expect(codeOnTv).toHaveText(/^[A-Z]{4}$/);
    }

    await context.close();
    if (!isEmulator) await deleteGame(gameId!);
  });

  test('should follow a rematch on the TV', async ({ page, browser, request }) => {
    test.setTimeout(90000);
    const setupPage = new GameSetupPage(page);
    await setupPage.goto();
    await signInWithTestUser(page);
    await setupPage.setupGame({ decks: 1, players: ['Alice', 'Bob'] });
    await setupPage.waitForGamePage();
    const firstId = await setupPage.getGameId();

    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
    const tv = await context.newPage();
    await tv.goto('/tv');
    const code = (await tv.getByTestId('tv-code').textContent())!;
    await openShare(page);
    await page.getByTestId('share-tv-code-input').fill(code);
    await page.getByTestId('share-send-tv-code').click();
    await expect(tv.getByText(/Round 1 of/)).toBeVisible();
    await page.getByRole('button', { name: 'Close' }).click();

    async function endAndRematch(previousId: string): Promise<string> {
      await page.getByTestId('game-end-early-button').click();
      await page.getByTestId('end-game-confirm-button').click();
      await page.waitForURL(/\/view$/);
      await page.getByRole('button', { name: /Same Settings/ }).first().click();
      await page.getByTestId('setup-start-button').click();
      await page.waitForURL(
        (url) => /^\/game\/\w+$/.test(url.pathname) && !url.pathname.includes(previousId)
      );
      return page.url().split('/').pop()!;
    }

    // Nothing else is pressed on the phone or the TV
    const secondId = await endAndRematch(firstId!);
    await expect(tv.getByText(/Round 1 of/)).toBeVisible();

    if (isEmulator) {
      // Someone else has sent their game to the TV, so a rematch leaves it alone
      await seedTvGame('someone-elses', buildTvGame('playing', ['Xavier', 'Yolanda', 'Zoe']));
      const tvId = await tv.evaluate(() => localStorage.getItem('tv-id'));
      const project = process.env.VITE_FIREBASE_PROJECT_ID || 'demo-old-heck';
      const tvDocument = `http://127.0.0.1:8080/v1/projects/${project}/databases/(default)/documents/tvs/${tvId}`;
      const headers = { Authorization: 'Bearer owner' };
      const fields = {
        gameId: { stringValue: 'someone-elses' },
        sentAt: { timestampValue: new Date().toISOString() },
      };
      expect((await request.patch(tvDocument, { headers, data: { fields } })).ok()).toBe(true);
      await expect(tv.getByText('Xavier').first()).toBeVisible();

      await endAndRematch(secondId);
      await page.waitForTimeout(1500); // Nothing should happen, so nothing to wait for
      const shown = await (await request.get(tvDocument, { headers })).json();
      expect(shown.fields.gameId.stringValue).toBe('someone-elses');
    } else {
      await deleteGame(firstId!);
      await deleteGame(secondId);
    }
    await context.close();
  });
});
