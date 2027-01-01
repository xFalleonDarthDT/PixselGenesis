# Security Specification — Leaderboard & Private Cloud Save Rules

## 1. Data Invariants
- `/leaderboard/{userId}` stores ONLY non-PII game ranking fields: `uid`, `displayName`, `bestWave`, `playerLevel`, `power`, `avatarHeroKey`, `createdAt`, `updatedAt`.
- `/saves/{userId}` is strictly owner-private (`request.auth.uid == userId && isVerified()`) with NO `list` access (`allow list: if false` / denied by catch-all). Stores full game state maps (`heroes`, `pets`, `items`, `questsClaimed`, `questProgress`) and numeric stats (`version`, `clientUpdatedAt`, `playerLevel`, `playerXp`, `rubies`, `diamonds`, `gold`, `snowflakes`, `wave`, `bestWave`, `pityEpic`, `pityLegendary`, `guildLevel`, `guildXp`, `claimedDay`, `nextClaimAt`).
- `uid` MUST match both the `{userId}` path wildcard and `request.auth.uid`.
- Only authenticated users with verified emails (`request.auth.token.email_verified == true`) may read `/saves/{userId}` or create/update their own entries.
- `createdAt` and `uid` are immutable on update.
- Both `createdAt` (on create) and `updatedAt` (on create/update) must equal `request.time`.
- Strict `hasAll`/`hasOnly` on create and `affectedKeys().hasOnly(...)` on update block shadow fields.
- `test/connection` allows read-only connectivity check (`allow get: if true; allow write: if false;`).
- `/supportThreads/{userId}` and `/supportThreads/{userId}/messages/{messageId}` store support messages isolated to the verified thread owner (`request.auth.uid == userId`) and the verified admin (`xdarthwaider@gmail.com`).
- Global default-deny catch-all closes all other paths.

## 2. Dirty Dozen Payloads (Must All Return PERMISSION_DENIED)
1. Unauthenticated read or write to `/saves/u1` or write to `/leaderboard/u1`.
2. Verified user `u1` reading or writing `/saves/u2` (owner-only isolation breach).
3. Verified user `u1` creating `/leaderboard/u1` or `/saves/u1` with `uid: "u2"` inside document data.
4. Unverified email user writing `/leaderboard/u1` or `/saves/u1`.
5. Running a collection query (`list`) on `/saves`.
6. Shadow field injection (`isAdmin: true` or `extra: "hack"`) on create or update in `/leaderboard/{userId}` or `/saves/{userId}`.
7. `displayName` exceeding 24 chars or shorter than 2 chars.
8. Out-of-range or wrong-type numbers (`bestWave` > 100000, `gold` negative, `wave` as string).
9. Unbounded or wrong-type maps (`heroes` as string/list or `heroes.size() > 64`).
10. Client-forged `createdAt` or `updatedAt` timestamp not equal to `request.time`.
11. Modifying immutable `uid` or `createdAt` on update.
12. Deleting another user's `/leaderboard/u2` or `/saves/u2` document or oversized document ID (>128 chars / invalid chars).
