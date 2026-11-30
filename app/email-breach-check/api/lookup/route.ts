import { NextResponse } from "next/server";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { summarize } from "@/lib/email-exposure/advice";
import { domainFacts, normalizeEmail } from "@/lib/email-exposure/email-facts";
import { HibpError, breachesFor } from "@/lib/email-exposure/hibp";
import type { LookupResult } from "@/lib/email-exposure/types";

/*
 * Public breach lookup: any address, no sign-in. Returns only what Have I Been
 * Pwned shows publicly (breach names, dates, kinds of data), plus the domain's
 * public DNS facts. The address is not logged or stored; it is sent to HIBP for
 * the search and its domain to Cloudflare DNS.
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
    const [breaches, domain] = await Promise.all([breachesFor(email), domainFacts(email).catch(() => null)]);
    const result: LookupResult = {
      email,
      checkedAt: new Date().toISOString(),
      breaches,
      summary: summarize(breaches),
      domain,
      source: { name: "Have I Been Pwned", url: "https://haveibeenpwned.com" },
    };
    return NextResponse.json(result, { headers: NO_STORE });
  } catch (error) {
    if (error instanceof HibpError) return fail(error.status, error.message, error.retryAfter ? { "Retry-After": String(error.retryAfter) } : {});
    return fail(500, "The check couldn't be completed. Nothing was stored.");
  }
}
