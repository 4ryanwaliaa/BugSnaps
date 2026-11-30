import { NextResponse } from "next/server";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { AccessError, accessFor } from "@/lib/email-exposure/access";
import { actionPlan, summarize } from "@/lib/email-exposure/advice";
import { domainFacts } from "@/lib/email-exposure/email-facts";
import { HibpError, detailedBreachesFor, pastesFor } from "@/lib/email-exposure/hibp";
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
  if (error instanceof AccessError || error instanceof HibpError) return fail(error.status, error.message);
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
    const [breaches, pastes, profile, domain] = await Promise.all([
      detailedBreachesFor(email),
      pastesFor(email),
      gravatarProfile(email),
      domainFacts(email).catch(() => null),
    ]);

    const extra: ActionItem[] = [];
    if (profile.found && (profile.location || profile.links.length || profile.verifiedAccounts.length)) {
      extra.push({ id: "gravatar", priority: "soon", title: "Review what your public Gravatar profile shows", detail: "Anyone with your email address can look up this profile. Remove your location, links or accounts you don't want tied to your email at gravatar.com.", because: [] });
    }
    if (pastes.pastes?.length) {
      extra.push({ id: "pastes", priority: "soon", title: "Change passwords for anything that may have been in the pasted lists", detail: "Pastes are dumps of data posted publicly, often lists of email-and-password pairs. If you don't know which account a paste came from, change the password on your email account first, then your most important accounts.", because: [] });
    }

    const report: FullReport = {
      email,
      checkedAt: new Date().toISOString(),
      breaches,
      summary: summarize(breaches),
      domain,
      source: { name: "Have I Been Pwned", url: "https://haveibeenpwned.com" },
      pastes: pastes.pastes,
      pastesNote: pastes.note,
      profile,
      actions: actionPlan(breaches, extra),
    };
    return NextResponse.json({ access, report }, { headers: NO_STORE });
  } catch (error) {
    return handle(error);
  }
}
