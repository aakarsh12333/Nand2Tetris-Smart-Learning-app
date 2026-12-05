# Security Specification — Nand2Tetris Smart Learning

## 1. Data Invariants
1. **Strict Ownership & Zero PII**: `/userProgress/{userId}` stores only learning state (no email, phone, or address). Only the authenticated, email-verified user whose `request.auth.uid == userId` may `get`, `create`, `update`, or `delete` their own document.
2. **No Collection Enumeration**: `allow list` is explicitly denied (`false`) on `/userProgress/{userId}` because clients only access their own single document by UID.
3. **Strict Schema & Bounds**:
   - Exact key allowlist (`hasAll` + `hasOnly`) prevents shadow fields.
   - `uid` is immutable after create and must equal `userId` and `request.auth.uid`.
   - `createdAt` must equal `request.time` on create and remain immutable on update.
   - `updatedAt` must equal `request.time` on create and update.
   - `completedLessons` is bounded to `<= 60` items; `bookmarkedChapterIds` is bounded to `<= 4` items.
   - `activeChapterId` is either `null` or an integer between `1` and `4`.
   - `monthlyLessons` and `monthlyHours` contain strictly `['oct', 'nov', 'dec', 'jan']` bounded numbers.
   - `lastStudyDate` is a string with `.size() <= 32`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Unauthenticated Read**: `GET /userProgress/userA` with `auth == null`.
2. **Cross-User Read**: `GET /userProgress/userB` authenticated as `userA`.
3. **Collection Scrape (`list`)**: `LIST /userProgress` authenticated as `userA`.
4. **Identity Spoofing on Create**: `CREATE /userProgress/userA` with `uid: "userB"`.
5. **Unverified Email Write**: `CREATE /userProgress/userA` with `email_verified: false`.
6. **Shadow Field Injection**: `CREATE` or `UPDATE` including extra field `isAdmin: true` or `role: "admin"`.
7. **Immutable Field Tampering**: `UPDATE` attempting to change `uid` or `createdAt`.
8. **Client Timestamp Forgery**: `CREATE` or `UPDATE` passing a hardcoded past/future `updatedAt` instead of `request.time`.
9. **Path ID Poisoning**: `CREATE /userProgress/bad$id..1500chars` failing `isValidId()`.
10. **Array Exhaustion (Denial of Wallet)**: `UPDATE` sending 100 items in `completedLessons` (`> 60`) or 10 items in `bookmarkedChapterIds` (`> 4`).
11. **Value Type / Range Poisoning**: `UPDATE` setting `activeChapterId: 99`, `todayMins: -50`, or `lastStudyDate` to a 500-char string.
12. **Monthly Map Pollution**: `UPDATE` inserting an extra key `monthlyLessons: { oct: 0, nov: 0, dec: 0, jan: 0, evil: 999 }`.
