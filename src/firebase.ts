import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  browserLocalPersistence,
  getAuth,
  getRedirectResult,
  setPersistence,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type UserCredential,
} from 'firebase/auth';
import {
  getFirestore,
  serverTimestamp,
  type FieldValue,
  type Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || '(default)');
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function formatFirestoreErrorMessage(
  error: unknown,
  operationType: OperationType,
  path: string | null
): string {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.warn('Firestore sync warning:', JSON.stringify(errInfo));
  return errInfo.error;
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const msg = formatFirestoreErrorMessage(error, operationType, path);
  throw new Error(msg);
}

export function formatFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';
  const rawMessage = error instanceof Error ? error.message : String(error);

  if (code.includes('unauthorized-domain') || rawMessage.includes('unauthorized-domain')) {
    const host = typeof window !== 'undefined' ? window.location.hostname : 'this host';
    return `Domain "${host}" is not authorized in Firebase Console → Authentication → Settings → Authorized domains. Add "${host}" there, or use Local Study Mode below.`;
  }
  if (code.includes('popup-closed-by-user') || code.includes('cancelled-popup-request')) {
    return 'Google sign-in popup was closed before completing. Please try again.';
  }
  if (code.includes('popup-blocked')) {
    return 'Your browser blocked the sign-in popup. Allow popups for this site or try again for redirect sign-in.';
  }
  if (code.includes('network-request-failed')) {
    return 'Network error while contacting Google Sign-In. Check your internet connection or use Local Study Mode below.';
  }
  if (code.includes('operation-not-allowed')) {
    return 'Google Sign-In provider is not enabled in Firebase Authentication Console.';
  }
  return rawMessage || 'Unable to sign in with Google.';
}

/**
 * Signs in with Google using popup first, automatically falling back to
 * redirect on mobile WebViews or strict popup-blocked environments.
 */
export async function signInWithGoogle(): Promise<UserCredential | null> {
  try {
    await setPersistence(auth, browserLocalPersistence);
  } catch {
    // Continue even if IndexedDB/local persistence is restricted (e.g. private browsing)
  }

  try {
    return await signInWithPopup(auth, googleProvider);
  } catch (err) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code)
        : '';

    if (
      code === 'auth/popup-blocked' ||
      code === 'auth/operation-not-supported-in-this-browser'
    ) {
      await signInWithRedirect(auth, googleProvider);
      return null;
    }
    throw err;
  }
}

export async function completeRedirectSignIn(): Promise<UserCredential | null> {
  return getRedirectResult(auth);
}

export async function signOutUser() {
  return signOut(auth);
}

export interface MonthlyMap {
  oct: number;
  nov: number;
  dec: number;
  jan: number;
}

export interface UserProgressDoc {
  uid: string;
  activeChapterId: number | null;
  completedLessons: string[];
  bookmarkedChapterIds: number[];
  todayMins: number;
  dailyGoalMins: number;
  weeklyStudyMins: number;
  monthlyLessons: MonthlyMap;
  monthlyHours: MonthlyMap;
  lastStudyDate: string;
  simulationsRun: number;
  createdAt: Timestamp | FieldValue;
  updatedAt: Timestamp | FieldValue;
}

export function createEmptyProgress(uid: string): UserProgressDoc {
  return {
    uid,
    activeChapterId: null,
    completedLessons: [],
    bookmarkedChapterIds: [],
    todayMins: 0,
    dailyGoalMins: 45,
    weeklyStudyMins: 0,
    monthlyLessons: { oct: 0, nov: 0, dec: 0, jan: 0 },
    monthlyHours: { oct: 0, nov: 0, dec: 0, jan: 0 },
    lastStudyDate: '',
    simulationsRun: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
}

export function getCurrentMonthBucket(): keyof MonthlyMap {
  const monthIdx = new Date().getMonth(); // 0=Jan ... 11=Dec
  if (monthIdx === 9) return 'oct';
  if (monthIdx === 10) return 'nov';
  if (monthIdx === 11) return 'dec';
  return 'jan';
}

export function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}
