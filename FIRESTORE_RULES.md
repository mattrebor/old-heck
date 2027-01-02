# Firestore Security Rules

This document explains the Firestore security rules for the Old Heck application and how to deploy them.

## Security Model

### Games Collection

The security rules implement the following permissions model:

#### Read Access (Public With a Link)
- **Anyone can read a game if they know its ID** (authenticated or not)
- This allows view-only links to work without requiring authentication
- Users can share game URLs with others to view scores
- **Only owners can list games**, and only their own. A query on `games` must include `where("createdBy.uid", "==", uid)`, or it is denied

#### Create Access (Authenticated Users Only)
- Only **authenticated users** can create new games
- The `createdBy` field must match the authenticated user's UID
- Required fields are validated: `createdBy`, `setup`, `rounds`, `createdAt`, `updatedAt`, `status`
- The `status` must be either `in_progress` or `completed`

#### Update Access (Owner Only)
- Only the **game creator** can update their games
- The creator is identified by matching `createdBy.uid` with the authenticated user's UID
- **Legacy games** (created before authentication) without `createdBy` can be updated by any authenticated user
- Critical fields cannot be modified:
  - `createdBy` (prevents ownership transfer, if it exists), except to remove the email older games were saved with
  - `setup` (can only be edited before first round, when no bids entered)
  - `createdAt` (prevents tampering with creation timestamp)
- Allowed updates: `rounds`, `inProgressRound`, `currentPhase`, `biddingPhase`, `status`, `updatedAt`

#### Delete Access (Owner Only)
- Only the **game creator** can delete their games

### TV Codes

- `tvCodes/{code}`: a 4-letter code that a TV shows. TVs aren't signed in, so anyone can create one, but only with a TV ID and the current time. A code in use can't be taken by another TV until it is an hour old. Only signed-in users can look up or delete a code, one at a time. It never contains a game, because codes are short enough to try them all
- `tvs/{tvId}`: the game a TV shows. Anyone who knows the TV's random 21-character ID can read it; signed-in users who know it can change it. Nobody can list TVs

### Security Validations

The rules enforce several security constraints:

1. **Creator Validation**: When creating a game, the `createdBy.uid` must match `request.auth.uid`
2. **Email**: New games don't include one, because anyone with the link can read a game. If `createdBy.email` is sent, it must match `request.auth.token.email`
3. **Immutable Fields**: Once created, `createdBy`, `setup`, and `createdAt` cannot be changed
4. **Status Validation**: The `status` field must be either `in_progress` or `completed`
5. **Default Deny**: All other collections are denied by default

## Deploying Security Rules

### Option 1: Using Firebase CLI (Recommended)

This is the best way to deploy rules consistently across environments.

1. **Install Firebase CLI** (if not already installed):
   ```bash
   npm install -g firebase-tools
   ```

2. **Login to Firebase**:
   ```bash
   firebase login
   ```

3. **Deploy the rules**:
   ```bash
   firebase deploy --only firestore:rules
   ```

   This reads the `firestore.rules` file and deploys it to your Firebase project.

### Option 2: Manual Deployment via Firebase Console

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project
3. Navigate to **Firestore Database** → **Rules** tab
4. Copy the contents of `firestore.rules`
5. Paste into the rules editor
6. Click **Publish**

## Testing Rules Locally

You can test rules locally using the Firebase Emulator Suite:

1. **Install emulator**:
   ```bash
   firebase init emulators
   ```

2. **Start emulator**:
   ```bash
   firebase emulators:start --only firestore
   ```

3. **Run your app against the emulator** by updating the Firebase config to point to localhost.

## Multiple Environments

To deploy rules across dev/staging/production:

1. **Commit the rules file**: `firestore.rules` is checked into source control
2. **Deploy to each environment**:
   ```bash
   # For development
   firebase use dev
   firebase deploy --only firestore:rules

   # For production
   firebase use production
   firebase deploy --only firestore:rules
   ```

## Common Issues

### "Permission denied" errors
- **For reads**: Reading one game by ID always works. A query is denied unless it only asks for the signed-in user's own games
- **For creates**: User must be authenticated and include valid `createdBy` data
- **For updates/deletes**:
  - For games with `createdBy`: User must be the game owner (matching `createdBy.uid`)
  - For legacy games without `createdBy`: Any authenticated user can update
  - If you get permission errors on auto-save, check if the game has a `createdBy` field

### Rules not taking effect
- Rules can take a few seconds to propagate after deployment
- Try refreshing your browser or clearing cache
- Verify deployment succeeded in Firebase Console → Firestore → Rules

### Testing rules
Check the Firebase Console → Firestore → Rules tab for a built-in simulator to test your rules before deploying.

## Backwards Compatibility

### Legacy Games (No createdBy field)

The app supports **legacy games** created before authentication was added:

- **Type Definition**: `createdBy` is optional in the `Game` type (`createdBy?: {...}`)
- **Security Rules**: Games without `createdBy` can be updated by any authenticated user
- **Ownership Check**: The `isGameOwner()` function allows access if:
  - Game has no `createdBy` field (legacy game), OR
  - User's UID matches `createdBy.uid` (owner)
- **Validation**: The `isValidGameUpdate()` function allows updates if:
  - Game has no `createdBy` field (skip creator check), OR
  - `createdBy` field hasn't changed

This ensures **backwards compatibility** - old games continue to work while new games enforce proper ownership.

## Security Best Practices

1. **Never trust client data**: The rules validate all incoming data
2. **Principle of least privilege**: Users can only access what they need
3. **Immutable creator**: Prevents games from being hijacked by changing ownership (for games with `createdBy`)
4. **Reads by link, private writes**: Anyone with a link can view, only owners can list or modify
5. **Version control**: Keep rules in source control for audit trail
6. **Backwards compatibility**: Support legacy data structures to avoid breaking existing games

## Example Scenarios

### ✅ Allowed Operations

```javascript
// Authenticated user creates a game
createGame({
  createdBy: { uid: currentUser.uid, ... },
  setup: { players: [...], decks: 2, maxRounds: 10 },
  rounds: [],
  status: 'in_progress',
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp()
})

// Game owner updates round data
updateGame(gameId, {
  rounds: [...previousRounds, newRound],
  inProgressRound: null,
  currentPhase: 'completed',
  updatedAt: serverTimestamp()
})

// Anyone with the link reads a game
getGame(gameId)
```

### ❌ Denied Operations

```javascript
// Unauthenticated user tries to create a game
// DENIED: Not signed in

// User tries to create a game with wrong createdBy
createGame({
  createdBy: { uid: 'someone-else', ... }
})
// DENIED: createdBy.uid doesn't match request.auth.uid

// Anyone lists all games, or someone else's
getDocs(collection(db, 'games'))
// DENIED: Only your own games can be listed

// User tries to update someone else's game
// DENIED: Not the game owner

// User tries to change the creator field
updateGame(gameId, {
  createdBy: { uid: 'different-user', ... }
})
// DENIED: Cannot modify createdBy field

// User tries to change game setup after creation
updateGame(gameId, {
  setup: { players: ['different', 'players'], ... }
})
// DENIED: Cannot modify setup field
```
