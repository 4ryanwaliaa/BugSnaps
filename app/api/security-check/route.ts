import { NextRequest, NextResponse } from "next/server";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { normalizeDomain } from "@/lib/domain-intel/dns";
import { DoesNotResolve, runSecurityCheck, type SecurityCheckReport } from "@/lib/domain-intel/report";

/*
 * GET /api/security-check?domain=example.com - the instant, no-sign-up check.
 *
 * Passive only: public DNS, Certificate Transparency logs, and one ordinary
 * homepage visit (see lib/domain-intel/web.ts). It runs on this serverless
 * function in a few seconds, so it costs no scanner compute at all; the
 * MyPentest engine is only involved once someone starts a full scan.
 *
 * One lookup fans out to ~40 DNS queries, a CT search and three HTTP requests,
 * so it is rate limited per client, and identical lookups within ten minutes
 * are answered from memory instead of being repeated.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const RATE_LIMIT = 6;
const RATE_WINDOW_MS = 60_000;
const CACHE_TTL_MS = 10 * 60_000;
const MAX_CACHE = 300;
const NO_STORE = { "Cache-Control": "no-store, private", "X-Robots-Tag": "noindex" };

const cache = new Map<string, { at: number; report: SecurityCheckReport }>();

export async function GET(request: NextRequest) {
  const quota = rateLimit(`security-check:${clientKey(request)}`, RATE_LIMIT, RATE_WINDOW_MS);
  if (!quota.allowed) {
    return NextResponse.json(
      { error: "Too many checks from this network. Try again in a minute." },
      { status: 429, headers: { ...NO_STORE, "Retry-After": String(quota.retryAfterSeconds) } },
    );
  }

  const domain = normalizeDomain(request.nextUrl.searchParams.get("domain"));
  // A numeric last label is an IP address, not a domain anyone can own.
  if (!domain || !/[a-z]/.test(domain.split(".").pop() ?? "")) {
    return NextResponse.json(
      { error: "Enter a public domain such as example.com (no IP addresses or localhost)." },
      { status: 400, headers: NO_STORE },
    );
  }

  const cached = cache.get(domain);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) {
    return NextResponse.json({ report: cached.report, cached: true }, { headers: NO_STORE });
  }

  try {
    const report = await runSecurityCheck(domain);
    if (cache.size >= MAX_CACHE) cache.delete(cache.keys().next().value as string);
    cache.set(domain, { at: Date.now(), report });
    return NextResponse.json({ report }, { headers: NO_STORE });
  } catch (error) {
    if (error instanceof DoesNotResolve) {
      return NextResponse.json(
        { error: `${domain} does not resolve. Check the spelling, or try the main domain.` },
        { status: 404, headers: NO_STORE },
      );
    }
    return NextResponse.json(
      { error: "The check could not be completed. Please try again." },
      { status: 502, headers: NO_STORE },
    );
  }
}
