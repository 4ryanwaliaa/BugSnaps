/*
 * Sign-in for MyPentest, on bugsnaps.in.
 *
 * Firebase project `mypentest-bugsnaps`: Authentication for identity, and the
 * Realtime Database for each user's private scan history (lib/mypentest/
 * history.ts). The SDK is imported on first use, so pages stay light until
 * someone actually signs in.
 *
 * The apiKey is a Firebase *Web* API key: a public project identifier that is
 * meant to ship to browsers and grants no access by itself. What protects the
 * history is database.rules.json in the scanner repository (each user reads
 * and writes only their own subtree), and what protects scanning is the engine
 * verifying the ID token this module hands it.
 *
 * Needs, in the Firebase console: bugsnaps.in and www.bugsnaps.in under
 * Authentication → Settings → Authorized domains. The CSP that lets these
 * requests through is in next.config.ts.
 */
import type { FirebaseApp } from "firebase/app";
import type { Auth, User } from "firebase/auth";

/** Where Firebase itself serves its sign-in helper. GitHub accepts only this return address. */
const FIREBASE_AUTH_DOMAIN = "mypentest-bugsnaps.firebaseapp.com";

export const firebaseConfig = {
  apiKey: "AIzaSyAozJSDdUVByXcz5BbPSdcEIDodY75Iccg",
  // On the live site the helper is served from our own address (next.config.ts),
  // so Google's window says bugsnaps.in. Google must list its /__/auth/handler
  // as a return address. Previews and local copies aren't listed there.
  authDomain: typeof window !== "undefined" && window.location.hostname === "bugsnaps.in" ? "bugsnaps.in" : FIREBASE_AUTH_DOMAIN,
  databaseURL: "https://mypentest-bugsnaps-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "mypentest-bugsnaps",
  appId: "1:603343618585:web:afe9403bb4002c5b34e088",
};

let appPromise: Promise<FirebaseApp> | null = null;
let authPromise: Promise<Auth> | null = null;
let githubAuthPromise: Promise<Auth> | null = null;
let providerPreparation: Promise<void> | null = null;

export function loadApp(): Promise<FirebaseApp> {
  appPromise ??= (async () => {
    const { initializeApp, getApps } = await import("firebase/app");
    return getApps().find((app) => app.name === "[DEFAULT]") ?? initializeApp(firebaseConfig);
  })();
  return appPromise;
}

function loadAuth(): Promise<Auth> {
  authPromise ??= (async () => {
    const [app, { getAuth, connectAuthEmulator }] = await Promise.all([
      loadApp(),
      import("firebase/auth"),
    ]);
    const auth = getAuth(app);
    // Local development only: point at the Firebase Auth emulator. Tokens it
    // issues are unsigned, so a real MyPentest engine rejects them.
    const emulator = process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR;
    if (emulator && process.env.NODE_ENV !== "production") {
      connectAuthEmulator(auth, emulator, { disableWarnings: true });
    }
    return auth;
  })();
  return authPromise;
}

/**
 * A GitHub app takes one return address, and ours is Firebase's. So GitHub signs
 * in through a second copy of the app that keeps that address, and the account
 * is then handed to the real one. It is held in memory only.
 */
function loadGitHubAuth(): Promise<Auth> {
  githubAuthPromise ??= (async () => {
    const [auth, { initializeApp }, { initializeAuth, inMemoryPersistence, browserPopupRedirectResolver }] = await Promise.all([
      loadAuth(),
      import("firebase/app"),
      import("firebase/auth"),
    ]);
    if (auth.config.authDomain === FIREBASE_AUTH_DOMAIN) return auth;
    const app = initializeApp({ ...firebaseConfig, authDomain: FIREBASE_AUTH_DOMAIN }, "github-sign-in");
    return initializeAuth(app, { persistence: inMemoryPersistence, popupRedirectResolver: browserPopupRedirectResolver });
  })().catch((error: unknown) => {
    githubAuthPromise = null;
    throw error;
  });
  return githubAuthPromise;
}

/** Resolves once Firebase has restored (or failed to restore) the session. */
export async function currentUser(): Promise<User | null> {
  const auth = await loadAuth();
  const { onAuthStateChanged } = await import("firebase/auth");
  return new Promise((resolve) => {
    const stop = onAuthStateChanged(auth, (user) => {
      stop();
      resolve(user);
    });
  });
}

/** Subscribe to sign-in changes (including sign-out in another tab). */
export async function onUser(callback: (user: User | null) => void): Promise<() => void> {
  const auth = await loadAuth();
  const { onAuthStateChanged } = await import("firebase/auth");
  return onAuthStateChanged(auth, callback);
}

/**
 * The signed-in user's ID token, for the MyPentest engine. Firebase refreshes
 * it before expiry; `force` asks for a fresh one after the engine said 401.
 */
export async function idToken(force = false): Promise<string | null> {
  const auth = await loadAuth();
  const user = auth.currentUser ?? (await currentUser());
  return user ? user.getIdToken(force) : null;
}

export async function signInEmail(email: string, password: string): Promise<User> {
  const auth = await loadAuth();
  const { signInWithEmailAndPassword } = await import("firebase/auth");
  return (await signInWithEmailAndPassword(auth, email.trim(), password)).user;
}

export async function signUpEmail(email: string, password: string): Promise<User> {
  const auth = await loadAuth();
  const { createUserWithEmailAndPassword, sendEmailVerification } = await import("firebase/auth");
  const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password);
  // Worth having, and sign-up does not wait on it.
  sendEmailVerification(user).catch(() => {});
  return user;
}

/**
 * Firebase opens its popup helper iframe before window.open. On a cold page
 * that network load can outlast the click's user activation, so prepare the
 * helper before enabling the provider buttons. The resolver's initializer is
 * internal to the Firebase SDK; fail visibly if a future version changes it
 * instead of silently reviving the first-click bug. Popup avoids redirect's
 * third-party-storage requirement on Vercel.
 */
export function prepareProviderSignIn(): Promise<void> {
  providerPreparation ??= Promise.all([
    loadAuth().then(prepareHelper),
    // GitHub's helper is on another address. If that is blocked, Google still works.
    loadGitHubAuth().then(prepareHelper).catch(() => undefined),
  ])
    .then(() => undefined)
    .catch((error: unknown) => {
      providerPreparation = null;
      throw error;
    });
  return providerPreparation;
}

async function prepareHelper(auth: Auth): Promise<void> {
  // getAuth stores an instance here; the public resolver export is its
  // constructor, which cannot itself be initialized.
  const resolver = (auth as Auth & {
    _popupRedirectResolver?: { _initialize?: (auth: Auth) => Promise<unknown> };
  })._popupRedirectResolver;
  if (typeof resolver?._initialize !== "function") {
    throw new Error("Firebase's popup sign-in helper is unavailable.");
  }
  await resolver._initialize(auth);
}

export async function signInGoogle(): Promise<User> {
  const auth = await loadAuth();
  const { GoogleAuthProvider, signInWithPopup } = await import("firebase/auth");
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  return (await signInWithPopup(auth, provider)).user;
}

/* No extra scopes: signing in needs only the public profile. */
export async function signInGitHub(): Promise<User> {
  const [auth, helper] = await Promise.all([loadAuth(), loadGitHubAuth()]);
  const { GithubAuthProvider, signInWithPopup, signOut, updateCurrentUser } = await import("firebase/auth");
  const { user } = await signInWithPopup(helper, new GithubAuthProvider());
  if (helper === auth) return user;
  await updateCurrentUser(auth, user);
  await signOut(helper);
  return auth.currentUser ?? user;
}

/**
 * Complete any Google/GitHub redirect that started before popup sign-in was
 * deployed. Once old sessions are gone, this compatibility path can be removed.
 */
export async function consumeRedirectResult(): Promise<void> {
  const auth = await loadAuth();
  const { getRedirectResult } = await import("firebase/auth");
  await getRedirectResult(auth);
}

/** Sends the confirmation link again to the signed-in address. */
export async function resendVerification(): Promise<void> {
  const user = await currentUser();
  if (!user) return;
  const { sendEmailVerification } = await import("firebase/auth");
  await sendEmailVerification(user);
}

/**
 * Whether the signed-in address is confirmed now. The confirmation happens in
 * another tab, so the account is read again and the token (which carries the
 * same fact to our API) is replaced.
 */
export async function checkVerified(): Promise<boolean> {
  const user = await currentUser();
  if (!user) return false;
  await user.reload();
  if (user.emailVerified) await user.getIdToken(true);
  return user.emailVerified;
}

export async function resetPassword(email: string): Promise<void> {
  const auth = await loadAuth();
  const { sendPasswordResetEmail } = await import("firebase/auth");
  await sendPasswordResetEmail(auth, email.trim());
}

export async function signOutUser(): Promise<void> {
  const auth = await loadAuth();
  const { signOut } = await import("firebase/auth");
  await signOut(auth);
}

/**
 * The form to offer after a failed attempt. Someone who types a new email into
 * "Sign in" is told it is incorrect, with no hint that they need an account.
 * Offered for any wrong email or password, so it reveals nothing.
 */
export function otherWayIn(error: unknown): "signin" | "signup" | undefined {
  const code = (error as { code?: string } | null)?.code ?? "";
  if (["auth/invalid-credential", "auth/wrong-password", "auth/user-not-found"].includes(code)) return "signup";
  return code === "auth/email-already-in-use" ? "signin" : undefined;
}

/**
 * Error codes to sentences a person can act on. Wrong password, unknown email
 * and "invalid credential" read the same on purpose: telling them apart would
 * let anyone test which addresses have accounts (account enumeration).
 */
export function friendlyError(error: unknown): string {
  const code = (error as { code?: string } | null)?.code ?? "";
  const messages: Record<string, string> = {
    "auth/invalid-credential": "Email or password is incorrect.",
    "auth/wrong-password": "Email or password is incorrect.",
    "auth/user-not-found": "Email or password is incorrect.",
    "auth/invalid-email": "That doesn't look like an email address.",
    "auth/missing-password": "Enter your password.",
    "auth/weak-password": "Use at least 8 characters for your password.",
    "auth/email-already-in-use": "That email already has an account.",
    "auth/too-many-requests": "Too many attempts. Wait a minute and try again.",
    "auth/user-disabled": "This account has been disabled.",
    "auth/network-request-failed": "Couldn't reach the sign-in service. Check your connection.",
    "auth/popup-closed-by-user": "The sign-in window was closed before signing in.",
    "auth/cancelled-popup-request": "The sign-in window was closed before signing in.",
    "auth/user-cancelled": "Sign-in was cancelled. You can try again.",
    "auth/popup-blocked": "Your browser blocked the sign-in window. Allow pop-ups for this site.",
    "auth/account-exists-with-different-credential":
      "This email already signs in another way. Use Google or your email and password instead.",
    "auth/unauthorized-domain": "Sign-in isn't enabled for this address yet.",
    "auth/operation-not-allowed": "This sign-in method is switched off.",
  };
  return messages[code] ?? "Something went wrong. Please try again.";
}
