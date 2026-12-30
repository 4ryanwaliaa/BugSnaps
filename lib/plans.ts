import { FREE_CHECKS_PER_MONTH, GUEST_CHECKS } from "@/lib/endpointradar/pc-check-limits";
import { MYOSINT_PRICING_URL, MYOSINT_URL } from "@/lib/site";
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
import type { BillingState, PlanLimits as EnginePlan, Severity } from "@/lib/mypentest/types";
import { SEVERITIES } from "@/lib/mypentest/types";

export type ExportFormat = "json" | "md" | "html" | "sarif" | "pdf";
export const EXPORT_FORMATS: ExportFormat[] = ["json", "md", "html", "sarif", "pdf"];
export type Cycle = "monthly" | "yearly";

/**
 * Public international list prices in US cents, shown to visitors outside
 * India. The engine owns the amount actually charged (its PayPal price
 * table); in the app, its prices replace these.
 */
export const INTERNATIONAL_USD_CENTS: Record<string, number> = { plus: 499, operator: 1499, unlock: 199, monthly: 999 };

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

/** Unlocking one free report's hidden findings: ₹199 (paise). The engine owns the charge. */
export const UNLOCK_PRICE_INR = 19_900;

/** The one-time pack the site sells: 2 full scans, paid once. */
export const PACK_ID = "plus";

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
        const pack = plans.find((p) => p.id === PACK_ID && p.scanPack);
        // A pack taken off sale in the database disappears here too.
        if (free) return pack && pack.public === false ? [free, MONTHLY_PLAN] : [free, pack ?? fallbackPack(), MONTHLY_PLAN];
      }
    }
  } catch {
    // The fallback below is the answer; a pricing page never renders empty.
  }
  return [FALLBACK_PLANS[0], fallbackPack(), MONTHLY_PLAN];
}

function fallbackPack(): Plan {
  return FALLBACK_PLANS.find((p) => p.id === PACK_ID)!;
}

/**
 * What the one-time pack costs this account right now, from the engine: US$
 * through PayPal outside India, ₹ through Razorpay in India. Null when packs
 * aren't on sale.
 */
export function packPrice(billing: BillingState, region: Region): { scans: number; amount: number; currency: string } | null {
  if (!billing.enabled || billing.packs_sold !== true) return null;
  const pack = billing.plans.find((p) => p.name === PACK_ID && p.scan_pack);
  if (!pack?.max_scans) return null;
  const percent = billing.offer?.percent ?? 0;
  const paypal = billing.providers?.paypal;
  const usd = paypal?.enabled ? paypal.prices[PACK_ID] : undefined;
  const razorpay = billing.providers?.razorpay.enabled ?? billing.enabled;
  if (usd && (region === "intl" || !razorpay)) return { scans: pack.max_scans, amount: discountedPrice(usd, percent, "USD"), currency: "USD" };
  if (!razorpay) return null;
  return { scans: pack.max_scans, amount: discountedPrice(pack.price, percent, pack.currency), currency: pack.currency };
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
  if (plan.scanPack) return `${plan.scans} full scans, use them whenever you like`;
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
  return `${capitalise(joinWords(hidden.map((s) => LABEL[s])))} findings counted; paid scans show them in full`;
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

/**
 * MyPentest Monthly, as the engine sells it (scanner web/subscriptions.py):
 * a 3-day free trial with 2 scans that show every finding, then ₹999 (Razorpay)
 * or US$9.99 (PayPal) a month for 10 scans, charged automatically until
 * cancelled. Starting the trial needs a UPI Autopay / card mandate or a PayPal
 * approval; that is what lets the provider charge on day 3. Separately, a free
 * account can still run 1 scan (medium and low findings) with no card.
 */
export const SUBSCRIPTION = {
  trialDays: 3,
  trialScans: 2,
  scansPerMonth: 10,
  inr: 99_900,
  usdCents: 999,
  /** A year at once. The scans still refill every month. */
  yearlyInr: 999_000,
  yearlyUsdCents: 9_990,
} as const;

export const LAUNCH_OFFER = {
  headline: `${SUBSCRIPTION.trialDays}-day free trial`,
  detail: `Your first scan is free, with no card. Need more? Pay once for 2 full scans (US$4.99 / ₹499), or start a ${SUBSCRIPTION.trialDays}-day free trial of the monthly plan: ${SUBSCRIPTION.scansPerMonth} scans a month for US$9.99 / ₹999, charged automatically until you cancel.`,
};

/** The subscription as a pricing card. */
export const MONTHLY_PLAN: Plan = {
  id: "monthly",
  order: 3,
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
  highlight: false,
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

/* ── Per-tool pricing and 3-day free trials ─────────────────── */

/*
 * What each BugSnaps tool costs, as the engine sells it. MyPentest Monthly is
 * subscriptions.py; PhishLens Team and EndpointRadar Managed are
 * tool_subscriptions.py in the MyPentest engine. Every paid tier starts with a
 * real 3-day free trial: the customer approves a UPI Autopay / card mandate
 * (Razorpay, ₹) or a PayPal subscription (US$), and the provider charges on
 * day 3 unless they cancel. MyOSINT is a separate product with its own
 * checkout at myosintapp.com; it is listed here, never bundled.
 */

/** Browser PC checks: how many are free. The same numbers the checks API enforces. */
const FREE_PC_CHECKS = `The browser PC check: ${GUEST_CHECKS} without an account, then ${FREE_CHECKS_PER_MONTH} a month with a free account`;

export type ToolProductId = "mypentest" | "phishlens" | "endpointradar" | "myrecon";

export type ToolBillingCadence = "free" | "monthly";

export const TOOL_TRIAL_DAYS = 3;

export interface ToolPricingTier {
  id: string;
  name: string;
  badge?: string;
  cadence: ToolBillingCadence;
  cadenceLabel: string;
  inrPaise: number;
  usdCents: number;
  /** A yearly alternative to the monthly price, if one is sold. */
  yearlyInrPaise?: number;
  yearlyUsdCents?: number;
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
  /** Sold by BugSnaps on this site (false: MyOSINT, sold on its own site). */
  soldHere: boolean;
  productHref: string;
  workspaceHref: string;
  /** Where the paid tier's trial is started (the real checkout). */
  checkoutHref: string;
  cadence: ToolBillingCadence;
  cadenceLabel: string;
  /** Primary paid tier price (smallest unit). */
  inrPaise: number;
  usdCents: number;
  freeTierSummary: string;
  trialDays: number;
  trialHeadline: string;
  trialSummary: string;
  features: string[];
  /** One-time passes to the paid tier: paid once, never renewed (tool_passes.py in the engine). */
  passes?: { days: number; inrPaise: number; usdCents: number }[];
  /** A one-time purchase that isn't a number of days, e.g. "2 full scans". */
  payOnce?: { what: string; inrPaise: number; usdCents: number };
  tiers: ToolPricingTier[];
}

export const TOOL_TRIAL_NOTE =
  "Nothing is charged for 3 days. You approve a UPI Autopay or card mandate (Razorpay, ₹) or a PayPal subscription (US$) when you start, and the price is charged on day 3 unless you cancel before then.";

export const TOOL_PRICING_PLANS: Record<ToolProductId, ToolPricingPlan> = {
  mypentest: {
    productId: "mypentest",
    productName: "MyPentest",
    category: "Web & API pentesting",
    tagline: "Automated web and API penetration testing with attack-surface discovery and report downloads.",
    isFlagship: true,
    soldHere: true,
    productHref: "/mypentest",
    workspaceHref: "/mypentest/app/new",
    checkoutHref: "/mypentest/app/billing",
    cadence: "monthly",
    cadenceLabel: "per month",
    inrPaise: SUBSCRIPTION.inr,
    usdCents: SUBSCRIPTION.usdCents,
    freeTierSummary:
      "1 free scan per account (up to 200 URLs and 500 discovered pages), with medium and low findings shown in full. No card.",
    trialDays: TOOL_TRIAL_DAYS,
    trialHeadline: "3-day MyPentest free trial",
    trialSummary: `${SUBSCRIPTION.trialScans} scans in 3 days with every finding shown, critical included. Then ${SUBSCRIPTION.scansPerMonth} scans a month until you cancel.`,
    payOnce: { what: "2 full scans", inrPaise: 49_900, usdCents: INTERNATIONAL_USD_CENTS.plus },
    features: [
      `${SUBSCRIPTION.scansPerMonth} scans a month with every finding shown`,
      "Checks across web apps, APIs, auth and security configuration",
      "PDF, HTML, Markdown, JSON and SARIF downloads",
      "Cancel anytime on the Plans page",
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
        trialScope: "1 free scan per account (up to 200 URLs / 500 pages). Medium and low findings in full. No card.",
        features: [
          "1 free scan per account, up to 200 URLs and 500 pages",
          "Medium and low findings in full; critical and high counted",
          "No card needed",
        ],
        ctaLabel: "Start free scan",
        ctaHref: "/mypentest/app/new",
      },
      {
        id: "mypentest-monthly",
        name: "MyPentest Monthly",
        badge: "3-day free trial",
        cadence: "monthly",
        cadenceLabel: "per month · after a 3-day free trial",
        inrPaise: SUBSCRIPTION.inr,
        usdCents: SUBSCRIPTION.usdCents,
        yearlyInrPaise: SUBSCRIPTION.yearlyInr,
        yearlyUsdCents: SUBSCRIPTION.yearlyUsdCents,
        trialDays: TOOL_TRIAL_DAYS,
        trialScope: `${SUBSCRIPTION.trialScans} scans in the 3-day trial with every finding shown, then ${SUBSCRIPTION.scansPerMonth} scans a month.`,
        highlight: true,
        features: [
          `${SUBSCRIPTION.trialDays}-day free trial with ${SUBSCRIPTION.trialScans} scans, every severity shown`,
          `${SUBSCRIPTION.scansPerMonth} scans a month after that, critical included`,
          "PDF, HTML, Markdown, JSON and SARIF downloads",
        ],
        ctaLabel: "Start 3-day free trial",
        ctaHref: "/mypentest/app/billing",
      },
    ],
  },
  phishlens: {
    productId: "phishlens",
    productName: "PhishLens",
    category: "Phishing link review",
    tagline: "Check suspicious links in your browser for free; review reported messages together in a shared team inbox.",
    isFlagship: false,
    soldHere: true,
    productHref: "/phishing-detector",
    workspaceHref: "/phishing-detector/team",
    checkoutHref: "/phishing-detector/team",
    cadence: "monthly",
    cadenceLabel: "per month",
    inrPaise: 9_900,
    usdCents: 99,
    freeTierSummary:
      "The link checker is free with no account: inspect up to 100 links per batch in your browser and export a redacted report.",
    trialDays: TOOL_TRIAL_DAYS,
    trialHeadline: "3-day PhishLens Team free trial",
    trialSummary: "Create a shared team inbox, invite teammates, and let them report suspicious messages for review.",
    features: [
      "Free in-browser link checker, up to 100 links per batch",
      "Shared team inbox for reported messages (Team plan)",
      "Mark each report suspicious or legitimate, with notes",
      "Admin and member roles for your team",
    ],
    tiers: [
      {
        id: "phishlens-free",
        name: "Link checker",
        cadence: "free",
        cadenceLabel: "Free · no account",
        inrPaise: 0,
        usdCents: 0,
        trialDays: 0,
        trialScope: "Check up to 100 links per batch in your browser.",
        features: [
          "Inspect links in your browser without an account",
          "Batch check up to 100 links per run",
          "Redacted report export",
        ],
        ctaLabel: "Open the free link checker",
        ctaHref: "/phishing-detector",
      },
      {
        id: "phishlens-team",
        name: "PhishLens Team",
        badge: "3-day free trial",
        cadence: "monthly",
        cadenceLabel: "per month · after a 3-day free trial",
        inrPaise: 9_900,
        usdCents: 99,
        yearlyInrPaise: 99_000,
        yearlyUsdCents: 990,
        trialDays: TOOL_TRIAL_DAYS,
        trialScope: "3-day free trial of the shared team inbox.",
        highlight: true,
        features: [
          "Shared inbox where teammates report suspicious messages",
          "Admins mark each report suspicious or legitimate, with notes",
          "Admin and member roles",
        ],
        ctaLabel: "Start 3-day free trial",
        ctaHref: "/phishing-detector/team",
      },
    ],
  },
  endpointradar: {
    productId: "endpointradar",
    productName: "EndpointRadar (EDR)",
    category: "Windows endpoint posture",
    tagline: "Check a Windows PC in your browser. The paid plan has no limit on checks and adds a managed workspace (beta) for several PCs.",
    isFlagship: false,
    soldHere: true,
    productHref: "/endpointradar",
    workspaceHref: "/endpointradar/app",
    checkoutHref: "/endpointradar/managed",
    cadence: "monthly",
    cadenceLabel: "per month",
    inrPaise: 39_900,
    usdCents: 399,
    freeTierSummary:
      "The browser PC check is free a few times a month. The open-source scanner and the workspace for its files are free too.",
    trialDays: TOOL_TRIAL_DAYS,
    trialHeadline: "3-day EndpointRadar Managed free trial",
    trialSummary: "Unlimited PC checks in your browser, plus a shared workspace your enrolled devices upload scans to. Automatic scheduled scans are still in beta.",
    features: [
      "PC check in your browser: free every month, unlimited on the paid plan",
      "Open-source Windows scanner and free local workspace",
      "Managed workspace (beta): enrolled devices upload scans to it",
      "Posture alerts, retest requests and review snapshots",
      "Invite teammates as admins or viewers",
    ],
    passes: [
      { days: 7, inrPaise: 14_900, usdCents: 199 },
      { days: 30, inrPaise: 39_900, usdCents: 399 },
    ],
    tiers: [
      {
        id: "endpointradar-free",
        name: "Free PC check & open source",
        cadence: "free",
        cadenceLabel: "Free · no card",
        inrPaise: 0,
        usdCents: 0,
        trialDays: 0,
        trialScope: "Check a Windows PC in your browser a few times a month, or run the open-source scanner yourself.",
        features: [
          FREE_PC_CHECKS,
          "Suspicious command checker, with no limit",
          "Open-source Windows scanner",
          "In-browser workspace for imported scan files",
          "Compare a device's scans side by side",
        ],
        ctaLabel: "Check my PC free",
        ctaHref: "/endpointradar/scan",
      },
      {
        id: "endpointradar-managed",
        name: "EndpointRadar Managed",
        badge: "3-day free trial",
        cadence: "monthly",
        cadenceLabel: "per month · or yearly",
        inrPaise: 39_900,
        usdCents: 399,
        yearlyInrPaise: 299_900,
        yearlyUsdCents: 2_999,
        trialDays: TOOL_TRIAL_DAYS,
        trialScope: "3-day free trial of unlimited PC checks and the managed workspace, monthly or yearly.",
        highlight: true,
        features: [
          "Unlimited PC checks in your browser",
          "Enrol up to 20 devices per workspace; they upload their scans to it",
          "Posture-change alerts and retest requests (scheduled scans are in beta)",
          "Invite teammates as admins or viewers",
        ],
        ctaLabel: "Start 3-day free trial",
        ctaHref: "/endpointradar/managed",
      },
    ],
  },
  myrecon: {
    productId: "myrecon",
    productName: "MyOSINT",
    category: "OSINT research · separate product",
    tagline: "Username, WHOIS, DNS, IP and breach-exposure research on web and Android. Sold separately at myosintapp.com.",
    isFlagship: false,
    soldHere: false,
    productHref: "/myrecon",
    workspaceHref: MYOSINT_URL,
    checkoutHref: MYOSINT_PRICING_URL,
    cadence: "monthly",
    cadenceLabel: "per month",
    inrPaise: 29_900,
    usdCents: 399,
    freeTierSummary: "Free web and Android lookups under standard limits.",
    trialDays: TOOL_TRIAL_DAYS,
    trialHeadline: "MyOSINT has its own plans",
    trialSummary: "MyOSINT is billed separately on myosintapp.com and is not part of any BugSnaps plan.",
    features: [
      "Username search across public platforms",
      "WHOIS, DNS, IP and breach-exposure checks",
      "Web and Android app",
    ],
    tiers: [
      {
        id: "myrecon-free",
        name: "Free web & Android",
        cadence: "free",
        cadenceLabel: "Free",
        inrPaise: 0,
        usdCents: 0,
        trialDays: 0,
        trialScope: "Public OSINT lookups on web and Android under standard limits.",
        features: ["Username, WHOIS, DNS, IP and breach checks", "Web and Android app"],
        ctaLabel: "Explore MyOSINT",
        ctaHref: "/myrecon",
      },
      {
        id: "myrecon-basic",
        name: "MyRecon Basic",
        cadence: "monthly",
        cadenceLabel: "per month · on myosintapp.com",
        inrPaise: 29_900,
        usdCents: 399,
        trialDays: TOOL_TRIAL_DAYS,
        trialScope: "Subscribe on myosintapp.com. Not part of any BugSnaps plan.",
        features: ["Billed separately on myosintapp.com", "Not included in BugSnaps plans"],
        ctaLabel: "See MyOSINT plans",
        ctaHref: MYOSINT_PRICING_URL,
      },
    ],
  },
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

/** "7 days for US$1.99 or 30 days for US$3.99", or null when a tool sells nothing one-time. */
export function formatToolPasses(productId: ToolProductId, region: Region): string | null {
  const { passes, payOnce } = TOOL_PRICING_PLANS[productId];
  if (payOnce) return `${payOnce.what} for ${formatToolPrice(region === "in" ? payOnce.inrPaise : payOnce.usdCents, region)}`;
  if (!passes?.length) return null;
  return passes
    .map((pass) => `${pass.days} days for ${formatToolPrice(region === "in" ? pass.inrPaise : pass.usdCents, region)}`)
    .join(" or ");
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
    const yearly = region === "in" ? tier.yearlyInrPaise : tier.yearlyUsdCents;
    return {
      ...tier,
      currency,
      amount: tierAmount,
      formattedPrice: tierFormattedPrice,
      formattedPerPeriod: tier.cadence === "monthly" ? `${tierFormattedPrice} / month` : tierFormattedPrice,
      formattedYearly: yearly ? `${formatToolPrice(yearly, region)} / year` : null,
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
    formattedPasses: formatToolPasses(productId, region),
    /** What happens after a one-time purchase: a pass runs out, scans wait to be used. */
    passesNote: plan.payOnce ? "Nothing renews, and unused scans don't expire." : "It ends by itself and never renews.",
    tiers,
  };
}

export function listToolPricing(region: Region) {
  return (["mypentest", "phishlens", "endpointradar", "myrecon"] as const).map((id) =>
    getProductPricing(id, region),
  );
}

/* ── One plan for every tool ────────────────────────────────── */

export interface SuitePlan {
  id: "pro" | "agency";
  name: string;
  lead: string;
  inrPaise: number;
  usdCents: number;
  /** Null when a year isn't sold in ₹: the bank would ask the customer to approve every renewal. */
  yearlyInrPaise: number | null;
  yearlyUsdCents: number;
  href: string;
  features: string[];
}

/**
 * BugSnaps Pro and Agency, as the engine sells them (tool_subscriptions.py):
 * one subscription that opens every tool, paid from the first day. The engine
 * charges its own prices; scripts/check-suite-plans.cjs compares the two.
 */
export const SUITE_PLANS: Record<SuitePlan["id"], SuitePlan> = {
  pro: {
    id: "pro",
    name: "BugSnaps Pro",
    lead: "Every BugSnaps tool on one bill, for a small team that looks after a website, its inboxes and its PCs.",
    inrPaise: 149_900,
    usdCents: 1_999,
    yearlyInrPaise: 1_499_000,
    yearlyUsdCents: 19_990,
    href: "/plans/pro",
    features: [
      `MyPentest: ${SUBSCRIPTION.scansPerMonth} scans a month with every finding shown`,
      "PhishLens Team: the shared inbox for suspicious messages",
      "EndpointRadar Managed: unlimited PC checks, and workspaces of up to 20 PCs each (beta)",
      "Email Breach Check: the full report for your own email",
    ],
  },
  agency: {
    id: "agency",
    name: "BugSnaps Agency",
    lead: "Every BugSnaps tool with more scans and your own name on the reports, for people who look after clients' websites.",
    inrPaise: 249_900,
    usdCents: 4_999,
    yearlyInrPaise: null,
    yearlyUsdCents: 49_990,
    href: "/plans/agency",
    features: [
      "MyPentest: 50 scans a month with every finding shown, on sites you prove you may test",
      "Your name and logo on the PDF, web page and Markdown reports",
      "EndpointRadar Managed: up to 10 workspaces, so clients stay apart, with up to 20 PCs each (beta)",
      "PhishLens Team and the full Email Breach Check report for your own email",
    ],
  },
};

/** What Pro saves each month against buying the same things one by one; 0 when it saves nothing. */
export function suiteSaving(region: Region): number {
  const { phishlens, endpointradar } = TOOL_PRICING_PLANS;
  const apart = region === "in"
    ? SUBSCRIPTION.inr + phishlens.inrPaise + endpointradar.inrPaise + EMAIL_EXPOSURE_PRICE_INR
    : SUBSCRIPTION.usdCents + phishlens.usdCents + endpointradar.usdCents;
  return Math.max(0, apart - (region === "in" ? SUITE_PLANS.pro.inrPaise : SUITE_PLANS.pro.usdCents));
}
