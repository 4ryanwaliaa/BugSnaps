/*
 * Public profile exposure: what a stranger can pull from an email address
 * through Gravatar, the avatar service used by WordPress, GitHub comments and
 * many forums. Gravatar's public API looks profiles up by the SHA-256 of the
 * address. Only the full (owner-only) report uses this, since linking an email
 * to a name, photo and location is exactly what we don't do for strangers.
 */
import { createHash } from "node:crypto";
import type { PublicProfile } from "@/lib/email-exposure/types";

const empty = (unavailable = false): PublicProfile => ({
  found: false, displayName: null, location: null, jobTitle: null, company: null, hasAvatar: false, profileUrl: null, links: [], verifiedAccounts: [], ...(unavailable ? { unavailable } : {}),
});

const text = (value: unknown, max = 200) => (typeof value === "string" && value.trim() ? value.trim().slice(0, max) : null);
const httpsUrl = (value: unknown) => { const v = text(value, 500); return v && /^https:\/\//i.test(v) ? v : null; };

export async function gravatarProfile(email: string): Promise<PublicProfile> {
  const hash = createHash("sha256").update(email.trim().toLowerCase()).digest("hex");
  try {
    const [profile, avatar] = await Promise.all([
      fetch(`https://api.gravatar.com/v3/profiles/${hash}`, { headers: { accept: "application/json" }, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(5_000) }),
      fetch(`https://gravatar.com/avatar/${hash}?d=404&s=1`, { method: "HEAD", cache: "no-store", redirect: "manual", signal: AbortSignal.timeout(5_000) }),
    ]);
    const hasAvatar = avatar.status === 200;
    if (profile.status === 404) return { ...empty(), hasAvatar };
    if (!profile.ok) return { ...empty(true), hasAvatar };
    const data = (await profile.json()) as Record<string, unknown>;
    const links = Array.isArray(data.links) ? data.links : [];
    const accounts = Array.isArray(data.verified_accounts) ? data.verified_accounts : [];
    return {
      found: true,
      displayName: text(data.display_name),
      location: text(data.location),
      jobTitle: text(data.job_title),
      company: text(data.company),
      hasAvatar,
      profileUrl: httpsUrl(data.profile_url),
      links: links.slice(0, 20).flatMap((l: Record<string, unknown>) => { const url = httpsUrl(l?.url); return url ? [{ label: text(l?.label) ?? url, url }] : []; }),
      verifiedAccounts: accounts.slice(0, 30).flatMap((a: Record<string, unknown>) => { const url = httpsUrl(a?.url); return url ? [{ service: text(a?.service_label) ?? text(a?.service_type) ?? "Account", url }] : []; }),
    };
  } catch {
    return empty(true);
  }
}
