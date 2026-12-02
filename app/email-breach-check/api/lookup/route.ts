import { NextResponse } from "next/server";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { summarize } from "@/lib/email-exposure/advice";
import { domainFacts, normalizeEmail } from "@/lib/email-exposure/email-facts";
import { BreachLookupError, LEAKCHECK_SOURCE, emailHash, lookupBreaches } from "@/lib/email-exposure/leakcheck";
import type { LookupResult } from "@/lib/email-exposure/types";

/*
 * Public breach lookup: any address, no sign-in. Returns breach names, dates and
 * the kinds of data exposed, minus sensitive sites (adult, dating), plus the
 * domain's public DNS facts. The address is not logged or stored; LeakCheck gets
 * only a truncated SHA-256 hash of it, and Cloudflare DNS gets its domain.
 *
 * POST so the address never lands in a URL, access log or browser history.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 20;

const NO_STORE = { "Cache-Control": "no-store, private" };
const fail = (status: number, error: string, headers: Record<string, string> = {}) => NextResponse.json({ error }, { status, headers: { ...NO_STORE, ...headers } });

export async function POST(request: Request) {
  const ip = clientKey(request);
  for (const [key, limit, windowMs] of [[`exposure:min:${ip}`, 6, 60_000], [`exposure:hour:${ip}`, 40, 3_600_000]] as const) {
    const quota = rateLimit(key, limit, windowMs);
    if (!quota.allowed) return fail(429, "You've run a lot of checks. Wait a little, then try again.", { "Retry-After": String(quota.retryAfterSeconds) });
  }

  if (Number(request.headers.get("content-length")) > 2_048) return fail(413, "That request is too large.");
  let email: string | null = null;
  try {
    const body = (await request.json()) as { email?: unknown };
    email = normalizeEmail(body?.email);
  } catch {
    return fail(400, "Send the email address as JSON.");
  }
  if (!email) return fail(400, "Enter a complete email address, like name@example.com.");

  try {
    const [found, domain] = await Promise.all([lookupBreaches(email), domainFacts(email).catch(() => null)]);
    const result: LookupResult = {
      email,
      checkedAt: new Date().toISOString(),
      breaches: found.breaches,
      summary: summarize(found.breaches, found.accountData),
      domain,
      source: { ...LEAKCHECK_SOURCE },
      hiddenSensitive: found.hiddenSensitive,
      queriedHash: emailHash(email),
    };
    return NextResponse.json(result, { headers: NO_STORE });
  } catch (error) {
    if (error instanceof BreachLookupError) return fail(error.status, error.message, error.retryAfter ? { "Retry-After": String(error.retryAfter) } : {});
    return fail(500, "The check couldn't be completed. Nothing was stored.");
  }
}
