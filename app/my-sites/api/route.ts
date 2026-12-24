import { DoesNotResolve, runSecurityCheck } from "@/lib/domain-intel/report";
import { normalizeDomain } from "@/lib/domain-intel/dns";
import { body, HttpError, optionalUser, replyError } from "@/lib/endpointradar/server";
import { removeSite, requireRoom, savedSites, saveCheck } from "@/lib/my-sites/store";
import { clientKey, rateLimit } from "@/lib/rate-limit";

/*
 * The websites a signed-in account keeps. The check runs here, not in the
 * browser, so what gets saved is always a real result. It is the same passive
 * check as /api/security-check: public DNS, certificate logs and one ordinary
 * homepage visit, which needs no proof that the site is yours.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

async function account(request: Request): Promise<string> {
  const uid = await optionalUser(request);
  if (!uid) throw new HttpError(401, "Sign in to see your websites.");
  return uid;
}

async function domainIn(request: Request): Promise<string> {
  const { domain: raw } = await body(request, 1_024);
  const domain = typeof raw === "string" ? normalizeDomain(raw) : null;
  // A numeric last label is an IP address, not a domain anyone can own.
  if (!domain || !/[a-z]/.test(domain.split(".").pop() ?? "")) {
    throw new HttpError(400, "Enter a domain like yourcompany.com (no IP addresses or localhost).");
  }
  return domain;
}

export async function GET(request: Request) {
  try {
    return Response.json({ sites: await savedSites(await account(request)) });
  } catch (error) {
    return replyError(error);
  }
}

/** Checks a website and keeps the result. A website already kept is checked again. */
export async function POST(request: Request) {
  try {
    const uid = await account(request);
    const domain = await domainIn(request);
    for (const key of [`my-sites:${clientKey(request)}`, `my-sites:${uid}`]) {
      const quota = rateLimit(key, 6, 60_000);
      if (!quota.allowed) {
        return Response.json({ error: "That's a lot of checks at once. Try again in a minute." }, { status: 429, headers: { "Retry-After": String(quota.retryAfterSeconds) } });
      }
    }
    await requireRoom(uid, domain);
    const report = await runSecurityCheck(domain).catch((error) => {
      if (error instanceof DoesNotResolve) throw new HttpError(404, `${domain} doesn't open. Check the spelling, or try the main domain.`);
      throw new HttpError(502, `${domain} couldn't be checked just now. Nothing was changed. Try again.`);
    });
    return Response.json({ sites: await saveCheck(uid, report) });
  } catch (error) {
    return replyError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const uid = await account(request);
    return Response.json({ sites: await removeSite(uid, await domainIn(request)) });
  } catch (error) {
    return replyError(error);
  }
}
