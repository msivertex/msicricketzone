import { initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  getAuth,
  GoogleAuthProvider,
  setPersistence,
} from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  initializeFirestore,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const effectiveFirebaseConfig = {
  ...firebaseConfig,
  authDomain: import.meta.env.PROD
    ? 'msicricketzone.vercel.app'
    : firebaseConfig.authDomain,
};

const app = initializeApp(effectiveFirebaseConfig);
export const db = initializeFirestore(
  app,
  { ignoreUndefinedProperties: true },
  effectiveFirebaseConfig.firestoreDatabaseId
);
export const auth = getAuth(app);
export const firebaseProjectId = effectiveFirebaseConfig.projectId;
export const firebaseAuthDomain = effectiveFirebaseConfig.authDomain;

export const authPersistenceReady: Promise<void> = setPersistence(
  auth,
  browserLocalPersistence
).catch((err) => {
  // Some restricted webviews/iframes reject localStorage persistence; fall back silently to SDK default.
  console.warn('Auth persistence fallback:', err);
});

export function createGoogleProvider(): GoogleAuthProvider {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  return provider;
}

export const googleProvider = createGoogleProvider();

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

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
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
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Firestore client is offline. Check Firebase configuration.');
      return false;
    }
    // Permission denied on default-deny test path confirms server reachability
    return true;
  }
}

void testConnection();
