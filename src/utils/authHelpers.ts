import {
  getRedirectResult,
  signInWithPopup,
  signInWithRedirect,
  User,
} from 'firebase/auth';
import {
  auth,
  authPersistenceReady,
  createGoogleProvider,
  firebaseProjectId,
} from '../firebase';

export interface AuthErrorState {
  code: string;
  domain: string;
  projectId: string;
  rawMessage: string;
}

export type GoogleSignInOutcome =
  | { method: 'popup'; user: User }
  | { method: 'redirect' };

const REDIRECT_ATTEMPT_KEY = 'msi_auth_redirect_attempted';

export function isInIframe(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function getCurrentHostDomain(): string {
  try {
    return window.location.hostname || window.location.host || 'unknown-domain';
  } catch {
    return 'unknown-domain';
  }
}

export function extractAuthError(err: unknown): AuthErrorState {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code ?? '')
      : '';
  const rawMessage = err instanceof Error ? err.message : String(err);

  return {
    code,
    domain: getCurrentHostDomain(),
    projectId: firebaseProjectId,
    rawMessage,
  };
}

export function clearRedirectAttemptFlag(): void {
  try {
    sessionStorage.removeItem(REDIRECT_ATTEMPT_KEY);
  } catch {
    // ignore storage restrictions
  }
}

function hasAttemptedRedirect(): boolean {
  try {
    return sessionStorage.getItem(REDIRECT_ATTEMPT_KEY) === '1';
  } catch {
    return false;
  }
}

function markRedirectAttempted(): void {
  try {
    sessionStorage.setItem(REDIRECT_ATTEMPT_KEY, '1');
  } catch {
    // ignore storage restrictions
  }
}

/**
 * Smart Google Sign-In flow:
 * - Always requests `prompt: 'select_account'` so users can choose from all Google accounts on the device.
 * - Uses `signInWithPopup` first for reliability in desktop Chrome and iframe previews.
 * - Falls back to `signInWithRedirect` on standalone windows when popups are blocked or unsupported (single-shot guarded).
 * - Never redirects on `auth/unauthorized-domain` so the UI immediately surfaces the domain to allowlist.
 */
export async function signInWithGoogleSmart(
  mode: 'auto' | 'popup' | 'redirect' = 'auto'
): Promise<GoogleSignInOutcome> {
  await authPersistenceReady;
  const provider = createGoogleProvider();

  if (mode === 'redirect') {
    markRedirectAttempted();
    await signInWithRedirect(auth, provider);
    return { method: 'redirect' };
  }

  try {
    const credential = await signInWithPopup(auth, provider);
    clearRedirectAttemptFlag();
    return { method: 'popup', user: credential.user };
  } catch (err) {
    const info = extractAuthError(err);

    // Never redirect on unauthorized domain — redirect fails with the exact same error.
    if (info.code === 'auth/unauthorized-domain') {
      throw err;
    }

    const popupUnavailable =
      info.code === 'auth/popup-blocked' ||
      info.code === 'auth/operation-not-supported-in-this-environment' ||
      info.rawMessage.includes('popup-blocked');

    if (
      mode === 'auto' &&
      popupUnavailable &&
      !isInIframe() &&
      !hasAttemptedRedirect()
    ) {
      markRedirectAttempted();
      await signInWithRedirect(auth, provider);
      return { method: 'redirect' };
    }

    throw err;
  }
}

/**
 * Checks for a returning Google redirect sign-in result on app startup.
 * Always clears the single-shot redirect guard so subsequent sign-ins work cleanly.
 */
export async function checkGoogleRedirectResult(): Promise<{
  user: User | null;
  error: AuthErrorState | null;
}> {
  await authPersistenceReady;
  try {
    const result = await getRedirectResult(auth);
    clearRedirectAttemptFlag();
    return { user: result?.user ?? null, error: null };
  } catch (err) {
    clearRedirectAttemptFlag();
    return { user: null, error: extractAuthError(err) };
  }
}
