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
export const INTERNATIONAL_USD_CENTS: Record<string, number> = {
  plus: 499,
  operator: 1499,
  unlock: 299,
  get monthly() {
    return monthlyPrices().usdCents;
  },
};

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
        if (free) return [free, monthlyPlan()];
      }
    }
  } catch {
    // The fallback below is the answer; a pricing page never renders empty.
  }
  return [FALLBACK_PLANS[0], monthlyPlan()];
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
 * a 7-day free trial with 2 scans that show every finding, then the monthly
 * price (Razorpay in ₹, PayPal in US$) for 10 scans, charged automatically until
 * cancelled. Starting the trial needs a UPI Autopay / card mandate or a PayPal
 * approval; that is what lets the provider charge on day 7. Separately, a free
 * account can still run 1 scan (medium and low findings) with no card.
 */
/**
 * Cyber Monday sale. A subscription started before `endsAt` is charged the
 * sale price and keeps it on every renewal (the provider plan is created at
 * that amount). From `endsAt` the engine starts new subscriptions at the
 * regular price - scanner web/subscriptions.py SALE_ENDS_MS is the same
 * instant - so the struck-through regular price is what a new customer really
 * pays after the sale. Prices are read when a page renders, never frozen at
 * build time.
 */
export const CYBER_MONDAY_SALE = {
  name: "Cyber Monday sale",
  /** 7 December 2026, 23:59:59 IST. */
  endsAt: Date.UTC(2026, 11, 7, 18, 29, 59),
  endsLabel: "7 December",
  sale: { inr: 99_900, usdCents: 999 },
  regular: { inr: 142_900, usdCents: 1_429 },
} as const;

export function saleActive(now = Date.now()): boolean {
  return now < CYBER_MONDAY_SALE.endsAt;
}

/** Percent off the regular price, from the two prices (30). */
export const SALE_PERCENT_OFF = Math.round((1 - CYBER_MONDAY_SALE.sale.inr / CYBER_MONDAY_SALE.regular.inr) * 100);

/** The monthly price a new subscription starts at right now. */
export function monthlyPrices(now = Date.now()): { inr: number; usdCents: number } {
  return saleActive(now) ? CYBER_MONDAY_SALE.sale : CYBER_MONDAY_SALE.regular;
}

/** The regular monthly price to strike through, or null when no sale runs. */
export function saleRegularPrice(currency: string, now = Date.now()): number | null {
  if (!saleActive(now)) return null;
  return currency === "USD" ? CYBER_MONDAY_SALE.regular.usdCents : CYBER_MONDAY_SALE.regular.inr;
}

export function monthlyLabels(now = Date.now()): { inr: string; usd: string } {
  const p = monthlyPrices(now);
  return { inr: `₹${(p.inr / 100).toLocaleString("en-IN")}`, usd: `US$${(p.usdCents / 100).toFixed(2)}` };
}

export const SUBSCRIPTION = {
  trialDays: 7,
  trialScans: 2,
  scansPerMonth: 10,
  get inr() {
    return monthlyPrices().inr;
  },
  get usdCents() {
    return monthlyPrices().usdCents;
  },
};

export const LAUNCH_OFFER = {
  headline: `${SUBSCRIPTION.trialDays}-day free trial`,
  get detail() {
    const { inr, usd } = monthlyLabels();
    const sale = saleActive() ? ` (${CYBER_MONDAY_SALE.name}, ${SALE_PERCENT_OFF}% off until ${CYBER_MONDAY_SALE.endsLabel})` : "";
    return `Start a ${SUBSCRIPTION.trialDays}-day free trial: ${SUBSCRIPTION.trialScans} scans with every finding shown, critical included. Then ${inr} / ${usd} a month${sale} for ${SUBSCRIPTION.scansPerMonth} scans, charged automatically until you cancel. Or run 1 free scan with no card.`;
  },
};

/** The subscription as a pricing card, priced when it's read. */
export function monthlyPlan(): Plan {
  return { ...MONTHLY_PLAN_BASE, price: SUBSCRIPTION.inr };
}

const MONTHLY_PLAN_BASE: Plan = {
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
