# Security Specification — MSI Cricket Zone

## 1. Data Invariants
1. **Owner-Only PII & Workspace Isolation**: Every user document (`/users/{userId}`) and all nested subcollections (`/teams`, `/players`, `/matches`) can only be read, created, updated, or deleted by the authenticated owner whose `request.auth.uid == userId` and whose email is verified (`request.auth.token.email_verified == true`).
2. **Parent Existence (Master Gate)**: Teams, players, and matches cannot be created unless the parent `/users/{userId}` document already exists (`exists(...)`), and `ownerId` must strictly equal `request.auth.uid`.
3. **Immutable Identity & Timestamps**: `uid`, `id`, `ownerId`, and `createdAt` cannot be modified after creation. All `createdAt` and `updatedAt` timestamps must match `request.time`.
4. **Terminal State Locking**: Once a match reaches `status == 'completed'`, it cannot be mutated via `update` (only deleted explicitly by the owner).
5. **Bounded Strings & Collections**: All IDs match `^[a-zA-Z0-9_\\-]+$` and `<= 128` chars; all strings have strict `.size()` bounds; `teams` and `innings` arrays are strictly bounded (`teams.size() == 2`, `innings.size() <= 2`).

## 2. Dirty Dozen Attack Vectors (Expected: PERMISSION_DENIED)
1. Unauthenticated read or write on `/users/{userId}`.
2. Cross-user read (`get` or `list`) on another user's `/users/{otherUid}/matches`.
3. Identity spoofing on create: writing `ownerId: "victim_uid"` under `/users/{attackerUid}/matches/{id}`.
4. Unverified email write (`email_verified == false`).
5. Shadow field injection (`isAdmin: true`, `proTier: true`) in `UserProfile`, `Team`, `Player`, or `Match`.
6. Client-forged `createdAt` or `updatedAt` timestamp not equal to `request.time`.
7. Mutating `ownerId` or `createdAt` during an `update`.
8. Oversized ID poisoning (`1500`-char document ID or invalid regex characters).
9. Oversized string DoS (`title` > 150 chars or `photoUrl` > 500 chars).
10. Updating a `completed` match back to `live` (terminal state bypass).
11. Invalid `oversLimit` (e.g. `-5` or `999`) or `playersPerSide` (`> 11`).
12. Creating a match without a parent `/users/{userId}` profile document.
