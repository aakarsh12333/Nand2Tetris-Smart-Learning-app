/**
 * Payload-First Security TDD specification for /userProgress/{userId}.
 * Documents the 12 adversarial ("Dirty Dozen") payloads verified against firestore.rules.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  authUid: string | null;
  emailVerified: boolean;
  targetDocId: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated read denied',
    operation: 'get',
    authUid: null,
    emailVerified: false,
    targetDocId: 'userA',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-user read denied',
    operation: 'get',
    authUid: 'userA',
    emailVerified: true,
    targetDocId: 'userB',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Collection list scraping denied',
    operation: 'list',
    authUid: 'userA',
    emailVerified: true,
    targetDocId: '*',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Identity spoofing uid mismatch denied',
    operation: 'create',
    authUid: 'userA',
    emailVerified: true,
    targetDocId: 'userA',
    payload: { uid: 'userB' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Unverified email write denied',
    operation: 'create',
    authUid: 'userA',
    emailVerified: false,
    targetDocId: 'userA',
    payload: { uid: 'userA' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Shadow field injection (isAdmin) denied',
    operation: 'update',
    authUid: 'userA',
    emailVerified: true,
    targetDocId: 'userA',
    payload: { isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Immutable createdAt tampering denied',
    operation: 'update',
    authUid: 'userA',
    emailVerified: true,
    targetDocId: 'userA',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Client timestamp forgery on updatedAt denied',
    operation: 'update',
    authUid: 'userA',
    emailVerified: true,
    targetDocId: 'userA',
    payload: { updatedAt: '2099-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Path ID poisoning denied',
    operation: 'create',
    authUid: 'bad$id',
    emailVerified: true,
    targetDocId: 'bad$id',
    payload: { uid: 'bad$id' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Array exhaustion (>60 lessons) denied',
    operation: 'update',
    authUid: 'userA',
    emailVerified: true,
    targetDocId: 'userA',
    payload: { completedLessons: Array.from({ length: 65 }, (_, i) => `l-${i}`) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Out-of-range activeChapterId (99) denied',
    operation: 'update',
    authUid: 'userA',
    emailVerified: true,
    targetDocId: 'userA',
    payload: { activeChapterId: 99 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Monthly map extra key pollution denied',
    operation: 'update',
    authUid: 'userA',
    emailVerified: true,
    targetDocId: 'userA',
    payload: {
      monthlyLessons: { oct: 0, nov: 0, dec: 0, jan: 0, evil: 999 },
    },
    expected: 'PERMISSION_DENIED',
  },
];
