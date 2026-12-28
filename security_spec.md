# Security Specification — Leaderboard Rules

## 1. Data Invariants
- `/leaderboard/{userId}` stores ONLY non-PII game ranking fields: `uid`, `displayName`, `bestWave`, `playerLevel`, `power`, `avatarHeroKey`, `createdAt`, `updatedAt`.
- `uid` MUST match both the `{userId}` path wildcard and `request.auth.uid`.
- Only authenticated users with verified emails (`request.auth.token.email_verified == true`) may create or update their own entry.
- `createdAt` and `uid` are immutable on update.
- Both `createdAt` (on create) and `updatedAt` (on create/update) must equal `request.time`.
- Strict `hasAll`/`hasOnly` on create and `affectedKeys().hasOnly(...)` on update block shadow fields.
- `test/connection` allows read-only connectivity check (`allow get: if true; allow write: if false;`).
- Global default-deny catch-all closes all other paths.

## 2. Dirty Dozen Payloads (Must All Return PERMISSION_DENIED)
1. Unauthenticated write to `/leaderboard/u1`.
2. Verified user `u1` creating `/leaderboard/u2` (UID spoofing).
3. Verified user `u1` setting `uid: "u2"` inside `/leaderboard/u1`.
4. Unverified email user writing `/leaderboard/u1`.
5. Shadow field injection (`isAdmin: true`) on create.
6. Shadow field injection (`extra: "hack"`) on update.
7. `displayName` exceeding 24 chars or shorter than 2 chars.
8. `bestWave` as string `"999"` or out-of-range `999999` or negative `-5`.
9. `avatarHeroKey` outside allowed hero enum.
10. Client-forged `createdAt` or `updatedAt` timestamp not equal to `request.time`.
11. Modifying immutable `uid` or `createdAt` on update.
12. Deleting another user's `/leaderboard/u2` entry or oversized document ID (>128 chars / invalid chars).
