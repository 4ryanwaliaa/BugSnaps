import { digest, HttpError, server } from "@/lib/endpointradar/server";
import type { SecurityCheckReport } from "@/lib/domain-intel/report";
import { compareCheck } from "@/lib/my-sites/compare";
import { MAX_SITES, type SavedSite } from "@/lib/my-sites/types";

/*
 * The websites an account keeps, under endpointRadar/savedSites/{hashed
 * account}/{hashed domain}. That branch is readable and writable by the server
 * only, so there is no client access to protect with new database rules.
 */
type Stored = Record<string, SavedSite> | null;

const branch = (uid: string) => server().db.ref(`savedSites/${digest(uid)}`);
const keyOf = (domain: string) => digest(domain).slice(0, 32);

/** The database drops empty lists and nulls, so put them back. */
function restore({ change, ...site }: SavedSite): SavedSite {
  return {
    ...site,
    issues: site.issues ?? [],
    change: change ? { ...change, fixed: change.fixed ?? [], added: change.added ?? [], unsure: change.unsure ?? [] } : null,
  };
}

const list = (stored: Stored) =>
  Object.values(stored ?? {}).map(restore).sort((a, b) => b.checkedAt.localeCompare(a.checkedAt));

export async function savedSites(uid: string): Promise<SavedSite[]> {
  return list((await branch(uid).get()).val());
}

/** Says no before a lookup is spent on a site that couldn't be kept. */
export async function requireRoom(uid: string, domain: string): Promise<void> {
  const stored: Stored = (await branch(uid).get()).val();
  if (!stored?.[keyOf(domain)] && Object.keys(stored ?? {}).length >= MAX_SITES) throw full();
}

const full = () => new HttpError(409, `You can keep ${MAX_SITES} websites. Remove one to add another.`);

export async function saveCheck(uid: string, report: SecurityCheckReport): Promise<SavedSite[]> {
  const key = keyOf(report.domain);
  const result = await branch(uid).transaction((stored: Stored) => {
    const before = stored?.[key];
    if (!before && Object.keys(stored ?? {}).length >= MAX_SITES) return undefined;
    // JSON drops undefined, which the database refuses.
    return JSON.parse(JSON.stringify({ ...stored, [key]: compareCheck(report, before ? restore(before) : null) }));
  });
  if (!result.committed) throw full();
  return list(result.snapshot.val());
}

export async function removeSite(uid: string, domain: string): Promise<SavedSite[]> {
  await server().db.ref(`savedSites/${digest(uid)}/${keyOf(domain)}`).remove();
  return savedSites(uid);
}
