/**
 * Daily totals of how sign-in goes: how often the form is shown, which button
 * is used, and whether it works. A total names nobody: no account, address,
 * page address or cookie is sent or kept. Without this, "nobody signs in" can't
 * be told apart from "sign-in is broken".
 */
export const SIGN_IN_PLACES = ["mypentest", "phishlens", "endpointradar", "pc_check", "my_sites", "plans"] as const;
export type SignInPlace = (typeof SIGN_IN_PLACES)[number];

/** Firebase's own error codes that we count by name. Anything else is "other". */
const FAILURES = [
  "popup-closed-by-user", "popup-blocked", "cancelled-popup-request", "network-request-failed",
  "unauthorized-domain", "operation-not-allowed", "account-exists-with-different-credential", "invalid-credential",
  "email-already-in-use", "weak-password", "invalid-email", "too-many-requests", "user-disabled", "internal-error", "other",
] as const;

export const SIGN_IN_STEPS = ["shown", "google", "github", "email", "done", ...FAILURES.map((code) => `failed_${code}` as const)] as const;
export type SignInStep = (typeof SIGN_IN_STEPS)[number];

export function countSignIn(place: SignInPlace, step: SignInStep): void {
  try {
    const data = JSON.stringify({ place, step });
    // A successful sign-in can replace the page, so the request must outlive it.
    void fetch("/api/signin-steps", { method: "POST", body: data, headers: { "content-type": "application/json" }, credentials: "omit", keepalive: true }).catch(() => undefined);
  } catch {
    // Only a counter.
  }
}

export function countSignInFailure(place: SignInPlace, error: unknown): void {
  const code = ((error as { code?: string } | null)?.code ?? "").replace(/^auth\//, "");
  const known = FAILURES.find((failure) => failure === code) ?? "other";
  countSignIn(place, `failed_${known}`);
}
