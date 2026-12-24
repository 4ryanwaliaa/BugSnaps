import { body, HttpError, replyError, server } from "@/lib/endpointradar/server";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { SIGN_IN_PLACES, SIGN_IN_STEPS } from "@/lib/signin-steps";

/*
 * Adds one to a daily total at endpointRadar/signInSteps/{YYYY-MM-DD}/{place}/
 * {step}, a branch only the server can read or write. Both labels must be on
 * the fixed lists, so nothing a visitor typed can be stored. The caller's
 * address is only held in memory, to stop one network from inflating the count.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    if (!rateLimit(`signin-steps:${clientKey(request)}`, 40, 10 * 60_000).allowed) return new Response(null, { status: 429 });
    const { place, step } = await body(request, 256);
    if (!SIGN_IN_PLACES.some((known) => known === place) || !SIGN_IN_STEPS.some((known) => known === step)) throw new HttpError(400, "Unknown step.");
    const day = new Date().toISOString().slice(0, 10);
    await server().db.ref(`signInSteps/${day}/${place}/${step}`).transaction((count: unknown) => (typeof count === "number" ? count : 0) + 1);
    return new Response(null, { status: 204 });
  } catch (error) {
    return replyError(error);
  }
}
