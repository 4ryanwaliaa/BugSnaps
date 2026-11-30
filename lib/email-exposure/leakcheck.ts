/*
 * LeakCheck Public API, server side only. https://docs.leakcheck.io/public-api/lookup
 *
 * Free with no key, commercial use allowed. The one condition is a visible
 * "Powered by LeakCheck" link wherever the data is shown (see Attribution).
 * Rate limit: 1 request per second, so a busy answer is reported as "try again".
 *
 * Privacy: we never send the address. LeakCheck accepts the email's SHA-256
 * hash truncated to 24 hex characters, and that is all that leaves our server.
 *
 * What it returns: the breached sources (name and "YYYY-MM" date) and, for the
 * address as a whole, the kinds of fields found across all of its records. It
 * does not say which source exposed which field, so the data types are kept at
 * account level (BreachLookup.accountData) and never attached to one breach.
 */
import { createHash } from "node:crypto";
import type { Breach } from "@/lib/email-exposure/types";

const API = "https://leakcheck.io/api/public";
const USER_AGENT = "BugSnaps-Email-Exposure-Check";
const TIMEOUT_MS = 10_000;

export const LEAKCHECK_SOURCE = { name: "LeakCheck", url: "https://leakcheck.io" } as const;

export class BreachLookupError extends Error {
  constructor(public status: number, message: string, public retryAfter?: number) { super(message); }
}

export interface BreachLookup {
  breaches: Breach[];
  /** Kinds of data found across all of the address's records, in our own wording. */
  accountData: string[];
  /** Breaches left out because the site is sensitive (adult, dating); 0 when nothing was hidden. */
  hiddenSensitive: number;
}

/**
 * LeakCheck field names → the data-type names our advice understands. Fields
 * that say nothing useful to the reader (internal ids, the "origin" column)
 * are dropped.
 */
const FIELD_NAMES: Record<string, string> = {
  password: "Passwords",
  phone: "Phone numbers",
  address: "Physical addresses", street: "Physical addresses", zip: "Physical addresses", city: "Physical addresses", state: "Physical addresses",
  dob: "Dates of birth",
  ssn: "Government issued IDs",
  name: "Names", first_name: "Names", last_name: "Names", middle_name: "Names", full_name: "Names",
  username: "Usernames", profile_name: "Usernames",
  ip: "IP addresses", ip1: "IP addresses", ip2: "IP addresses",
  country: "Geographic locations", region: "Geographic locations",
  gender: "Genders",
  company_name: "Employers",
  title: "Job titles",
};

/**
 * Sites whose mere presence in a breach list can out someone (adult, dating,
 * hook-up). Have I Been Pwned keeps these out of its public search for the same
 * reason. The free check hides them; the owner's own full report shows them.
 */
const SENSITIVE = /adult|friend\s*finder|fling|sex|porn|xxx|escort|ashley\s*madison|fapp|mate1|meetmindful|zoosk|badoo|tinder|grindr|dating|hookup|onlyfans|v-?tightgel/i;

export function isSensitiveSource(name: string): boolean {
  return SENSITIVE.test(name);
}

/** The 24-character SHA-256 prefix LeakCheck accepts in place of the address. */
export function emailHash(email: string): string {
  return createHash("sha256").update(email.trim().toLowerCase()).digest("hex").slice(0, 24);
}

const text = (value: unknown, max = 200) => (typeof value === "string" ? value.trim().slice(0, max) : "");

function breach(raw: Record<string, unknown>): Breach {
  const name = text(raw.name, 160);
  const date = text(raw.date, 10);
  const domainLike = /^(?:[a-z0-9-]+\.)+[a-z]{2,}$/i.test(name) ? name.toLowerCase() : "";
  return {
    name,
    title: name,
    domain: domainLike,
    breachDate: /^\d{4}-(0[1-9]|1[0-2])$/.test(date) ? date : "",
    addedDate: "",
    pwnCount: 0,
    dataClasses: [],
    verified: null,
    fabricated: false,
    spamList: /combo|collection\s*\d|antipublic/i.test(name),
    malware: false,
    stealerLog: /stealer/i.test(name),
    logo: null,
  };
}

const newestFirst = (a: Breach, b: Breach) => b.breachDate.localeCompare(a.breachDate) || a.title.localeCompare(b.title);

/**
 * Breaches for one address. `includeSensitive` is only ever true for the
 * verified owner's full report.
 */
export async function lookupBreaches(email: string, { includeSensitive = false } = {}): Promise<BreachLookup> {
  let response: Response;
  try {
    response = await fetch(`${API}?check=${emailHash(email)}`, {
      headers: { "user-agent": USER_AGENT, accept: "application/json" },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new BreachLookupError(502, "The breach database didn't answer. Try again in a minute.");
  }
  if (response.status === 429) {
    const retry = Number(response.headers.get("retry-after")) || 3;
    throw new BreachLookupError(429, "The breach lookup is busy. Try again in a few seconds.", retry);
  }
  let data: { success?: unknown; error?: unknown; fields?: unknown; sources?: unknown };
  try {
    data = (await response.json()) as typeof data;
  } catch {
    throw new BreachLookupError(502, "The breach database sent an answer we couldn't read. Try again later.");
  }
  if (data.success !== true) {
    if (/not found/i.test(text(data.error))) return { breaches: [], accountData: [], hiddenSensitive: 0 };
    if (/limit|too many/i.test(text(data.error))) throw new BreachLookupError(429, "The breach lookup is busy. Try again in a few seconds.", 3);
    throw new BreachLookupError(502, "The breach database couldn't complete the search. Try again later.");
  }

  const seen = new Set<string>();
  const all = (Array.isArray(data.sources) ? data.sources : [])
    .filter((v): v is Record<string, unknown> => Boolean(v) && typeof v === "object")
    .slice(0, 1_000)
    .map(breach)
    .filter((b) => b.name && !seen.has(b.name.toLowerCase()) && seen.add(b.name.toLowerCase()));
  const breaches = (includeSensitive ? all : all.filter((b) => !isSensitiveSource(b.name))).sort(newestFirst);

  const fields = Array.isArray(data.fields) ? data.fields.map((f) => FIELD_NAMES[text(f, 40).toLowerCase()]).filter(Boolean) : [];
  const accountData = breaches.length ? ["Email addresses", ...new Set(fields)] : [];
  return { breaches, accountData, hiddenSensitive: all.length - breaches.length };
}
