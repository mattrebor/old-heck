import { test, expect } from '@playwright/test';
import { GameSetupPage } from '../pages/GameSetupPage';
import { signInWithTestUser } from '../fixtures/auth';

test.describe('Game Setup Flow', () => {
  let setupPage: GameSetupPage;

  test.beforeEach(async ({ page }) => {
    setupPage = new GameSetupPage(page);
    await setupPage.goto();
  });

  test('should display the setup form', async () => {
    // Should show the title
    await expect(setupPage.page.getByText('Old Heck')).toBeVisible();
    await expect(setupPage.page.getByText('Set Up Your Game')).toBeVisible();

    // Should require sign-in initially
    await expect(setupPage.signInButton).toBeVisible();
  });

  test('should need two players', async ({ page }) => {
    await signInWithTestUser(page);
    await setupPage.addPlayer('Alice');
    await expect(setupPage.startButton).toBeDisabled();
    await setupPage.addPlayer('Bob');
    await expect(setupPage.startButton).toBeEnabled();
  });

  test('should allow changing number of decks', async ({ page }) => {
    await signInWithTestUser(page);

    // Increase decks
    await setupPage.decksIncreaseButton.click();
    await expect(setupPage.decksInput).toHaveValue('2');

    // Decrease decks
    await setupPage.decksDecreaseButton.click();
    await expect(setupPage.decksInput).toHaveValue('1');

    // Should not go below 1
    await setupPage.decksDecreaseButton.click();
    await expect(setupPage.decksInput).toHaveValue('1');
  });

  test('should add names one after another and refuse duplicates', async ({ page }) => {
    await signInWithTestUser(page);
    await setupPage.nameInput.click();
    for (const name of ['Alice', 'Bob', 'alice', 'Charlie']) {
      await page.keyboard.type(name);
      await page.keyboard.press('Enter');
      if (name === 'alice') await expect(page.getByText('Already seated: alice')).toBeVisible();
    }
    expect(await setupPage.getPlayers()).toEqual(['Alice', 'Bob', 'Charlie']);
  });

  test('should rename, remove and swap players', async ({ page }) => {
    await signInWithTestUser(page);
    await setupPage.addPlayer('Alice, Bob, Charlie, Dan');
    await setupPage.selectFirstPlayer(2);
    await expect(setupPage.getSeat(2)).toContainText('Starts');

    // The same person still starts after seats change
    await setupPage.getSeat(0).click();
    await setupPage.getSeat(2).click();
    expect(await setupPage.getPlayers()).toEqual(['Charlie', 'Bob', 'Alice', 'Dan']);
    await expect(setupPage.getSeat(0)).toContainText('Starts');

    await setupPage.removePlayer(1);
    expect(await setupPage.getPlayers()).toEqual(['Charlie', 'Alice', 'Dan']);

    await setupPage.getSeat(1).click();
    await page.getByTestId('setup-action-rename').click();
    await page.getByTestId('setup-rename-input').fill('Alicia');
    await page.keyboard.press('Enter');
    expect(await setupPage.getPlayers()).toEqual(['Charlie', 'Alicia', 'Dan']);
  });

  test('should add someone in between and drag to another seat', async ({ page }) => {
    await signInWithTestUser(page);
    await setupPage.addPlayer('Alice, Bob, Charlie, Dan');
    await page.getByTestId('setup-seat-insert-1').click();
    await page.getByTestId('setup-insert-input').fill('Straggler');
    await page.keyboard.press('Enter');
    expect(await setupPage.getPlayers()).toEqual(['Alice', 'Bob', 'Straggler', 'Charlie', 'Dan']);

    const handle = page.getByTestId('setup-seat-handle-0');
    await handle.scrollIntoViewIfNeeded();
    const box = (await handle.boundingBox())!;
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + box.height * 2, { steps: 5 });
    await page.mouse.up();
    expect(await setupPage.getPlayers()).toEqual(['Bob', 'Straggler', 'Alice', 'Charlie', 'Dan']);
    await expect(setupPage.getSeat(2)).toContainText('Starts');
  });

  test('should seat past players by tapping, and edit seats before bidding', async ({ page }) => {
    await signInWithTestUser(page);
    await setupPage.setupGame({ decks: 2, players: ['Regular Ann', 'Regular Bob', 'Regular Cy'] });
    await setupPage.waitForGamePage();

    await setupPage.goto();
    const chip = (name: string) => setupPage.picker.getByRole('button', { name });
    // Typing part of a name finds the person, and doesn't add what was typed
    await setupPage.nameInput.fill('regular c');
    await chip('Regular Cy').click();
    await setupPage.nameInput.fill('regular a');
    await chip('Regular Ann').click();
    expect(await setupPage.getPlayers()).toEqual(['Regular Cy', 'Regular Ann']);
    await setupPage.startGame();
    await setupPage.waitForGamePage();

    // A straggler arrives after the game was started
    await page.getByTestId('game-edit-setup-button').click();
    await page.getByTestId('setup-seat-insert-0').click();
    await page.getByTestId('setup-insert-input').fill('regular b');
    await page.getByTestId('setup-insert').getByRole('button', { name: 'Regular Bob' }).click();
    expect(await setupPage.getPlayers()).toEqual(['Regular Cy', 'Regular Bob', 'Regular Ann']);
    await page.getByTestId('edit-setup-save-button').click();
    await expect(page.getByTestId('edit-setup-save-button')).toHaveCount(0);
    await expect(page.getByText('Regular Bob').first()).toBeVisible();
  });
});
