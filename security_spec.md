# Fach Movers & Logistics — Firestore Security Specification

## 1. Data Invariants
1. **Owner Isolation (PII Protection)**: Customer profiles (`/users/{userId}`), saved quotes (`/quotes/{quoteId}`), bookings (`/bookings/{bookingId}`), and inventory items (`/bookings/{bookingId}/items/{itemId}`) contain PII (`email`, `phone`, `originArea`, `destinationArea`). Non-admin users may only read, query, create, or update records where `userId == request.auth.uid`.
2. **Master Gate on Subcollections**: Every read or write on `/bookings/{bookingId}/items/{itemId}` verifies via `get()` that the parent booking exists and belongs to `request.auth.uid` (or the caller is an admin).
3. **Immutable Ownership & Creation Timestamps**: `userId`/`uid` and `createdAt` can never be reassigned after creation. `createdAt == request.time` on create and `updatedAt == request.time` on every write.
4. **Terminal State Locking**: Once a booking reaches `completed` or `cancelled`, non-admin users cannot mutate it.
5. **Action-Based Updates & Strict Keys**: Every write runs `isValid[Entity](incoming())` checking exact allowed/required keys (`hasAll` + `hasOnly`), string `.size()` limits, bounded numeric ranges, and regex ID guards.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Identity Spoofing on Booking Create**: Attacker sends `userId: "victim-uid"` while authenticated as `"attacker-uid"` -> `PERMISSION_DENIED`.
2. **Shadow Field Injection on Booking Create**: Attacker adds `isAdmin: true` or `freeMove: true` to payload -> `PERMISSION_DENIED` (`hasOnly` blocks unknown fields).
3. **Privilege Escalation on User Profile**: User adds `role: "admin"` to `/users/{uid}` -> `PERMISSION_DENIED`.
4. **Cross-User Booking Read / Scrape**: Authenticated user queries `collection(db, 'bookings')` without `where('userId', '==', uid)` -> `PERMISSION_DENIED` (query enforcer on `allow list`).
5. **State Shortcutting on Booking Create**: Attacker creates booking with `status: "completed"` -> `PERMISSION_DENIED`.
6. **Terminal State Tampering**: Attacker updates a `cancelled` or `completed` booking back to `confirmed` -> `PERMISSION_DENIED`.
7. **System Field Hijack**: Non-admin user updates `crewLeadName`, `vehiclePlate`, or `estimatedTotalKes` on an existing booking -> `PERMISSION_DENIED` (`affectedKeys().hasOnly(...)`).
8. **ID Poisoning**: Attacker creates `/bookings/${'a'.repeat(500)}` or `/bookings/bad$id!` -> `PERMISSION_DENIED` (`isValidId`).
9. **Resource Exhaustion (1MB String)**: Attacker injects 10,000-char string in `specialInstructions` -> `PERMISSION_DENIED` (`.size() <= 600`).
10. **Unbounded Array Injection**: Attacker puts 50 entries in `quotes.extraServices` -> `PERMISSION_DENIED` (`size() <= 8`).
11. **Unverified Email Spoofing**: Token has admin email string with `email_verified: false` -> `PERMISSION_DENIED`.
12. **Orphaned / Cross-Tenant Inventory Item**: Attacker writes to `/bookings/{victimBookingId}/items/{itemId}` with `userId: attackerUid` -> `PERMISSION_DENIED` (Master Gate checks parent `booking.userId`).
