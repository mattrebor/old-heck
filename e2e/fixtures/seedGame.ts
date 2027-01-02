type FirestoreValue = Record<string, unknown>;

const FIRESTORE_HOST = `${process.env.VITE_FIRESTORE_EMULATOR_HOST || '127.0.0.1'}:${
  process.env.VITE_FIRESTORE_EMULATOR_PORT || '8080'
}`;

function encode(value: unknown): FirestoreValue {
  if (value === null || value === undefined) return { nullValue: null };
  if (typeof value === 'string') return { stringValue: value };
  if (typeof value === 'boolean') return { booleanValue: value };
  if (typeof value === 'number') return { integerValue: String(value) };
  if (value instanceof Date) return { timestampValue: value.toISOString() };
  if (Array.isArray(value)) return { arrayValue: { values: value.map(encode) } };
  return { mapValue: { fields: encodeFields(value) } };
}

function encodeFields(value: object): Record<string, FirestoreValue> {
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, encode(v)]));
}

/** Write a game straight to the Firestore emulator, bypassing security rules */
export async function seedTvGame(gameId: string, game: object): Promise<void> {
  const projectId = 'demo-old-heck';
  const response = await fetch(
    `http://${FIRESTORE_HOST}/v1/projects/${projectId}/databases/(default)/documents/games/${gameId}`,
    {
      method: 'PATCH',
      headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: encodeFields(game) }),
    }
  );
  if (!response.ok) throw new Error(`Seeding failed: ${await response.text()}`);
}
