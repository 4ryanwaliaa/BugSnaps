/*
 * Has this password appeared in a breach? Browser only, using HIBP's Pwned
 * Passwords range API (k-anonymity): the password is hashed with SHA-1 here,
 * only the first 5 hex characters of the hash are sent, and the matching is
 * done locally against the ~800+ suffixes that come back (padded responses, so
 * the response size doesn't hint at the prefix either). The password and its
 * full hash never leave the page.
 */
export type PasswordCheck = { status: "found"; count: number } | { status: "not-found" } | { status: "error"; message: string };

export async function checkPassword(password: string): Promise<PasswordCheck> {
  if (!password) return { status: "error", message: "Type a password to check." };
  try {
    const digest = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(password));
    const hash = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
    const prefix = hash.slice(0, 5);
    const suffix = hash.slice(5);
    const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
      headers: { "Add-Padding": "true" },
      credentials: "omit",
      referrerPolicy: "no-referrer",
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) return { status: "error", message: "The password service didn't answer. Try again." };
    const body = await response.text();
    for (const line of body.split("\n")) {
      const [candidate, count] = line.trim().split(":");
      if (candidate === suffix) {
        const n = Number(count);
        return n > 0 ? { status: "found", count: n } : { status: "not-found" };
      }
    }
    return { status: "not-found" };
  } catch {
    return { status: "error", message: "The check couldn't run. Check your connection and try again." };
  }
}
