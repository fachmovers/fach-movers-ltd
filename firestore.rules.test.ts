/**
 * Firestore Security Rules Test Specification — Dirty Dozen Adversarial Payloads
 * Run against Firebase Emulator Suite when validating rules locally.
 */
export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: string;
  operation: 'create' | 'update' | 'get' | 'list';
  expected: 'PERMISSION_DENIED';
  description: string;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Identity Spoofing on Booking Create',
    collection: 'bookings',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'User authenticated as attacker-uid sets userId to victim-uid.',
  },
  {
    id: 2,
    name: 'Shadow Field Injection',
    collection: 'bookings',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Payload includes undeclared field freeMove: true.',
  },
  {
    id: 3,
    name: 'Privilege Escalation on User Profile',
    collection: 'users',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Payload attempts to set role: "admin" on /users/{uid}.',
  },
  {
    id: 4,
    name: 'Unscoped Collection List Scrape',
    collection: 'bookings',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    description: 'Non-admin lists bookings without where("userId", "==", auth.uid).',
  },
  {
    id: 5,
    name: 'State Shortcutting on Booking Create',
    collection: 'bookings',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Customer creates booking directly in status "completed".',
  },
  {
    id: 6,
    name: 'Terminal State Tampering',
    collection: 'bookings',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Customer attempts to revert a "cancelled" booking to "confirmed".',
  },
  {
    id: 7,
    name: 'System Field Hijack',
    collection: 'bookings',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Non-admin customer updates crewLeadName or estimatedTotalKes.',
  },
  {
    id: 8,
    name: 'ID Poisoning',
    collection: 'bookings',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Document ID exceeds 128 chars or contains disallowed symbols.',
  },
  {
    id: 9,
    name: 'Resource Exhaustion String',
    collection: 'bookings',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'specialInstructions exceeds 600 character bound.',
  },
  {
    id: 10,
    name: 'Unbounded Array Injection',
    collection: 'quotes',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'extraServices contains > 8 items or unapproved service strings.',
  },
  {
    id: 11,
    name: 'Unverified Admin Email Spoof',
    collection: 'bookings',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    description: 'Token carries admin email with email_verified: false.',
  },
  {
    id: 12,
    name: 'Cross-Tenant Inventory Item Write',
    collection: 'bookings/{victimBookingId}/items',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Attacker attempts to add an item under a booking owned by another user.',
  },
];
