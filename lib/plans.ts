/*
 * Pricing and plans - the ONE place the site gets them.
 *
 * The live catalog is in the Firebase Realtime Database at plans/{id}: public
 * to read, writable only from the Firebase console or CLI. It is loaded from
 * plans.json in the scanner repository:
 *
 *   firebase database:set /plans plans.json
 *
 * The MyPentest engine reads the same records to enforce each plan's limits
 * and to price Razorpay orders, so changing a price or a limit is one edit in
 * the database - not a deploy of either the site or the engine.
 *
 * `getPlans()` reads the catalog on the server (cached for five minutes).
 * FALLBACK_PLANS mirror plans.json and are used only when the database can't be
 * read, so a pricing page is never empty. No page states a price or a limit of
 * its own; they all render from here.
 */
import { firebaseConfig } from "@/lib/firebase-auth";
import type { PlanLimits as EnginePlan, Severity } from "@/lib/mypentest/types";
import { SEVERITIES } from "@/lib/mypentest/types";

export type ExportFormat = "json" | "md" | "html" | "sarif" | "pdf";
export const EXPORT_FORMATS: ExportFormat[] = ["json", "md", "html", "sarif", "pdf"];
export type Cycle = "monthly" | "yearly";

/**
 * Public international list prices in US cents, shown to visitors outside
 * India. The engine owns the amount actually charged (its PayPal price
 * table); in the app, its prices replace these.
 */
export const INTERNATIONAL_USD_CENTS: Record<string, number> = { plus: 499, operator: 1499, unlock: 299, monthly: 999 };

/**
 * Email Breach Check full report: its own 30-day pass, separate from the
 * MyPentest plans so buying it never replaces a pentest plan. The engine owns
 * the charge (plan id below in plans.json) and records it as an add-on
 * entitlement (docs/email-exposure/engine.md). It does not renew on its own.
 */
export const EMAIL_EXPOSURE_PLAN_ID = "email_exposure";
export const EMAIL_EXPOSURE_PRICE_INR = 9_900;
export const EMAIL_EXPOSURE_PERIOD_DAYS = 30;
export const INTERNATIONAL_PLUS_USD_CENTS = INTERNATIONAL_USD_CENTS.plus;

/** Unlocking one free report's hidden findings: ₹299 (paise). The engine owns the charge. */
export const UNLOCK_PRICE_INR = 29_900;

/**
 * Which checkout a visitor is shown: "in" is Razorpay in INR, "intl" is
 * PayPal in USD. Detected on the server (lib/region.ts); it only picks what
 * is displayed, never what is charged.
 */
export type Region = "in" | "intl";

export interface Plan {
  id: string;
  order: number;
  title: string;
  description: string;
  /** Price per period in the currency's smallest unit (paise). 0 is free. */
  price: number;
  /** Price for a year, paid at once (paise); 0 when not sold yearly. */
  yearlyPrice: number;
  currency: string;
  periodDays: number;
  /** Scans per rolling `scanWindowDays`; null is unlimited. */
  scans: number | null;
  scanWindowDays: number;
  concurrentScans: number;
  /** The finding severities reports show in full. The rest are counted only. */
  severities: Severity[];
  targetsPerScan: number;
  crawlPages: number;
  scanHours: number;
  manualTesting: boolean;
  /** Finished scans are saved to the account's history. */
  history: boolean;
  /** Download formats; "pdf" is the report page's print-to-PDF. */
  exports: ExportFormat[];
  perks: string[];
  highlight: boolean;
  public: boolean;
  lifetimeScans: boolean;
  scanPack: boolean;
  /** A monthly subscription with a free trial, renewed by Razorpay or PayPal. */
  subscription?: boolean;
}

/**
 * The engine's own ceilings (MAX_SCAN_TARGETS, MAX_CRAWL_PAGES in the
 * scanner's web/app.py). A plan set to one has no plan cap on that count;
 * only the scan's time limit bounds it.
 */
export const ENGINE_MAX_TARGETS = 10_000;
export const ENGINE_MAX_PAGES = 50_000;

/** Mirrors plans.json. Used only when the database can't be read. */
export const FALLBACK_PLANS: Plan[] = [
  {
    "id": "free",
    "order": 0,
    "title": "Free",
    "description": "One free automated pentest of a site you own, with limited URL testing and discovery.",
    "price": 0,
    "currency": "INR",
    "periodDays": 30,
    "scans": 1,
    "scanWindowDays": 30,
    "concurrentScans": 1,
    "severities": [
      "medium",
      "low"
    ],
    "targetsPerScan": 200,
    "crawlPages": 500,
    "scanHours": 1,
    "manualTesting": false,
    "history": false,
    "perks": [
      "Passive and safe-active testing",
      "Evidence, CVSS and remediation for every finding shown",
      "Optional email summary on completion"
    ],
    "yearlyPrice": 0,
    "exports": ["json", "md", "html", "sarif", "pdf"],
    "highlight": false,
    "public": true,
    "lifetimeScans": true,
    "scanPack": false
  },
  {
    "id": "starter",
    "order": 1,
    "title": "Strike",
    "description": "One full pentest with nothing held back: every check, every finding including critical, and a PDF report. Pay once, no monthly plan.",
    "price": 39900,
    "currency": "INR",
    "periodDays": 30,
    "scans": 1,
    "scanWindowDays": 30,
    "concurrentScans": 1,
    "severities": [
      "critical",
      "high",
      "medium",
      "low",
      "info"
    ],
    "targetsPerScan": 300,
    "crawlPages": 50000,
    "scanHours": 1,
    "manualTesting": false,
    "history": false,
    "perks": [
      "Everything Operator shows, for one scan",
      "Full attack-chain analysis, critical findings included",
      "PDF, HTML, Markdown, JSON and SARIF downloads"
    ],
    "yearlyPrice": 0,
    "exports": [
      "json",
      "md",
      "html",
      "sarif",
      "pdf"
    ],
    "highlight": false,
    "public": false,
    "lifetimeScans": false,
    "scanPack": false
  },
  {
    "id": "plus",
    "order": 2,
    "title": "Plus",
    "description": "Two full pentests with every finding shown, critical included. Buy it after a free scan and it unlocks that report too.",
    "price": 49900,
    "currency": "INR",
    "periodDays": 30,
    "scans": 2,
    "scanWindowDays": 30,
    "concurrentScans": 2,
    "severities": [
      "critical",
      "high",
      "medium",
      "low",
      "info"
    ],
    "targetsPerScan": 10000,
    "crawlPages": 50000,
    "scanHours": 1,
    "manualTesting": false,
    "history": false,
    "perks": [
      "Unused scans carry over when you buy another pack",
      "No subscription, no automatic charge",
      "Priority support for paid users"
    ],
    "yearlyPrice": 0,
    "exports": [
      "json",
      "md",
      "html",
      "sarif",
      "pdf"
    ],
    "highlight": true,
    "public": true,
    "lifetimeScans": true,
    "scanPack": true
  },
  {
    "id": "pro",
    "order": 3,
    "title": "Operator",
    "description": "Every finding at every severity, including critical, with PDF reports you can hand to clients.",
    "price": 199900,
    "currency": "INR",
    "periodDays": 30,
    "scans": 15,
    "scanWindowDays": 30,
    "concurrentScans": 2,
    "severities": [
      "critical",
      "high",
      "medium",
      "low",
      "info"
    ],
    "targetsPerScan": 10000,
    "crawlPages": 50000,
    "scanHours": 1,
    "manualTesting": false,
    "history": false,
    "perks": [
      "Everything in Hunter",
      "Full attack-chain analysis, critical findings included",
      "Priority premium support"
    ],
    "yearlyPrice": 0,
    "exports": [
      "json",
      "md",
      "html",
      "sarif",
      "pdf"
    ],
    "highlight": false,
    "public": false,
    "lifetimeScans": false,
    "scanPack": false
  },
  {
    "id": "operator",
    "order": 3,
    "title": "Operator",
    "description": "Ten full pentests for teams that ship often: test every release and retest every fix. Also unlocks the free report you just ran.",
    "price": 149900,
    "currency": "INR",
    "periodDays": 30,
    "scans": 10,
    "scanWindowDays": 30,
    "concurrentScans": 2,
    "severities": ["critical", "high", "medium", "low", "info"],
    "targetsPerScan": 10000,
    "crawlPages": 50000,
    "scanHours": 1,
    "manualTesting": false,
    "history": false,
    "perks": [
      "Retest after every fix without counting the cost",
      "No subscription, no automatic charge",
      "Priority support for paid users"
    ],
    "yearlyPrice": 0,
    "exports": ["json", "md", "html", "sarif", "pdf"],
    "highlight": false,
    "public": true,
    "lifetimeScans": true,
    "scanPack": true
  }
];

/* ── Reading the catalog ─────────────────────────────────────── */

const num = (value: unknown, fallback: number) =>
  typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : fallback;
const str = (value: unknown, fallback: string) => (typeof value === "string" && value.trim() ? value.trim() : fallback);
const list = (value: unknown): unknown[] | null =>
  Array.isArray(value) ? value : value && typeof value === "object" ? Object.values(value) : null;

/** One plans/{id} record over its fallback (or a blank base), defensively. */
function planFrom(id: string, raw: Record<string, unknown>, base?: Plan): Plan {
  const fallback: Plan = base ?? {
    ...FALLBACK_PLANS[0],
    id,
    title: id.charAt(0).toUpperCase() + id.slice(1),
    description: "",
    perks: [],
    highlight: false,
  };
  const severities = list(raw.severities)?.filter((s): s is Severity => SEVERITIES.includes(s as Severity));
  const exports =
    raw.exports === "none"
      ? (id === "free" ? fallback.exports : [])
      : list(raw.exports)?.filter((f): f is ExportFormat => EXPORT_FORMATS.includes(f as ExportFormat));
  const perks = list(raw.perks)?.filter((p): p is string => typeof p === "string" && p.trim().length > 0);
  return {
    id,
    public: typeof raw.public === "boolean" ? raw.public : fallback.public,
    lifetimeScans: raw.lifetimeScans === true,
    scanPack: raw.scanPack === true,
    order: num(raw.order, fallback.order),
    title: str(raw.title, fallback.title),
    description: str(raw.description, fallback.description),
    price: Math.round(num(raw.price, fallback.price)),
    yearlyPrice: Math.round(num(raw.yearlyPrice, fallback.yearlyPrice)),
    currency: str(raw.currency, fallback.currency),
    periodDays: num(raw.periodDays, fallback.periodDays),
    scans: raw.scans === "unlimited" ? null : "scans" in raw ? num(raw.scans, 1) : fallback.scans,
    scanWindowDays: num(raw.scanWindowDays, fallback.scanWindowDays),
    concurrentScans: num(raw.concurrentScans, fallback.concurrentScans),
    severities: severities?.length ? SEVERITIES.filter((s) => severities.includes(s)) : fallback.severities,
    targetsPerScan: num(raw.targetsPerScan, fallback.targetsPerScan),
    crawlPages: num(raw.crawlPages, fallback.crawlPages),
    scanHours: num(raw.scanHours, fallback.scanHours),
    manualTesting: typeof raw.manualTesting === "boolean" ? raw.manualTesting : fallback.manualTesting,
    history: false,
    exports: exports && exports.length ? EXPORT_FORMATS.filter((f) => exports.includes(f)) : fallback.exports,
    perks: perks ?? fallback.perks,
    highlight: typeof raw.highlight === "boolean" ? raw.highlight : fallback.highlight,
  };
}

/** The catalog from the database, or the fallback. Server-side; cached 5 minutes. */
export async function getPlans(): Promise<Plan[]> {
  try {
    const response = await fetch(`${firebaseConfig.databaseURL}/plans.json`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(5000),
    });
    if (response.ok) {
      const raw = (await response.json()) as Record<string, unknown> | null;
      if (raw && typeof raw === "object" && Object.keys(raw).length) {
        const plans = Object.entries(raw)
          .filter(([id, value]) => /^[a-z0-9-]{1,32}$/.test(id) && value && typeof value === "object")
          .map(([id, value]) =>
            planFrom(id, value as Record<string, unknown>, FALLBACK_PLANS.find((p) => p.id === id)),
          );
        const free = plans.find((p) => p.id === "free");
        if (free) return [free, MONTHLY_PLAN];
      }
    }
  } catch {
    // The fallback below is the answer; a pricing page never renders empty.
  }
  return [FALLBACK_PLANS[0], MONTHLY_PLAN];
}

/**
 * A catalog plan with the engine's numbers over it. The engine enforces the
 * limits and prices the orders, so where the two differ (a catalog cached a
 * few minutes longer than the engine's) the engine is what is true.
 */
export function withEngine(plan: Plan, engine?: EnginePlan): Plan {
  if (!engine) return plan;
  return {
    ...plan,
    title: engine.title || plan.title,
    price: engine.price,
    yearlyPrice: engine.yearly_price,
    currency: engine.currency,
    periodDays: engine.period_days,
    scans: engine.max_scans,
    lifetimeScans: engine.lifetime_scans,
    scanPack: engine.scan_pack,
    targetsPerScan: engine.max_targets_per_scan,
    crawlPages: engine.max_crawl_pages,
    scanHours: engine.scan_deadline_seconds / 3600,
    scanWindowDays: engine.scan_window_days,
    concurrentScans: engine.max_concurrent_scans,
    severities: SEVERITIES.filter((s) => engine.severities.includes(s)),
    history: false,
    exports: engine.exports.length ? EXPORT_FORMATS.filter((f) => engine.exports.includes(f)) : plan.exports,
  };
}

export function freePlan(plans: Plan[]): Plan {
  return plans.find((p) => p.price === 0) ?? FALLBACK_PLANS[0];
}

/* ── Describing a plan ───────────────────────────────────────── */

export function formatPrice(price: number, currency = "INR"): string {
  if (price === 0) return "Free";
  const amount = price / 100;
  if (currency === "INR") {
    return `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: amount % 1 ? 2 : 0 })}`;
  }
  if (currency === "USD") return `US$${amount.toFixed(amount % 1 ? 2 : 0)}`;
  return `${currency} ${amount.toLocaleString("en", { maximumFractionDigits: 2 })}`;
}

export function periodLabel(days: number): string {
  return days === 30 ? "month" : days === 365 ? "year" : `${days} days`;
}

/**
 * A plan that is one scan, paid once (Strike): its price is per scan, not per
 * month, and it is described that way everywhere.
 */
export function isSingleScan(plan: Pick<Plan, "price" | "scans" | "scanWindowDays" | "periodDays">): boolean {
  return plan.price > 0 && plan.scans === 1 && plan.scanWindowDays >= plan.periodDays;
}

/**
 * The engine rounds INR discounts down to rupees and USD discounts to the
 * nearest cent, with a USD 1 minimum. Orders determine the actual charge.
 */
export function discountedPrice(price: number, percent: number, currency = "INR"): number {
  if (!percent) return price;
  if (currency === "USD") return Math.max(100, Math.floor((price * (100 - percent) + 50) / 100));
  return Math.max(100, Math.floor((price * (100 - percent)) / 10_000) * 100);
}

const FORMAT_LABEL: Record<ExportFormat, string> = {
  json: "JSON",
  md: "Markdown",
  html: "HTML",
  sarif: "SARIF",
  pdf: "PDF",
};

/** "Download reports as JSON, Markdown, HTML and SARIF" - or what the plan lacks. */
export function exportsLabel(exports: ExportFormat[]): string {
  if (!exports.length) return "Read reports in the app";
  const files = exports.filter((f) => f !== "pdf").map((f) => FORMAT_LABEL[f]);
  if (exports.includes("pdf")) {
    return files.length ? `PDF reports, plus ${joinWords(files)} downloads` : "PDF reports";
  }
  return `Download reports as ${joinWords(files)}`;
}

export function historyLabel(history?: boolean): string {
  void history;
  return "Private by design: results are deleted 24 hours after the scan";
}

const LABEL: Record<Severity, string> = {
  critical: "critical",
  high: "high",
  medium: "medium",
  low: "low",
  info: "informational",
};

function joinWords(words: string[]): string {
  return words.length <= 1 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;
}

const capitalise = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** "the month" for a 30-day window, "the day" for 1, else "7 days". */
export function windowLabel(days: number): string {
  return days === 30 ? "month" : days === 1 ? "day" : days === 7 ? "week" : `${days} days`;
}

export function scansLabel(plan: { scans: number | null; scanWindowDays: number; price?: number; periodDays?: number; lifetimeScans?: boolean; scanPack?: boolean; subscription?: boolean }): string {
  if (plan.scanPack) return `${plan.scans} detailed scans per pack, no expiry`;
  if (plan.subscription) return `${plan.scans} scans a month, after a ${SUBSCRIPTION.trialDays}-day free trial with ${SUBSCRIPTION.trialScans}`;
  if (plan.lifetimeScans) return "1 free scan per account, once only";
  if (plan.scans === null) return "Unlimited scans";
  if (plan.price && plan.periodDays && isSingleScan({ ...plan, price: plan.price, periodDays: plan.periodDays })) {
    return `One full scan, to use within ${plan.periodDays} days`;
  }
  const per = plan.scanWindowDays === 30 || plan.scanWindowDays === 1 || plan.scanWindowDays === 7 ? "a" : "per";
  return `${plan.scans} scan${plan.scans === 1 ? "" : "s"} ${per} ${windowLabel(plan.scanWindowDays)}`;
}

/** "Medium and low findings in full" / "Every finding in full, critical included". */
export function reachLabel(severities: Severity[]): string {
  if (SEVERITIES.every((s) => severities.includes(s))) return "Every finding in full, critical included";
  return `${capitalise(joinWords(SEVERITIES.filter((s) => severities.includes(s)).map((s) => LABEL[s])))} findings in full`;
}

/** What a plan counts but doesn't detail, or null when it shows everything that matters. */
export function hiddenLabel(severities: Severity[]): string | null {
  const hidden = SEVERITIES.filter((s) => !severities.includes(s) && s !== "info");
  if (!hidden.length) return null;
  return `${capitalise(joinWords(hidden.map((s) => LABEL[s])))} findings counted; the 7-day trial shows them in full`;
}

function sizeLabel(plan: Plan): string {
  const urls = plan.targetsPerScan >= ENGINE_MAX_TARGETS;
  const pages = plan.crawlPages >= ENGINE_MAX_PAGES;
  if (urls && pages) return "No plan cap on URLs or discovered pages";
  if (pages) return `Up to ${plan.targetsPerScan} URLs per scan, no cap on discovered pages`;
  if (urls) return `No cap on URLs, up to ${plan.crawlPages} discovered pages per scan`;
  return `Up to ${plan.targetsPerScan} URLs and ${plan.crawlPages} discovered pages per scan`;
}

/** Every line a plan card lists, derived from the numbers so copy can't drift. */
export function planFeatures(plan: Plan): string[] {
  const hidden = hiddenLabel(plan.severities);
  return Array.from(new Set([
    plan.scanPack || plan.lifetimeScans || plan.subscription || isSingleScan(plan)
      ? scansLabel(plan)
      : `${scansLabel(plan)}, ${plan.concurrentScans > 1 ? `${plan.concurrentScans} at a time` : "one at a time"}`,
    reachLabel(plan.severities),
    ...(hidden ? [hidden] : []),
    historyLabel(plan.history),
    exportsLabel(plan.exports),
    sizeLabel(plan),
    ...(plan.manualTesting ? ["A custom manual penetration test by BugSnaps testers"] : []),
    ...plan.perks,
    ...(plan.price > 0 && !plan.perks.some((perk) => /priority.*support/i.test(perk)) ? ["Priority support for paid users"] : []),
  ]));
}

/** The cheapest paid plan that shows `severity` in full, or null. */
export function cheapestShowing(plans: Plan[], severity: Severity): Plan | null {
  return (
    plans
      .filter((p) => p.price > 0 && p.severities.includes(severity))
      .sort((a, b) => a.price - b.price || a.order - b.order)[0] ?? null
  );
}

/**
 * MyPentest Monthly, as the engine sells it (scanner web/subscriptions.py):
 * a 7-day free trial with 2 scans that show every finding, then ₹999 (Razorpay)
 * or US$9.99 (PayPal) a month for 10 scans, charged automatically until
 * cancelled. Starting the trial needs a UPI Autopay / card mandate or a PayPal
 * approval; that is what lets the provider charge on day 7. Separately, a free
 * account can still run 1 scan (medium and low findings) with no card.
 */
export const SUBSCRIPTION = {
  trialDays: 7,
  trialScans: 2,
  scansPerMonth: 10,
  inr: 99_900,
  usdCents: 999,
} as const;

export const LAUNCH_OFFER = {
  headline: `${SUBSCRIPTION.trialDays}-day free trial`,
  detail: `Start a ${SUBSCRIPTION.trialDays}-day free trial: ${SUBSCRIPTION.trialScans} scans with every finding shown, critical included. Then ₹999 / US$9.99 a month for ${SUBSCRIPTION.scansPerMonth} scans, charged automatically until you cancel. Or run 1 free scan with no card.`,
};

/** The subscription as a pricing card. */
export const MONTHLY_PLAN: Plan = {
  id: "monthly",
  order: 1,
  title: "MyPentest Monthly",
  description: `Start with a ${SUBSCRIPTION.trialDays}-day free trial (${SUBSCRIPTION.trialScans} scans). Then ${SUBSCRIPTION.scansPerMonth} full scans every month with every finding shown, charged automatically until you cancel.`,
  price: SUBSCRIPTION.inr,
  yearlyPrice: 0,
  currency: "INR",
  periodDays: 30,
  scans: SUBSCRIPTION.scansPerMonth,
  scanWindowDays: 30,
  concurrentScans: 2,
  severities: [...SEVERITIES],
  targetsPerScan: ENGINE_MAX_TARGETS,
  crawlPages: ENGINE_MAX_PAGES,
  scanHours: 1,
  manualTesting: false,
  history: false,
  exports: [...EXPORT_FORMATS],
  perks: [
    `${SUBSCRIPTION.trialDays}-day free trial with ${SUBSCRIPTION.trialScans} scans`,
    "Cancel anytime - cancel during the trial and you're never charged",
  ],
  highlight: true,
  public: true,
  lifetimeScans: false,
  scanPack: false,
  subscription: true,
};

/** Consultancy engagements are quoted per scope, never listed as a price. */
export const SERVICE_PRICING = {
  headline: "Quoted per scope",
  detail:
    "Every engagement is scoped on a free call and quoted in writing before anything starts. Retesting of fixes is included.",
  included: [
    "Free 30-minute scoping call",
    "Fixed quote in writing before you commit",
    "Retest of every fix included",
    "No surprise fees",
  ],
};

/* ── Per-tool pricing, 7-day free trials & All-Tools Bundle ──── */

export type ToolProductId = "mypentest" | "phishlens" | "endpointradar" | "myrecon";

export type ToolBillingCadence = "free" | "one-time" | "monthly";

export interface ToolPricingTier {
  id: string;
  name: string;
  badge?: string;
  cadence: ToolBillingCadence;
  cadenceLabel: string;
  inrPaise: number;
  usdCents: number;
  trialDays: number;
  trialScope: string;
  highlight?: boolean;
  features: string[];
  ctaLabel: string;
  ctaHref: string;
}

export interface ToolPricingPlan {
  productId: ToolProductId;
  productName: string;
  category: string;
  tagline: string;
  isFlagship: boolean;
  productHref: string;
  workspaceHref: string;
  cadence: ToolBillingCadence;
  cadenceLabel: string;
  /** Primary paid tier price (smallest unit) used for single-tool headline & bundle comparison. */
  inrPaise: number;
  usdCents: number;
  freeTierSummary: string;
  trialDays: 7;
  trialHeadline: string;
  trialSummary: string;
  trialLimits: string[];
  localPreviewNote: string;
  features: string[];
  tiers: ToolPricingTier[];
}

export interface AllToolsBundlePlan {
  id: "all-tools-bundle";
  name: string;
  tagline: string;
  includedProductIds: ToolProductId[];
  cadence: "monthly";
  cadenceLabel: string;
  inrPaise: number;
  usdCents: number;
  individualTotalInrPaise: number;
  individualTotalUsdCents: number;
  savingsInrPaise: number;
  savingsUsdCents: number;
  savingsPercentInr: number;
  savingsPercentUsd: number;
  trialDays: 7;
  trialHeadline: string;
  trialSummary: string;
  trialLimits: string[];
  localPreviewNote: string;
  features: string[];
}

const LOCAL_TRIAL_PREVIEW_NOTE =
  "Local 7-day trial preview stored in your browser only — no credit card required, and no live Firebase, Razorpay, or PayPal accounts are modified.";

export const TOOL_PRICING_PLANS: Record<ToolProductId, ToolPricingPlan> = {
  mypentest: {
    productId: "mypentest",
    productName: "MyPentest",
    category: "Flagship Web & API Pentesting",
    tagline: "Automated penetration testing with attack-surface discovery, 56 checks, and direct report downloads.",
    isFlagship: true,
    productHref: "/mypentest",
    workspaceHref: "/mypentest/app/new",
    cadence: "one-time",
    cadenceLabel: "One-time scan pack",
    inrPaise: 149_900,
    usdCents: 1_499,
    freeTierSummary:
      "1 free scan per account (up to 200 URLs and 500 discovered pages). Medium and low findings shown in full; critical and high unlock for ₹299 / US$2.99.",
    trialDays: 7,
    trialHeadline: "7-day MyPentest guided trial preview",
    trialSummary:
      "Preview a full-scope guided staging assessment for 1 verified domain (up to 500 URLs) with JSON, Markdown, HTML, SARIF, and PDF report downloads.",
    trialLimits: [
      "1 verified staging domain during the 7-day browser preview",
      "Up to 500 discovered URLs with 56 passive and safe-active checks",
      "Full severity breakdown and JSON, Markdown, HTML, SARIF, and PDF report downloads",
    ],
    localPreviewNote: LOCAL_TRIAL_PREVIEW_NOTE,
    features: [
      "One-time scan packs (Plus 2 scans, Operator 10 scans) with no expiry",
      "56 checks across web apps, APIs, auth, and security configuration",
      "Authenticated testing with your test accounts",
      "Direct JSON, Markdown, HTML, SARIF, and PDF report downloads",
    ],
    tiers: [
      {
        id: "mypentest-free",
        name: "Free",
        cadence: "free",
        cadenceLabel: "1 free scan / account",
        inrPaise: 0,
        usdCents: 0,
        trialDays: 0,
        trialScope: "1 free account scan (up to 200 URLs / 500 pages); unlock critical/high findings for ₹299 / US$2.99.",
        features: [
          "1 free scan per account, up to 200 URLs and 500 pages",
          "Medium and low findings in full; critical and high counted",
          "JSON, Markdown, HTML, SARIF, and PDF report downloads",
        ],
        ctaLabel: "Start free scan",
        ctaHref: "/mypentest/app/new",
      },
      {
        id: "mypentest-plus",
        name: "Plus",
        badge: "Popular pack",
        cadence: "one-time",
        cadenceLabel: "One-time · 2 scans",
        inrPaise: 49_900,
        usdCents: 499,
        trialDays: 7,
        trialScope: "2 full scans with no expiry and every severity including critical.",
        features: [
          "2 full scans with no expiry and no URL/page plan cap",
          "Critical, high, medium, low, and info findings in full",
          "Unlocks your existing free report plus PDF, HTML, MD, JSON, SARIF downloads",
        ],
        ctaLabel: "Get Plus (2 scans)",
        ctaHref: "/mypentest/app/billing?plan=plus",
      },
      {
        id: "mypentest-operator",
        name: "Operator",
        badge: "Bundle basis",
        cadence: "one-time",
        cadenceLabel: "One-time · 10 scans",
        inrPaise: 149_900,
        usdCents: 1_499,
        trialDays: 7,
        trialScope: "7-day local trial preview of Operator-grade assessment reports; paid pack grants 10 full scans with no expiry.",
        highlight: true,
        features: [
          "10 full scans with no expiry for releases and fix retesting",
          "Every finding in full, critical included, up to 2 concurrent scans",
          "Priority support for paid users and full report downloads",
        ],
        ctaLabel: "Get Operator (10 scans)",
        ctaHref: "/mypentest/app/billing?plan=operator",
      },
    ],
  },
  phishlens: {
    productId: "phishlens",
    productName: "PhishLens",
    category: "Phishing Link & Triage Security",
    tagline: "Browser-first phishing link inspection and shared team triage workflows.",
    isFlagship: false,
    productHref: "/phishing-detector",
    workspaceHref: "/phishing-detector/team",
    cadence: "monthly",
    cadenceLabel: "per month",
    inrPaise: 39_900,
    usdCents: 99,
    freeTierSummary:
      "Community browser checker is free with no account: inspect up to 100 links per batch locally and export redacted evidence.",
    trialDays: 7,
    trialHeadline: "7-day PhishLens Team Pro free trial",
    trialSummary:
      "Preview the shared team triage inbox, up to 1,000 URLs/day batch reviews, and PhishDestroy + Cloudflare DNS enrichment.",
    trialLimits: [
      "Shared team triage workspace preview (/phishing-detector/team)",
      "Batch URL review workflows up to 1,000 links/day during trial",
      "Redacted CSV and JSON phishing case exports",
    ],
    localPreviewNote: LOCAL_TRIAL_PREVIEW_NOTE,
    features: [
      "Local browser lexical, Punycode, and lookalike domain inspection",
      "Optional PhishDestroy & Cloudflare DNS signal enrichment",
      "Shared team phishing triage inbox and case status tracking",
      "Redacted evidence exports in CSV and JSON",
    ],
    tiers: [
      {
        id: "phishlens-free",
        name: "Community",
        cadence: "free",
        cadenceLabel: "Free · no account",
        inrPaise: 0,
        usdCents: 0,
        trialDays: 0,
        trialScope: "Local browser link checker for up to 100 URLs per batch.",
        features: [
          "Inspect links locally in your browser without creating an account",
          "Batch assessment for up to 100 URLs per run",
          "Redacted evidence export for incident notes",
        ],
        ctaLabel: "Open free link checker",
        ctaHref: "/phishing-detector",
      },
      {
        id: "phishlens-pro",
        name: "PhishLens Team Pro",
        badge: "7-day trial",
        cadence: "monthly",
        cadenceLabel: "per month",
        inrPaise: 39_900,
        usdCents: 99,
        trialDays: 7,
        trialScope: "7-day free trial of team triage inbox, batch CSV review, and enrichment exports.",
        highlight: true,
        features: [
          "Shared team triage inbox and disposition workflow",
          "Expanded batch review up to 1,000 URLs per day",
          "PhishDestroy & Cloudflare DNS enrichment with CSV/JSON exports",
        ],
        ctaLabel: "Open team triage",
        ctaHref: "/phishing-detector/team",
      },
    ],
  },
  endpointradar: {
    productId: "endpointradar",
    productName: "EndpointRadar (EDR)",
    category: "Windows EDR & Endpoint Posture",
    tagline: "Open-source Windows EDR telemetry, posture checks, and multi-host baseline diffing.",
    isFlagship: false,
    productHref: "/endpointradar",
    workspaceHref: "/endpointradar/app",
    cadence: "monthly",
    cadenceLabel: "per month",
    inrPaise: 79_900,
    usdCents: 999,
    freeTierSummary:
      "Open-source local Windows Python scanner CLI and tab-local browser workspace for up to 100 imported JSON scan records.",
    trialDays: 7,
    trialHeadline: "7-day EndpointRadar EDR Pro free trial",
    trialSummary:
      "Preview multi-endpoint Windows EDR posture review and telemetry baseline diffing across up to 25 Windows hosts.",
    trialLimits: [
      "Up to 25 Windows endpoint telemetry baselines in local preview",
      "Cross-host EDR posture diffing across Defender, firewall, and updates",
      "Client-ready JSON and PDF remediation pack exports",
    ],
    localPreviewNote: LOCAL_TRIAL_PREVIEW_NOTE,
    features: [
      "Open-source Windows EDR & posture Python scanner CLI",
      "Browser workspace with filtering and baseline scan comparison",
      "Multi-endpoint posture tracking across up to 25 Windows hosts",
      "Structured remediation packs in PDF and JSON",
    ],
    tiers: [
      {
        id: "endpointradar-free",
        name: "Community",
        cadence: "free",
        cadenceLabel: "Free · open-source",
        inrPaise: 0,
        usdCents: 0,
        trialDays: 0,
        trialScope: "Local Windows CLI scanner + browser workspace for up to 100 JSON scan records.",
        features: [
          "Open-source Windows Python EDR & posture scanner CLI",
          "Tab-local browser workspace for up to 100 imported JSON records",
          "Filter firewall, Defender, update, and local posture findings",
        ],
        ctaLabel: "Open free workspace",
        ctaHref: "/endpointradar/app",
      },
      {
        id: "endpointradar-pro",
        name: "EndpointRadar EDR Pro",
        badge: "7-day trial",
        cadence: "monthly",
        cadenceLabel: "per month",
        inrPaise: 79_900,
        usdCents: 999,
        trialDays: 7,
        trialScope: "7-day free trial covering up to 25 Windows hosts, baseline diffs, and remediation packs.",
        highlight: true,
        features: [
          "Multi-endpoint EDR posture & telemetry diffing up to 25 Windows hosts",
          "Agentless WinRM batch posture profiles and drift comparison",
          "Client-ready JSON and PDF remediation packs",
        ],
        ctaLabel: "View managed access",
        ctaHref: "/endpointradar/managed",
      },
      {
        id: "endpointradar-business", name: "EndpointRadar Business", badge: "Planned launch",
        cadence: "monthly", cadenceLabel: "per month", inrPaise: 499_900, usdCents: 5900,
        trialDays: 0, trialScope: "Business launch capacity",
        features: ["250 enrolled computers pooled across company workspaces", "90-day cloud history at launch", "Team roles and multi-site device review"],
        ctaLabel: "See launch details", ctaHref: "/endpointradar#endpointradar-pricing-title",
      },
    ],
  },
  myrecon: {
    productId: "myrecon",
    productName: "MyRecon",
    category: "OSINT & Digital Footprint Research",
    tagline: "Username, WHOIS, DNS, IP, and breach exposure research on web and Android.",
    isFlagship: false,
    productHref: "/myrecon",
    workspaceHref: "/myrecon",
    cadence: "monthly",
    cadenceLabel: "per month",
    inrPaise: 29_900,
    usdCents: 399,
    freeTierSummary:
      "Free web and Android OSINT access for public username leads, WHOIS, DNS, IP, and breach exposure checks under standard limits.",
    trialDays: 7,
    trialHeadline: "7-day MyRecon Pro free trial",
    trialSummary:
      "Preview the ad-free OSINT investigation workspace with expanded daily lookups (up to 250/day) and structured JSON/CSV exports.",
    trialLimits: [
      "Ad-free OSINT investigation workspace preview",
      "Up to 250 daily username, WHOIS, DNS, IP, and breach checks",
      "Structured JSON and CSV evidence exports",
    ],
    localPreviewNote: LOCAL_TRIAL_PREVIEW_NOTE,
    features: [
      "Username search across public platforms",
      "WHOIS, DNS, IP, and breach-exposure investigation",
      "Ad-free workspace experience in Pro",
      "Structured JSON and CSV research exports",
    ],
    tiers: [
      {
        id: "myrecon-free",
        name: "Free Web & Android",
        cadence: "free",
        cadenceLabel: "Free · ad-supported",
        inrPaise: 0,
        usdCents: 0,
        trialDays: 0,
        trialScope: "Standard public OSINT lookups via web and Google Play Android app.",
        features: [
          "Public username, WHOIS, DNS, IP, and breach-exposure checks",
          "Available on web (myrecon.xyz) and Android 11+",
          "Standard rate limits with ad-supported mobile access",
        ],
        ctaLabel: "Explore MyRecon",
        ctaHref: "/myrecon",
      },
      {
        id: "myrecon-pro",
        name: "MyRecon Pro",
        badge: "7-day trial",
        cadence: "monthly",
        cadenceLabel: "per month",
        inrPaise: 29_900,
        usdCents: 399,
        trialDays: 7,
        trialScope: "7-day free trial of the ad-free workspace, 250 daily lookups, and JSON/CSV exports.",
        highlight: true,
        features: [
          "Ad-free OSINT workspace across web research sessions",
          "Expanded daily quota up to 250 multi-source lookups/day",
          "Structured JSON and CSV exports for investigation notes",
        ],
        ctaLabel: "View MyRecon Pro",
        ctaHref: "/myrecon",
      },
    ],
  },
};

const BUNDLE_INCLUDED_IDS: ToolProductId[] = ["mypentest", "phishlens", "endpointradar", "myrecon"];
const BUNDLE_INDIVIDUAL_INR = BUNDLE_INCLUDED_IDS.reduce((sum, id) => sum + TOOL_PRICING_PLANS[id].inrPaise, 0);
const BUNDLE_INDIVIDUAL_USD = BUNDLE_INCLUDED_IDS.reduce((sum, id) => sum + TOOL_PRICING_PLANS[id].usdCents, 0);
const BUNDLE_PRICE_INR = 199_900;
const BUNDLE_PRICE_USD = 999;
const BUNDLE_SAVINGS_INR = BUNDLE_INDIVIDUAL_INR - BUNDLE_PRICE_INR;
const BUNDLE_SAVINGS_USD = BUNDLE_INDIVIDUAL_USD - BUNDLE_PRICE_USD;

export const ALL_TOOLS_BUNDLE: AllToolsBundlePlan = {
  id: "all-tools-bundle",
  name: "BugSnaps All-Tools Security Bundle",
  tagline: "One monthly suite covering MyPentest, PhishLens, EndpointRadar (EDR), and MyRecon with a 7-day free trial.",
  includedProductIds: BUNDLE_INCLUDED_IDS,
  cadence: "monthly",
  cadenceLabel: "per month",
  inrPaise: BUNDLE_PRICE_INR,
  usdCents: BUNDLE_PRICE_USD,
  individualTotalInrPaise: BUNDLE_INDIVIDUAL_INR,
  individualTotalUsdCents: BUNDLE_INDIVIDUAL_USD,
  savingsInrPaise: BUNDLE_SAVINGS_INR,
  savingsUsdCents: BUNDLE_SAVINGS_USD,
  savingsPercentInr: Math.round((BUNDLE_SAVINGS_INR / BUNDLE_INDIVIDUAL_INR) * 100),
  savingsPercentUsd: Math.round((BUNDLE_SAVINGS_USD / BUNDLE_INDIVIDUAL_USD) * 100),
  trialDays: 7,
  trialHeadline: "7-day All-Tools free trial across all four products",
  trialSummary:
    "Try MyPentest, PhishLens Team Pro, EndpointRadar EDR Pro, and MyRecon Pro together for 7 days in a local browser preview with zero card required.",
  trialLimits: [
    "MyPentest guided staging preview (1 verified domain, up to 500 URLs, full report downloads)",
    "PhishLens Team Pro triage inbox preview (up to 1,000 URLs/day)",
    "EndpointRadar EDR Pro baseline diffing (up to 25 Windows hosts)",
    "MyRecon Pro ad-free OSINT workspace (up to 250 daily lookups)",
  ],
  localPreviewNote: LOCAL_TRIAL_PREVIEW_NOTE,
  features: [
    "Includes MyPentest Operator-grade capacity, PhishLens Team Pro, EndpointRadar EDR Pro, and MyRecon Pro",
    "Unified 7-day local free trial across all four BugSnaps security tools",
    "Full report downloads across web pentesting, phishing triage, EDR posture, and OSINT exports",
  ],
};

export function formatToolPrice(
  amountSmallestUnit: number,
  region: Region,
  options?: { freeLabel?: string },
): string {
  if (!Number.isFinite(amountSmallestUnit) || amountSmallestUnit === 0) {
    return options?.freeLabel ?? "Free";
  }
  const major = amountSmallestUnit / 100;
  if (region === "in") {
    const hasFraction = amountSmallestUnit % 100 !== 0;
    return `₹${major.toLocaleString("en-IN", {
      minimumFractionDigits: hasFraction ? 2 : 0,
      maximumFractionDigits: hasFraction ? 2 : 0,
    })}`;
  }
  return `US$${major.toFixed(2)}`;
}

export function getProductPricing(productId: ToolProductId, region: Region) {
  const plan = TOOL_PRICING_PLANS[productId];
  const currency = region === "in" ? "INR" : "USD";
  const amount = region === "in" ? plan.inrPaise : plan.usdCents;
  const formattedPrice = formatToolPrice(amount, region);
  const formattedPerPeriod = plan.cadence === "monthly" ? `${formattedPrice} / month` : formattedPrice;
  const tiers = plan.tiers.map((tier) => {
    const tierAmount = region === "in" ? tier.inrPaise : tier.usdCents;
    const tierFormattedPrice = formatToolPrice(tierAmount, region);
    return {
      ...tier,
      currency,
      amount: tierAmount,
      formattedPrice: tierFormattedPrice,
      formattedPerPeriod: tier.cadence === "monthly" ? `${tierFormattedPrice} / month` : tierFormattedPrice,
    };
  });
  return {
    ...plan,
    region,
    currency,
    amount,
    formattedPrice,
    formattedPerPeriod,
    freePrice: formatToolPrice(0, region),
    paidPrice: formattedPrice,
    tiers,
  };
}

export function getAllToolsBundle(region: Region) {
  const currency = region === "in" ? "INR" : "USD";
  const amount = region === "in" ? ALL_TOOLS_BUNDLE.inrPaise : ALL_TOOLS_BUNDLE.usdCents;
  const individualTotalAmount =
    region === "in" ? ALL_TOOLS_BUNDLE.individualTotalInrPaise : ALL_TOOLS_BUNDLE.individualTotalUsdCents;
  const savingsAmount = region === "in" ? ALL_TOOLS_BUNDLE.savingsInrPaise : ALL_TOOLS_BUNDLE.savingsUsdCents;
  const savingsPercent = region === "in" ? ALL_TOOLS_BUNDLE.savingsPercentInr : ALL_TOOLS_BUNDLE.savingsPercentUsd;
  const formattedPrice = formatToolPrice(amount, region);
  const formattedIndividualTotal = formatToolPrice(individualTotalAmount, region);
  const formattedSavings = formatToolPrice(savingsAmount, region);
  const includedTools = ALL_TOOLS_BUNDLE.includedProductIds.map((id) => {
    const tool = TOOL_PRICING_PLANS[id];
    return {
      productId: id,
      productName: tool.productName,
      category: tool.category,
      isFlagship: tool.isFlagship,
      productHref: tool.productHref,
      workspaceHref: tool.workspaceHref,
      formattedIndividualPrice: formatToolPrice(region === "in" ? tool.inrPaise : tool.usdCents, region),
      cadenceLabel: tool.cadenceLabel,
    };
  });
  return {
    ...ALL_TOOLS_BUNDLE,
    region,
    currency,
    amount,
    individualTotalAmount,
    savingsAmount,
    savingsPercent,
    formattedPrice,
    formattedPerPeriod: `${formattedPrice} / month`,
    formattedIndividualTotal,
    formattedSavings,
    includedTools,
  };
}

export function listToolPricing(region: Region) {
  return (["mypentest", "phishlens", "endpointradar", "myrecon"] as const).map((id) =>
    getProductPricing(id, region),
  );
}

