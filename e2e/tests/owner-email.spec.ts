import { test, expect } from '@playwright/test';
import { GameSetupPage } from '../pages/GameSetupPage';
import { signInWithTestUser } from '../fixtures/auth';
import { deleteGame } from '../fixtures/firebase';

const ADMIN = { Authorization: 'Bearer owner' }; // Skips the rules in the emulator

test('should not keep the owner email in public games', async ({ page, request }) => {
  test.skip(process.env.VITE_USE_FIREBASE_EMULATOR !== 'true', 'Needs admin access to the emulator');
  const setupPage = new GameSetupPage(page);
  await setupPage.goto();
  await signInWithTestUser(page);
  await setupPage.setupGame({ decks: 1, players: ['Alice', 'Bob'] });
  await setupPage.waitForGamePage();
  const gameId = await setupPage.getGameId();
  await expect(page.getByTestId('trump-pick-hearts')).toBeVisible();

  const project = process.env.VITE_FIREBASE_PROJECT_ID || 'demo-old-heck';
  const url = `http://127.0.0.1:8080/v1/projects/${project}/databases/(default)/documents/games/${gameId}`;
  const getCreator = async () =>
    (await (await request.get(url)).json()).fields.createdBy.mapValue.fields;
  const creator = await getCreator();
  expect(creator.uid.stringValue).toBeTruthy();
  expect(creator).not.toHaveProperty('email');

  // An older game loses its email when the owner opens My Games
  const withEmail = await request.patch(`${url}?updateMask.fieldPaths=createdBy.email`, {
    headers: ADMIN,
    data: { fields: { createdBy: { mapValue: { fields: { email: { stringValue: 'alice@test.com' } } } } } },
  });
  expect(withEmail.ok()).toBe(true);
  expect(await getCreator()).toHaveProperty('email');
  await page.goto('/my-games');
  await expect.poll(getCreator).not.toHaveProperty('email');
  expect((await getCreator()).uid).toEqual(creator.uid);

  await deleteGame(gameId!);
});
