import { NextResponse } from "next/server";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { AccessError, accessFor } from "@/lib/email-exposure/access";
import { actionPlan, summarize } from "@/lib/email-exposure/advice";
import { domainFacts } from "@/lib/email-exposure/email-facts";
import { BreachLookupError, LEAKCHECK_SOURCE, emailHash, lookupBreaches } from "@/lib/email-exposure/leakcheck";
import { gravatarProfile } from "@/lib/email-exposure/profile";
import type { ActionItem, FullReport } from "@/lib/email-exposure/types";

/*
 * The full report, for the signed-in owner of an address only.
 *
 * There is deliberately no way to pass an address: the report is always for
 * the verified email in the caller's own Firebase token. That one rule is what
 * stops this being used to profile someone else.
 *
 * GET  → { access }            who you are and whether the report is unlocked
 * POST → { access, report }    the report itself (premium only)
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const NO_STORE = { "Cache-Control": "no-store, private" };
const fail = (status: number, error: string, headers: Record<string, string> = {}) => NextResponse.json({ error }, { status, headers: { ...NO_STORE, ...headers } });

function limited(request: Request) {
  const quota = rateLimit(`exposure-report:${clientKey(request)}`, 20, 60_000);
  return quota.allowed ? null : fail(429, "Too many requests. Try again shortly.", { "Retry-After": String(quota.retryAfterSeconds) });
}

function handle(error: unknown) {
  if (error instanceof AccessError || error instanceof BreachLookupError) return fail(error.status, error.message);
  return fail(500, "The report couldn't be built. Nothing was stored.");
}

export async function GET(request: Request) {
  const blocked = limited(request);
  if (blocked) return blocked;
  try {
    const { token: _token, ...access } = await accessFor(request);
    void _token;
    return NextResponse.json({ access }, { headers: NO_STORE });
  } catch (error) {
    return handle(error);
  }
}

export async function POST(request: Request) {
  const blocked = limited(request);
  if (blocked) return blocked;
  try {
    const { token: _token, ...access } = await accessFor(request);
    void _token;
    if (!access.premium) return NextResponse.json({ access, error: access.reason }, { status: 402, headers: NO_STORE });

    const email = access.email;
    // The owner sees every breach, sensitive sites included.
    const [found, profile, domain] = await Promise.all([
      lookupBreaches(email, { includeSensitive: true }),
      gravatarProfile(email),
      domainFacts(email).catch(() => null),
    ]);

    const extra: ActionItem[] = [];
    if (profile.found && (profile.location || profile.links.length || profile.verifiedAccounts.length)) {
      extra.push({ id: "gravatar", priority: "soon", title: "Review what your public Gravatar profile shows", detail: "Anyone with your email address can look up this profile. Remove your location, links or accounts you don't want tied to your email at gravatar.com.", because: [] });
    }

    const breaches = found.breaches.map((b) => ({ ...b, description: "", disclosureUrl: null }));
    const report: FullReport = {
      email,
      checkedAt: new Date().toISOString(),
      breaches,
      summary: summarize(breaches, found.accountData),
      domain,
      source: { ...LEAKCHECK_SOURCE },
      hiddenSensitive: 0,
      queriedHash: emailHash(email),
      pastes: null,
      pastesNote: "Paste search isn't part of the breach database we use.",
      profile,
      actions: actionPlan(breaches, extra, found.accountData),
    };
    return NextResponse.json({ access, report }, { headers: NO_STORE });
  } catch (error) {
    return handle(error);
  }
}
