# Firestore Security Specification (`security_spec.md`)

## 1. Data Invariants
1. **Default-Deny Baseline**: Every path not explicitly matched under `/databases/{database}/documents` is rejected (`allow read, write: if false;`).
2. **Owner-Isolated PII**: `/users/{userId}` holds `email` and `rollNumber` and is readable/writable ONLY by `request.auth.uid == userId` with `request.auth.token.email_verified == true`. Collection listing on `/users` is forbidden.
3. **Master Gate**: Every subcollection under `/users/{userId}/...` requires the parent `/users/{userId}` document to exist with `data.uid == request.auth.uid` for single-document access and writes, and requires `resource.data.ownerId == request.auth.uid` on list queries.
4. **Immutable Ownership & Timestamps**: `uid` / `ownerId` and `createdAt` cannot change after creation. `createdAt == request.time` on create; `updatedAt == request.time` on create and update.
5. **Public Leaderboard Isolation**: `/leaderboard/{entryId}` exposes only non-PII fields (`displayName`, `academicTag`, `xp`, `streakDays`, `isPublic`), requires `resource.data.isPublic == true` on reads/lists, and enforces `entryId == request.auth.uid` and `ownerId == request.auth.uid` on writes.
6. **Strict Keys & Bounded Lengths**: All documents reject shadow/ghost keys via `keys().hasAll(...) && keys().hasOnly(...)` on create and `affectedKeys().hasOnly(...)` on update, and enforce `is string && size() <= MAX` and bounded array sizes.

## 2. Dirty Dozen Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Shadow Field Injection on Profile**: Create `/users/{uid}` with extra field `isAdmin: true` -> rejected by `keys().hasOnly(...)`.
2. **Cross-User Profile Read**: Signed-in user `alice` reads `/users/bob` -> rejected by `isOwner(userId)`.
3. **Collection Scrape on Users**: Signed-in user lists `/users` -> rejected (`allow list: if false;`).
4. **Unverified Email Write**: Signed-in user with `email_verified: false` attempts write to `/users/{uid}/goals/g1` -> rejected by `isVerifiedUser()`.
5. **Spoofed ownerId on Assignment**: User `alice` creates `/users/alice/assignments/a1` with `ownerId: "bob"` -> rejected by `data.ownerId == request.auth.uid`.
6. **Orphan Subcollection Write**: User creates `/users/{uid}/goals/g1` when parent `/users/{uid}` does not exist -> rejected by Master Gate `exists(/users/$(userId))`.
7. **ID Poisoning**: Write to `/users/{uid}/notes/a$bad!id` or 200-char ID -> rejected by `isValidId()`.
8. **Immutable createdAt Tamper**: Update `/users/{uid}/assignments/a1` modifying `createdAt` -> rejected by `incoming().createdAt == existing().createdAt`.
9. **Fake Client Timestamp**: Create `/users/{uid}/goals/g1` with `createdAt` != `request.time` -> rejected by `incoming().createdAt == request.time`.
10. **PII Leak on Leaderboard**: User writes `/leaderboard/{uid}` with `email: "a@b.edu"` -> rejected by `keys().hasOnly(...)`.
11. **Oversized String DoS**: User creates `/users/{uid}/chatMessages/m1` with `content` > 8000 chars -> rejected by `data.content.size() <= 8000`.
12. **Unbounded Array Injection**: User updates `/users/{uid}/workspace/summary` with 20 attendance objects (> 12) -> rejected by `data.attendance.size() <= 12`.
