/**
 * How many browser PC checks are free. The API, the page and every place that
 * mentions the limit read it from here. The command checker and the example
 * have no limit.
 */
export const GUEST_CHECKS = 1;
export const FREE_CHECKS_PER_MONTH = 3;

export type CheckPlan = "guest" | "free" | "paid";

/** What the page knows about the visitor's allowance. */
export interface CheckAllowance {
  plan: CheckPlan;
  /** null: no limit. */
  limit: number | null;
  remaining: number | null;
}

/** Why a check needs one more step. */
export type CheckBlock = "sign_in" | "upgrade";
