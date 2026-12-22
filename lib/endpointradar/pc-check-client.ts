import { idToken } from "@/lib/firebase-auth";
import type { CheckAllowance, CheckBlock } from "./pc-check-limits";

/*
 * The page's side of the free limit. Only a random number for the check is
 * sent, never the result.
 */

const CHECKS = "/endpointradar/api/checks";

async function call(check?: string, fresh = false): Promise<Response> {
  const token = await idToken(fresh);
  const response = await fetch(CHECKS, {
    method: check ? "POST" : "GET",
    cache: "no-store",
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(check ? { "Content-Type": "application/json" } : {}) },
    ...(check ? { body: JSON.stringify({ check }) } : {}),
  });
  return response.status === 401 && token && !fresh ? call(check, true) : response;
}

/** What is left, or null when that can't be read (the page then doesn't mention a number). */
export async function readAllowance(): Promise<CheckAllowance | null> {
  try {
    const response = await call();
    return response.ok ? ((await response.json()) as CheckAllowance) : null;
  } catch {
    return null;
  }
}

export type Spend =
  | { kind: "ok"; allowance: CheckAllowance | null }
  | { kind: "blocked"; code: CheckBlock; allowance: CheckAllowance; message: string }
  | { kind: "wait"; message: string };

/** Uses one check. If our counter is down, that is our problem: the visitor still gets the result. */
export async function spendCheck(check: string): Promise<Spend> {
  let response: Response;
  try {
    response = await call(check);
  } catch {
    return { kind: "ok", allowance: null };
  }
  const data = (await response.json().catch(() => null)) as (CheckAllowance & { code?: CheckBlock; error?: string }) | null;
  if (response.ok) return { kind: "ok", allowance: data };
  if (response.status === 402 && data?.code) {
    return { kind: "blocked", code: data.code, allowance: { plan: data.plan, limit: data.limit, remaining: data.remaining }, message: data.error ?? "" };
  }
  if (response.status === 429) return { kind: "wait", message: data?.error ?? "Too many checks. Wait a few minutes and try again." };
  return { kind: "ok", allowance: null };
}
