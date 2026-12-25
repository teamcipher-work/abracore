import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  linkWithCredential,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithCustomToken,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
  type Auth,
  type Unsubscribe,
  type User,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey:
    import.meta.env.NEXT_PUBLIC_FIREBASE_API_KEY ||
    import.meta.env.VITE_FIREBASE_API_KEY ||
    '',
  authDomain:
    import.meta.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ||
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ||
    '',
  projectId:
    import.meta.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
    import.meta.env.VITE_FIREBASE_PROJECT_ID ||
    '',
  storageBucket:
    import.meta.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ||
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ||
    '',
  messagingSenderId:
    import.meta.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ||
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ||
    '',
  appId:
    import.meta.env.NEXT_PUBLIC_FIREBASE_APP_ID ||
    import.meta.env.VITE_FIREBASE_APP_ID ||
    '',
};

export function isFirebaseClientConfigured(): boolean {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId);
}

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;

export function getFirebaseApp(): FirebaseApp {
  if (!isFirebaseClientConfigured()) {
    throw new Error(
      'Firebase client configuration is incomplete. Check NEXT_PUBLIC_FIREBASE_* environment variables.',
    );
  }
  if (cachedApp) return cachedApp;
  cachedApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  return cachedApp;
}

export function getFirebaseAuth(): Auth {
  if (cachedAuth) return cachedAuth;
  cachedAuth = getAuth(getFirebaseApp());
  return cachedAuth;
}

export async function loginWithEmail(email: string, password: string) {
  const auth = getFirebaseAuth();
  return signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function registerWithEmail(email: string, password: string, displayName?: string) {
  const auth = getFirebaseAuth();
  const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const trimmedName = displayName?.trim();
  if (trimmedName) {
    await updateProfile(credential.user, { displayName: trimmedName });
  }
  return credential;
}

export async function completeGoogleSignupProfile(
  user: User,
  displayName: string,
  password: string,
) {
  const trimmedName = displayName.trim();
  if (trimmedName && trimmedName !== user.displayName) {
    await updateProfile(user, { displayName: trimmedName });
  }
  const hasPasswordProvider = user.providerData.some((p) => p.providerId === 'password');
  if (!hasPasswordProvider && user.email) {
    const emailCred = EmailAuthProvider.credential(user.email, password);
    await linkWithCredential(user, emailCred);
  }
}

export async function loginWithCustomToken(customToken: string) {
  const auth = getFirebaseAuth();
  return signInWithCustomToken(auth, customToken);
}

export async function loginWithGoogle() {
  const auth = getFirebaseAuth();
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    return await signInWithPopup(auth, provider);
  } catch (err) {
    if (
      err &&
      typeof err === 'object' &&
      'code' in err &&
      (err as { code: string }).code === 'auth/popup-blocked'
    ) {
      await signInWithRedirect(auth, provider);
      return null;
    }
    throw err;
  }
}

export async function resolveGoogleRedirect() {
  if (!isFirebaseClientConfigured()) return null;
  const auth = getFirebaseAuth();
  return getRedirectResult(auth);
}

export async function logoutAdmin() {
  await Promise.allSettled([
    fetch('/api/auth/session', { method: 'DELETE', credentials: 'include' }),
    fetch('/api/admin/auth/session', { method: 'DELETE', credentials: 'include' }),
  ]);
  if (!isFirebaseClientConfigured()) return;
  const auth = getFirebaseAuth();
  await signOut(auth);
}

export async function sendAdminPasswordReset(email: string) {
  const auth = getFirebaseAuth();
  await sendPasswordResetEmail(auth, email.trim());
}

export async function getIdToken(forceRefresh = false): Promise<string | null> {
  if (!isFirebaseClientConfigured()) return null;
  const auth = getFirebaseAuth();
  const user = auth.currentUser;
  if (!user) return null;
  return user.getIdToken(forceRefresh);
}

export function onFirebaseAuthChange(callback: (user: User | null) => void): Unsubscribe {
  if (!isFirebaseClientConfigured()) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(getFirebaseAuth(), callback);
}
