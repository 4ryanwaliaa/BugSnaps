import { clientKey, rateLimit } from "@/lib/rate-limit";
import { FREE_CHECKS_PER_MONTH, GUEST_CHECKS, type CheckAllowance, type CheckBlock } from "@/lib/endpointradar/pc-check-limits";
import { askEngineToRefresh, body, digest, HttpError, optionalUser, replyError, server } from "@/lib/endpointradar/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/*
 * Counts browser PC checks. The check itself runs in the visitor's browser and
 * nothing about their PC comes here: a request carries a random number for the
 * check and, when signed in, their token.
 *
 * Because the check runs in the browser, someone who edits the page can skip
 * the count. That is accepted: the alternative is uploading people's process
 * lists, and command lines can contain passwords.
 *
 * Stored under endpointRadar/, which only the server can read or write:
 *   browserChecks/{hashed account}/{YYYY-MM}  {count, seen: {check: true}}
 *   browserStats/{YYYY-MM-DD}/{kind}          daily totals, no account or address
 */

const GUEST_COOKIE = "er_guest_checks";
const DAY = 86_400_000;

type Month = { count?: number; seen?: Record<string, true> } | null;
type Tally = "guest" | "free" | "paid" | CheckBlock;

const month = () => new Date().toISOString().slice(0, 7);
const guestAllowance = (used: number): CheckAllowance => ({ plan: "guest", limit: GUEST_CHECKS, remaining: Math.max(0, GUEST_CHECKS - used) });
const freeAllowance = (used: number): CheckAllowance => ({ plan: "free", limit: FREE_CHECKS_PER_MONTH, remaining: Math.max(0, FREE_CHECKS_PER_MONTH - used) });
const PAID: CheckAllowance = { plan: "paid", limit: null, remaining: null };

function guestUsed(request: Request): number {
  const value = /(?:^|;\s*)er_guest_checks=(\d{1,3})(?:;|$)/.exec(request.headers.get("cookie") ?? "")?.[1];
  return value ? Number(value) : 0;
}

/** Daily totals, so we can see whether people reach the limit without following anyone. Never fails a check. */
async function tally(kind: Tally) {
  try {
    const { db } = server();
    await db.ref(`browserStats/${new Date().toISOString().slice(0, 10)}/${kind}`).transaction((n: unknown) => (typeof n === "number" ? n : 0) + 1);
  } catch {
    // Only a counter.
  }
}

async function used(kind: Tally, allowance: CheckAllowance, init?: ResponseInit) {
  await tally(kind);
  return Response.json(allowance, init);
}

async function blocked(code: CheckBlock, allowance: CheckAllowance, error: string) {
  await tally(code);
  return Response.json({ ...allowance, code, error }, { status: 402 });
}

/** How many checks are left, without using one. */
export async function GET(request: Request) {
  try {
    const uid = await optionalUser(request);
    if (!uid) return Response.json(guestAllowance(guestUsed(request)));
    const { db, entitled } = server();
    if (await entitled(uid)) return Response.json(PAID);
    const count = (await db.ref(`browserChecks/${digest(uid)}/${month()}/count`).get()).val();
    return Response.json(freeAllowance(typeof count === "number" ? count : 0));
  } catch (error) {
    return replyError(error);
  }
}

/** Uses one check. The page calls it after it has read a result, so a failed paste costs nothing. */
export async function POST(request: Request) {
  try {
    const throttle = rateLimit(`er-checks:${clientKey(request)}`, 30, 10 * 60_000);
    if (!throttle.allowed) {
      return Response.json({ error: "Too many checks from this network. Wait a few minutes and try again." }, { status: 429, headers: { "Retry-After": String(throttle.retryAfterSeconds) } });
    }
    const check = (await body(request, 1_024)).check;
    if (typeof check !== "string" || !/^[a-f0-9-]{36}$/.test(check)) throw new HttpError(400, "Reload the page and try again.");

    const uid = await optionalUser(request);
    if (!uid) {
      const before = guestUsed(request);
      if (before >= GUEST_CHECKS) {
        return await blocked("sign_in", guestAllowance(before), "You've used the check that works without an account.");
      }
      // Cookies can be cleared, so one network also gets a daily ceiling. It is
      // higher than one because offices and phone networks share an address.
      if (!rateLimit(`er-guest:${clientKey(request)}`, 5, DAY).allowed) {
        return await blocked("sign_in", guestAllowance(GUEST_CHECKS), "Checks without an account are used up on your network for today.");
      }
      return await used("guest", guestAllowance(before + 1), {
        headers: { "Set-Cookie": `${GUEST_COOKIE}=${before + 1}; Path=/endpointradar; Max-Age=${30 * 86_400}; HttpOnly; Secure; SameSite=Lax` },
      });
    }

    const { db, entitled } = server();
    if (await entitled(uid)) return await used("paid", PAID);

    let repeat = false;
    let count = 0;
    const result = await db.ref(`browserChecks/${digest(uid)}/${month()}`).transaction((current: Month) => {
      count = current?.count ?? 0;
      repeat = current?.seen?.[check] === true;
      if (repeat) return current;
      if (count >= FREE_CHECKS_PER_MONTH) return undefined;
      count += 1;
      return { count, seen: { ...current?.seen, [check]: true } };
    });
    if (result.committed) return repeat ? Response.json(freeAllowance(count)) : await used("free", freeAllowance(count));

    // At the limit. A plan that looks lapsed here may have been renewed at the
    // provider since; asking takes a moment, so it only happens now.
    if (await askEngineToRefresh(uid, request) && await entitled(uid)) return await used("paid", PAID);
    return await blocked("upgrade", freeAllowance(FREE_CHECKS_PER_MONTH), `You've used your ${FREE_CHECKS_PER_MONTH} free checks this month.`);
  } catch (error) {
    return replyError(error);
  }
}
