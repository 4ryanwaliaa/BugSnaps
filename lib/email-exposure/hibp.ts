/*
 * Have I Been Pwned API v3, server side only. The API key (HIBP_API_KEY) never
 * reaches the browser. https://haveibeenpwned.com/API/v3
 *
 * Licensing: breach and paste data is CC BY 4.0, so every page that shows it
 * names and links Have I Been Pwned as the source.
 *
 * Search scope: the public account search excludes breaches HIBP flags as
 * sensitive or retired, and stealer-log data is only available for domains
 * verified in an HIBP dashboard. We don't work around either.
 *
 * Local testing: HIBP's test key 00000000000000000000000000000000 works for the
 * addresses at hibp-integration-tests.com (e.g. multiple-breaches@…).
 */
import type { Breach, DetailedBreach, Paste } from "@/lib/email-exposure/types";

const API = "https://haveibeenpwned.com/api/v3";
const USER_AGENT = "BugSnaps-Email-Exposure-Check";
const TIMEOUT_MS = 10_000;

export class HibpError extends Error {
  constructor(public status: number, message: string, public retryAfter?: number) { super(message); }
}

export function hibpConfigured(): boolean {
  return Boolean(process.env.HIBP_API_KEY?.trim());
}

async function call(path: string): Promise<unknown | null> {
  const key = process.env.HIBP_API_KEY?.trim();
  if (!key) throw new HibpError(503, "The breach lookup isn't connected yet. Nothing was searched or sent anywhere.");
  let response: Response;
  try {
    response = await fetch(`${API}/${path}`, {
      headers: { "hibp-api-key": key, "user-agent": USER_AGENT, accept: "application/json" },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new HibpError(502, "Have I Been Pwned didn't answer. Try again in a minute.");
  }
  if (response.status === 404) return null;
  if (response.status === 429) {
    const retry = Number(response.headers.get("retry-after")) || 5;
    throw new HibpError(429, "The breach lookup is busy. Try again in a few seconds.", retry);
  }
  if (response.status === 401 || response.status === 403) throw new HibpError(503, "The breach lookup isn't available right now. Nothing was stored.");
  if (!response.ok) throw new HibpError(502, "Have I Been Pwned couldn't complete the search. Try again later.");
  return response.json();
}

const text = (value: unknown, max = 300) => (typeof value === "string" ? value.slice(0, max) : "");
const bool = (value: unknown) => value === true;
const date = (value: unknown) => { const v = text(value, 30); return /^\d{4}-\d{2}-\d{2}/.test(v) ? v.slice(0, 10) : ""; };

/** HIBP descriptions are HTML from a trusted source; we still show them only as text. */
function plainText(html: string): string {
  return html
    .replace(/<a\s[^>]*>(.*?)<\/a>/gi, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/&quot;/g, "\"").replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 2_000);
}

function breach(raw: Record<string, unknown>): Breach {
  const logo = text(raw.LogoPath, 500);
  return {
    name: text(raw.Name, 120),
    title: text(raw.Title, 160) || text(raw.Name, 120),
    domain: text(raw.Domain, 253),
    breachDate: date(raw.BreachDate),
    addedDate: date(raw.AddedDate),
    pwnCount: Number.isFinite(raw.PwnCount) ? Number(raw.PwnCount) : 0,
    dataClasses: Array.isArray(raw.DataClasses) ? raw.DataClasses.map((v) => text(v, 80)).filter(Boolean).slice(0, 60) : [],
    verified: bool(raw.IsVerified),
    fabricated: bool(raw.IsFabricated),
    spamList: bool(raw.IsSpamList),
    malware: bool(raw.IsMalware),
    stealerLog: bool(raw.IsStealerLog),
    logo: /^https:\/\/(?:[a-z0-9-]+\.)*haveibeenpwned\.com\//i.test(logo) ? logo : null,
  };
}

function rows(data: unknown): Record<string, unknown>[] {
  return Array.isArray(data) ? data.filter((v): v is Record<string, unknown> => Boolean(v) && typeof v === "object").slice(0, 500) : [];
}

const newestFirst = (a: Breach, b: Breach) => b.breachDate.localeCompare(a.breachDate) || a.title.localeCompare(b.title);

export async function breachesFor(email: string): Promise<Breach[]> {
  const data = await call(`breachedaccount/${encodeURIComponent(email)}?truncateResponse=false`);
  return rows(data).map(breach).filter((b) => b.name).sort(newestFirst);
}

export async function detailedBreachesFor(email: string): Promise<DetailedBreach[]> {
  const data = await call(`breachedaccount/${encodeURIComponent(email)}?truncateResponse=false`);
  return rows(data)
    .map((raw) => {
      const disclosure = text(raw.DisclosureUrl, 500);
      return { ...breach(raw), description: plainText(text(raw.Description, 20_000)), disclosureUrl: /^https:\/\//i.test(disclosure) ? disclosure : null };
    })
    .filter((b) => b.name)
    .sort(newestFirst);
}

/**
 * Pastes need an HIBP Core plan or higher. On a lower plan HIBP answers 401 or 403,
 * which we report as "not included" rather than an outage.
 */
export async function pastesFor(email: string): Promise<{ pastes: Paste[] | null; note: string | null }> {
  try {
    const data = await call(`pasteaccount/${encodeURIComponent(email)}`);
    const pastes = rows(data).map((raw) => ({
      source: text(raw.Source, 40),
      id: text(raw.Id, 200),
      title: text(raw.Title, 300) || null,
      date: date(raw.Date) || null,
      emailCount: Number.isFinite(raw.EmailCount) ? Number(raw.EmailCount) : 0,
    }));
    return { pastes, note: null };
  } catch (error) {
    if (error instanceof HibpError && error.status === 503) return { pastes: null, note: "Paste search isn't available on the current data plan." };
    if (error instanceof HibpError) return { pastes: null, note: "Paste search couldn't be completed this time." };
    throw error;
  }
}
