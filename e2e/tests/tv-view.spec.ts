import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';
import { seedTvGame } from '../fixtures/seedGame';
import { buildTvGame } from '../fixtures/tvGame';
import type { TvState } from '../fixtures/tvGame';
import { signInWithTestUser } from '../fixtures/auth';
import { GamePlayPage } from '../pages/GamePlayPage';
import { GameSetupPage } from '../pages/GameSetupPage';

const NAMES = [
  'Alexandria', 'Bob', 'Charlie', 'Danielle', 'Ed', 'Fernanda', 'George', 'Hannah',
  'Isabella', 'Jo', 'Katherine', 'Liam', 'Maximilian', 'Nora', 'Oliver', 'Priya',
  'Quentin', 'Rosa', 'Sebastian', 'Tess', 'Uma', 'Victoria', 'Will', 'Ximena',
  'Yusuf', 'Zoe', 'Annabelle', 'Ben', 'Christopher', 'Dot',
];
const LONG_NAMES = NAMES.map((name) => `${name}WolfeschlegelsteinhausenbergerdorffWWWWWWWW`);

const SCENE_TEXT: Record<TvState, RegExp> = {
  blind: /Blind bidding/,
  bidding: /Now bidding/,
  overbid: /Overbid by 10/,
  'last-bid': /Can't bid 10/,
  'forbidden-total': /Not ready to play/,
  playing: /Overbid|Underbid|Bids match/,
  standings: /Standings after round 14/,
  'new-leader': /New leader!/,
  final: /Game over/,
  tied: /Overbid|Underbid|Bids match/,
  'tied-final': /Game over/,
};

/** Find text that is off screen, overlaps other text, or (optionally) is cut off */
async function findLayoutProblems(page: Page, allowEllipsis: boolean): Promise<string[]> {
  return page.evaluate((ellipsisAllowed) => {
    const problems: string[] = [];
    const boxes: { text: string; l: number; r: number; t: number; b: number }[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);

    while (walker.nextNode()) {
      const text = walker.currentNode.textContent?.trim();
      const element = walker.currentNode.parentElement;
      if (!text || !element || element.closest('script, [aria-hidden="true"]')) continue;

      const range = document.createRange();
      range.selectNodeContents(walker.currentNode);
      const rect = range.getBoundingClientRect();
      const box = element.getBoundingClientRect();
      const isClipped = getComputedStyle(element).textOverflow === 'ellipsis';
      const l = isClipped ? Math.max(rect.left, box.left) : rect.left;
      const r = isClipped ? Math.min(rect.right, box.right) : rect.right;
      // Font boxes are taller than the glyphs, so compare the middle part
      const t = rect.top + rect.height * 0.25;
      const b = rect.bottom - rect.height * 0.25;

      if (l < -1 || r > innerWidth + 1 || t < 0 || b > innerHeight) {
        problems.push(`off screen: ${text}`);
      }
      if (!ellipsisAllowed && isClipped && rect.width > box.width + 0.1) {
        problems.push(`cut off: ${text}`);
      }
      for (const other of boxes) {
        if (l < other.r - 2 && r > other.l + 2 && t < other.b - 2 && b > other.t + 2) {
          problems.push(`overlap: ${text} / ${other.text}`);
        }
      }
      boxes.push({ text, l, r, t, b });
    }
    return problems;
  }, allowEllipsis);
}

test.describe('TV view', () => {
  test.skip(
    process.env.VITE_USE_FIREBASE_EMULATOR !== 'true',
    'Seeds games directly, which only the emulator allows'
  );
  test.use({ viewport: { width: 1920, height: 1080 } });

  for (const playerCount of [2, 4, 8, 13, 16, 24, 30]) {
    test(`should fit ${playerCount} players on screen in every scene`, async ({ page }) => {
      test.setTimeout(60000);
      await page.emulateMedia({ reducedMotion: 'reduce' });

      for (const [kind, names] of [['normal', NAMES], ['long', LONG_NAMES]] as const) {
        // Many laptops are 16:10, which leaves less width for the same height
        await page.setViewportSize(
          kind === 'normal' ? { width: 1920, height: 1080 } : { width: 1440, height: 900 }
        );
        for (const state of Object.keys(SCENE_TEXT) as TvState[]) {
          const gameId = `tv-${playerCount}-${kind}-${state}`;
          await seedTvGame(gameId, buildTvGame(state, names.slice(0, playerCount)));
          await page.goto(`/game/${gameId}/tv`);
          await expect(page.getByText(SCENE_TEXT[state]).first()).toBeVisible();
          await page.evaluate(() => document.fonts.ready);
          expect
            .soft(await findLayoutProblems(page, kind === 'long'), `${kind} names, ${state}`)
            .toEqual([]);
        }
      }
    });
  }

  test.describe('on an iPad', () => {
    test.use({ hasTouch: true, isMobile: true });
    const SIZES = {
      landscape: { width: 1180, height: 746 }, // In Safari with its bars showing
      narrow: { width: 1024, height: 768 }, // Full screen on an older 4:3 iPad
      portrait: { width: 820, height: 1106 },
    };

    for (const playerCount of [2, 3, 6, 8, 13, 16, 30]) {
      test(`should fit ${playerCount} players on an iPad in every scene`, async ({ page }) => {
        test.setTimeout(60000);
        await page.emulateMedia({ reducedMotion: 'reduce' });

        for (const state of Object.keys(SCENE_TEXT) as TvState[]) {
          const gameId = `ipad-${playerCount}-${state}`;
          await page.setViewportSize(SIZES.landscape);
          await seedTvGame(gameId, buildTvGame(state, NAMES.slice(0, playerCount)));
          await page.goto(`/game/${gameId}/tv`);
          await expect(page.getByText(SCENE_TEXT[state]).first()).toBeVisible();
          await page.evaluate(() => document.fonts.ready);

          const scoresButton = page.getByTestId('tv-scores-button');
          const hasScoresButton = (await scoresButton.count()) > 0;
          for (const scores of hasScoresButton ? ['hidden', 'shown'] : ['none']) {
            if (scores === 'shown') await scoresButton.dispatchEvent('click');
            await expect(page.getByTestId('tv-mini-leaderboard')).toHaveCount(scores === 'shown' ? 1 : 0);
            for (const [orientation, size] of Object.entries(SIZES)) {
              await page.setViewportSize(size);
              await page.waitForTimeout(100);
              expect
                .soft(await findLayoutProblems(page, false), `${state}, ${orientation}, scores ${scores}`)
                .toEqual([]);
              if (process.env.OUT) await page.screenshot({ path: `${process.env.OUT}/ip-${playerCount}-${state}-${orientation}-${scores}.png` });
            }
            await page.setViewportSize(SIZES.landscape);
          }
          if (hasScoresButton) await scoresButton.dispatchEvent('click');
        }
      });
    }
  });

  test('should keep the title clear of the Safari exit button in full screen', async ({ browser }) => {
    const context = await browser.newContext({
      hasTouch: true,
      isMobile: true,
      viewport: { width: 1180, height: 746 },
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    await seedTvGame('ipad-full', buildTvGame('bidding', NAMES.slice(0, 3)));
    await page.goto('/game/ipad-full/tv');
    await expect(page.getByTestId('tv-hero')).toBeVisible();
    await page.touchscreen.tap(590, 400);
    await page.getByTestId('tv-fullscreen-button').tap();
    await expect(page.getByTestId('tv-fullscreen-button')).toHaveCount(0);
    const title = await page.getByText('Round 15 of 17').evaluate((element) => {
      const range = document.createRange();
      range.selectNodeContents(element);
      return range.getBoundingClientRect().left;
    });
    expect(title).toBeGreaterThan(90);
    if (process.env.OUT) await page.screenshot({ path: `${process.env.OUT}/full.png` });
    await context.close();
  });

  test('should treat players with the same score the same', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const players = NAMES.slice(0, 10);
    await seedTvGame('tv-tied', buildTvGame('tied', players));
    await page.goto('/game/tv-tied/tv');
    const leaderboard = page.getByTestId('tv-mini-leaderboard');
    // One leader, seven tied behind, and the last two
    await expect(leaderboard).toHaveText('Top1Alexandria1127 tied10Bottom 23Isabella−113Jo−11');

    await seedTvGame('tv-tied', buildTvGame('tied-final', players));
    const winner = page.getByTestId('tv-winner');
    await expect(winner).toContainText('Winners');
    for (const name of players.slice(0, 8)) await expect(winner).toContainText(name);
  });

  test('should follow a game live', async ({ page }) => {
    const players = NAMES.slice(0, 4);
    const gameId = 'tv-live';
    const bidding = buildTvGame('bidding', players);

    await seedTvGame(gameId, bidding);
    await page.goto(`/game/${gameId}/tv`);
    // Round 15 starts with player 3, so player 2 bids last
    await expect(page.getByTestId('tv-hero')).toHaveText('Bob');
    await expect(page.getByTestId('tv-bid-count')).toContainText('of 15');
    await expect(page.getByTestId('tv-bid-status')).toHaveText('Bids match tricks');

    await seedTvGame(gameId, buildTvGame('last-bid', players));
    await expect(page.getByTestId('tv-bid-status')).toContainText('Underbid by 10');
    await expect(page.getByText("Can't bid 10")).toBeVisible();

    const over = buildTvGame('forbidden-total', players);
    over.inProgressRound!.scores[1].bid = 14;
    await seedTvGame(gameId, over);
    await expect(page.getByTestId('tv-bid-status')).toContainText('Overbid by 4');
    await expect(page.getByTestId('tv-bid-status')).toHaveAttribute('data-swung', 'true');

    await seedTvGame(gameId, buildTvGame('playing', players));
    await expect(page.getByTestId('tv-starting-player')).toHaveText('Starting: Charlie');
    await expect(page.getByTestId('tv-tile-0')).toHaveAttribute('data-result', 'missed');
    await expect(page.getByTestId('tv-tile-3')).toHaveAttribute('data-result', 'pending');

    const standings = buildTvGame('standings', players);
    const rounds = [...standings.rounds, { ...standings.rounds[0], roundNumber: 15 }];
    await seedTvGame(gameId, { ...standings, rounds });
    await expect(page.getByText('Standings after round 15')).toBeVisible();

    // Starting the next round moves the TV on without waiting
    const blind = buildTvGame('blind', players);
    await seedTvGame(gameId, {
      ...blind,
      rounds,
      inProgressRound: { ...blind.inProgressRound!, roundNumber: 16 },
    });
    await expect(page.getByText('Blind bids?')).toBeVisible({ timeout: 2000 });
  });

  test('should play the fanfare once when the game ends', async ({ page }) => {
    test.setTimeout(60000);
    const players = NAMES.slice(0, 4);
    const gameId = 'tv-fanfare';
    await page.addInitScript(() => {
      const played: string[] = [];
      Object.assign(window, { played });
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = async function () {
        await play.call(this);
        if (!this.muted && this.src.includes('fanfare')) {
          played.push(this.src);
          Object.assign(window, { last: this });
        }
      };
    });
    const countPlayed = () =>
      page.evaluate(() => (window as unknown as { played: string[] }).played.length);

    await seedTvGame(gameId, buildTvGame('playing', players));
    await page.goto(`/game/${gameId}/tv`);
    await expect(page.getByTestId('tv-sound-button')).toHaveText('OK');
    await page.mouse.click(900, 600);
    await expect(page.getByTestId('tv-sound-button')).toHaveText('');
    expect(await countPlayed()).toBe(0);

    await seedTvGame(gameId, buildTvGame('final', players));
    const winner = page.getByTestId('tv-winner');
    await expect(winner).toHaveCSS('opacity', '0');
    await expect(winner).toHaveCSS('opacity', '1', { timeout: 10000 });
    expect(await countPlayed()).toBe(1);
    // Without the fanfare the standings would be up by now
    await page.waitForTimeout(3000);
    await expect(winner).toBeVisible();
    await expect(page.getByText('Final standings')).toBeVisible({ timeout: 15000 });

    await page.reload();
    await expect(winner).toHaveCSS('opacity', '1', { timeout: 4000 });
    expect(await countPlayed()).toBe(0);

    await page.mouse.move(800, 500);
    await page.getByTestId('tv-replay-button').click();
    await expect(winner).toHaveCSS('opacity', '0');
    await expect(winner).toHaveCSS('opacity', '1', { timeout: 10000 });
    expect(await countPlayed()).toBe(1);
    expect(
      await page.evaluate(() => (window as unknown as { last: HTMLAudioElement }).last.paused)
    ).toBe(false);
  });

  test('should still reveal the winner when sound is blocked', async ({ page }) => {
    const players = NAMES.slice(0, 4);
    // Playwright's own checks count as a press, so the browser wouldn't block it
    await page.addInitScript(() => {
      HTMLMediaElement.prototype.play = () =>
        Promise.reject(new DOMException('Blocked', 'NotAllowedError'));
    });
    await seedTvGame('tv-blocked', buildTvGame('playing', players));
    await page.goto('/game/tv-blocked/tv');
    await expect(page.getByTestId('tv-sound-button')).toHaveText('OK');
    await seedTvGame('tv-blocked', buildTvGame('final', players));
    await expect(page.getByTestId('tv-winner')).toHaveCSS('opacity', '1', { timeout: 5000 });
  });

  test('should open from the share dialog and go full screen', async ({ page, context }) => {
    test.setTimeout(60000);
    const setupPage = new GameSetupPage(page);
    await setupPage.goto();
    await signInWithTestUser(page, 0);
    await setupPage.setupGame({ decks: 1, players: ['Alice', 'Bob'], firstPlayerIndex: 0 });
    await setupPage.waitForGamePage();
    await new GamePlayPage(page).shareButton.first().click();

    const tvPagePromise = context.waitForEvent('page');
    await page.getByTestId('share-open-tv-link').click();
    const tvPage = await tvPagePromise;
    await expect(tvPage.getByText('Blind bids?')).toBeVisible();

    await tvPage.keyboard.press('f');
    await expect
      .poll(() => tvPage.evaluate(() => document.fullscreenElement !== null))
      .toBe(true);
  });
});
