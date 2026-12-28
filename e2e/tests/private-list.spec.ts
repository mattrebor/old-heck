import { test, expect } from '@playwright/test';
import { GameSetupPage } from '../pages/GameSetupPage';
import { signInWithTestUser } from '../fixtures/auth';
import { deleteGame } from '../fixtures/firebase';

/** The emulator accepts unsigned tokens, so this is any signed-in user */
function createToken(project: string, uid: string): string {
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  return `${encode({ alg: 'none', typ: 'JWT' })}.${encode({
    iss: `https://securetoken.google.com/${project}`,
    aud: project,
    sub: uid,
    user_id: uid,
    iat: now,
    exp: now + 3600,
  })}.`;
}

test('should open games by link but not list them for others', async ({ page, request, browser }) => {
  test.skip(process.env.VITE_USE_FIREBASE_EMULATOR !== 'true', 'Queries the emulator directly');
  const setupPage = new GameSetupPage(page);
  await setupPage.goto();
  await signInWithTestUser(page);
  await setupPage.setupGame({ decks: 1, players: ['Alice', 'Bob'] });
  await setupPage.waitForGamePage();
  const gameId = await setupPage.getGameId();

  const project = process.env.VITE_FIREBASE_PROJECT_ID || 'demo-old-heck';
  const documents = `http://127.0.0.1:8080/v1/projects/${project}/databases/(default)/documents`;
  const game = await request.get(`${documents}/games/${gameId}`);
  expect(game.status()).toBe(200);
  const uid = (await game.json()).fields.createdBy.mapValue.fields.uid;

  const listGames = (headers: Record<string, string>) =>
    request.get(`${documents}/games`, { headers });
  const listOwnersGames = (headers: Record<string, string>) =>
    request.post(`${documents}:runQuery`, {
      headers,
      data: {
        structuredQuery: {
          from: [{ collectionId: 'games' }],
          where: { fieldFilter: { field: { fieldPath: 'createdBy.uid' }, op: 'EQUAL', value: uid } },
        },
      },
    });
  const signIn = (id: string) => ({ Authorization: `Bearer ${createToken(project, id)}` });

  // Neither visitors nor other users can list all games, or one owner's
  for (const headers of [{}, signIn('someone-else')]) {
    expect((await listGames(headers)).status()).toBe(403);
    expect((await listOwnersGames(headers)).status()).toBe(403);
  }
  expect((await listOwnersGames(signIn(uid.stringValue))).status()).toBe(200);

  // The link still works without signing in
  const context = await browser.newContext();
  const view = await context.newPage();
  await view.goto(`/game/${gameId}/view`);
  await expect(view.getByText('Alice').first()).toBeVisible();
  await context.close();

  // The owner still sees it
  await page.goto('/my-games');
  await expect(page.getByTestId(`my-game-${gameId}`)).toBeVisible();

  await deleteGame(gameId!);
});
