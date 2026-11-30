/*
 * Who may see a full report, decided on the server.
 *
 * 1. Identity: the caller's Firebase ID token (the same sign-in as MyPentest,
 *    project mypentest-bugsnaps), verified against Google's public keys. Only a
 *    token whose email is verified counts: Google sign-in proves a Gmail
 *    address; email-and-password accounts must click the verification link.
 *    The report is built for `identity.email` and nothing else, so no request
 *    can ask for someone else's address.
 *
 * 2. Premium: a separate Email Breach Check pass (plan id "email_exposure",
 *    30 days), sold and recorded by the MyPentest engine, which owns billing.
 *    It is an add-on: buying it never changes the account's MyPentest plan.
 *    The engine reports it in GET /api/billing as
 *    `addons.email_exposure.expires_at`, read here with the caller's own token.
 *    See docs/email-exposure/engine.md for the contract.
 */
import { getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { firebaseConfig } from "@/lib/firebase-auth";
import type { AccessState } from "@/lib/email-exposure/types";

export class AccessError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

function auth() {
  const app = getApps().find((a) => a.name === "email-exposure") ?? initializeApp({ projectId: firebaseConfig.projectId }, "email-exposure");
  return getAuth(app);
}

export function bearer(request: Request): string {
  const match = /^Bearer ([A-Za-z0-9._-]{20,4096})$/.exec(request.headers.get("authorization") ?? "");
  if (!match) throw new AccessError(401, "Sign in to see your full report.");
  return match[1];
}

export async function verifiedIdentity(token: string): Promise<{ uid: string; email: string; emailVerified: boolean }> {
  try {
    const identity = await auth().verifyIdToken(token);
    if (!identity.email) throw new AccessError(403, "This sign-in has no email address. Sign in with Google or with your email.");
    return { uid: identity.uid, email: identity.email.toLowerCase(), emailVerified: identity.email_verified === true };
  } catch (error) {
    if (error instanceof AccessError) throw error;
    throw new AccessError(401, "Your sign-in has expired. Sign in again.");
  }
}

function engineUrl(): string | null {
  const raw = process.env.MYPENTEST_ENGINE_URL?.trim();
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && !(url.protocol === "http:" && process.env.NODE_ENV !== "production")) return null;
    return url.href.endsWith("/") ? url.href : `${url.href}/`;
  } catch {
    return null;
  }
}

type Pass = { known: false } | { known: true; expiresAt: string | null };

/** The account's Email Breach Check pass, as the engine reports it. */
async function currentPass(token: string): Promise<Pass> {
  const engine = engineUrl();
  if (!engine) return { known: false };
  try {
    const response = await fetch(new URL("api/billing", engine), { headers: { authorization: `Bearer ${token}` }, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8_000) });
    if (!response.ok) return { known: false };
    const data = (await response.json()) as { addons?: { email_exposure?: { expires_at?: unknown } | null } };
    // The engine leaves `addons` out when it couldn't read them: that is
    // "unknown", not "never bought", so the user isn't told to pay again.
    const record = data.addons?.email_exposure;
    if (!record || typeof record !== "object" || !("expires_at" in record)) return { known: false };
    const expires = record.expires_at;
    return { known: true, expiresAt: typeof expires === "string" && !Number.isNaN(Date.parse(expires)) ? expires : null };
  } catch {
    return { known: false };
  }
}

export async function accessFor(request: Request): Promise<AccessState & { token: string }> {
  const token = bearer(request);
  const identity = await verifiedIdentity(token);
  if (!identity.emailVerified) {
    return { token, email: identity.email, emailVerified: false, premium: false, expiresAt: null, reason: "Verify your email address first. Open the verification link we sent when you created your account." };
  }
  // Local development only: lets the full report be exercised without paying.
  if (process.env.NODE_ENV !== "production" && process.env.EMAIL_EXPOSURE_DEV_PREMIUM === "true") {
    return { token, email: identity.email, emailVerified: true, premium: true, expiresAt: null, reason: null };
  }
  const pass = await currentPass(token);
  if (!pass.known) {
    return { token, email: identity.email, emailVerified: true, premium: false, expiresAt: null, reason: "We couldn't check your Email Breach Check pass right now. Try again in a minute." };
  }
  const premium = pass.expiresAt !== null && Date.parse(pass.expiresAt) > Date.now();
  return {
    token, email: identity.email, emailVerified: true, premium, expiresAt: pass.expiresAt,
    reason: premium ? null : pass.expiresAt ? "Your Email Breach Check pass has ended. Renew it to open your report again." : "The full report needs an Email Breach Check pass.",
  };
}
