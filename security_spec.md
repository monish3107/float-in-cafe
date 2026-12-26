# Float-In Cafe — Firestore Security Specification

## 1. Data Invariants
1. Default-deny catch-all at the root of `/databases/{database}/documents`.
2. `/siteConfig/main` is publicly readable (`get` only — no arbitrary `list` scraping) because it contains the café's public website menu, gallery metadata, and public business details.
3. Only a verified admin (`isAdmin()` — either verified bootstrap owner email `monksays3@gmail.com` with `email_verified == true`, OR an existing `/admins/{request.auth.uid}` document with `email_verified == true`) may create, update, or delete `/siteConfig/{configId}`.
4. `configId` must pass `isValidId()` (`^[a-zA-Z0-9_\-]+$`, max 128 chars) and strictly equal `'main'`.
5. Every `create` and `update` on `/siteConfig/main` validates schema structure, key allowlist (`hasAll` + `hasOnly`), bounded string lengths, bounded array sizes (no unbounded arrays / base64 blobs), `version >= 1`, `updatedAt == request.time`, and `updatedBy == request.auth.uid`.
6. `/admins/{adminUid}` contains email PII, so `get` is strictly restricted to the matching owner UID (`request.auth.uid == adminUid`) or `isAdmin()`. `list` is restricted strictly to `isAdmin()` or own document (`resource.data.uid == request.auth.uid`). Self-promotion is impossible.

## 2. Adversarial "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. Unauthenticated write to `/siteConfig/main`.
2. Signed-in non-admin user attempts `setDoc` / `updateDoc` on `/siteConfig/main`.
3. Spoofed admin email with `email_verified: false` attempts write on `/siteConfig/main`.
4. Admin sends shadow/ghost field (`{ ...valid, isOwner: true }`) on `/siteConfig/main`.
5. Admin writes oversized `highlightsHeading` (> 120 chars) on `/siteConfig/main`.
6. Admin writes `menuItems` array with 300 entries (> 250 max).
7. Admin writes client-forged `updatedAt` timestamp (`updatedAt !== request.time`).
8. Admin writes mismatched `updatedBy` UID (`updatedBy !== request.auth.uid`).
9. Attacker injects 1.5KB junk `configId` path variable on `/siteConfig/{junk}`.
10. Signed-in non-admin reads `/admins/{otherUid}` (PII check).
11. Signed-in non-admin writes `/admins/{ownUid}` to self-assign `role: "admin"`.
12. Unauthenticated user attempts `list` on `/admins`.
