/*
 * Facts about an email address that need no breach data: is it well formed,
 * who hosts the mailbox, and does its domain protect itself against spoofing
 * (SPF, DMARC). DNS goes to Cloudflare's public DNS-over-HTTPS resolver from
 * the server, and only the domain is sent, never the full address.
 */
import type { CheckState, DomainFacts } from "@/lib/email-exposure/types";

const DOH = "https://cloudflare-dns.com/dns-query";

/** Lower-cased, trimmed, and checked against a practical (not RFC-complete) pattern. */
export function normalizeEmail(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const email = input.trim().toLowerCase();
  if (email.length > 254 || email.length < 6) return null;
  const match = /^([a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64})@([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+)$/.exec(email);
  if (!match) return null;
  const [, local, domain] = match;
  if (local.startsWith(".") || local.endsWith(".") || local.includes("..")) return null;
  const tld = domain.split(".").pop() ?? "";
  if (!/^[a-z]{2,63}$|^xn--[a-z0-9-]{2,59}$/.test(tld)) return null;
  if (["localhost", "local", "internal", "invalid", "test", "example"].includes(tld)) return null;
  return email;
}

const FREE_PROVIDERS: Record<string, string> = {
  "gmail.com": "Gmail", "googlemail.com": "Gmail",
  "outlook.com": "Outlook", "hotmail.com": "Outlook", "live.com": "Outlook", "msn.com": "Outlook", "outlook.in": "Outlook", "hotmail.co.uk": "Outlook",
  "yahoo.com": "Yahoo Mail", "yahoo.co.in": "Yahoo Mail", "ymail.com": "Yahoo Mail", "rocketmail.com": "Yahoo Mail", "yahoo.co.uk": "Yahoo Mail",
  "icloud.com": "iCloud Mail", "me.com": "iCloud Mail", "mac.com": "iCloud Mail",
  "proton.me": "Proton Mail", "protonmail.com": "Proton Mail", "pm.me": "Proton Mail",
  "zohomail.in": "Zoho Mail", "zoho.com": "Zoho Mail", "zohomail.com": "Zoho Mail",
  "rediffmail.com": "Rediffmail", "aol.com": "AOL Mail", "gmx.com": "GMX", "gmx.net": "GMX", "mail.com": "Mail.com",
  "yandex.com": "Yandex Mail", "yandex.ru": "Yandex Mail", "tutanota.com": "Tuta", "tuta.io": "Tuta", "fastmail.com": "Fastmail",
};

// Common throwaway-inbox domains. Not exhaustive; it's a hint, not a verdict.
const DISPOSABLE = new Set([
  "mailinator.com", "guerrillamail.com", "guerrillamail.info", "sharklasers.com", "10minutemail.com", "temp-mail.org", "tempmail.com",
  "yopmail.com", "trashmail.com", "getnada.com", "dispostable.com", "maildrop.cc", "throwawaymail.com", "fakeinbox.com", "mailnesia.com",
  "mintemail.com", "mohmal.com", "emailondeck.com", "tempail.com", "burnermail.io", "spamgourmet.com", "mytemp.email", "tempr.email",
]);

const MX_PROVIDERS: [RegExp, string][] = [
  [/(^|\.)google(mail)?\.com$|\.googlemail\.com$|aspmx\.l\.google\.com$/i, "Google Workspace"],
  [/\.mail\.protection\.outlook\.com$|\.outlook\.com$/i, "Microsoft 365"],
  [/\.zoho\.(com|in|eu)$/i, "Zoho Mail"],
  [/\.protonmail\.ch$/i, "Proton Mail"],
  [/\.yahoodns\.net$/i, "Yahoo Mail"],
  [/\.icloud\.com$/i, "iCloud Mail"],
  [/\.messagingengine\.com$/i, "Fastmail"],
  [/\.secureserver\.net$/i, "GoDaddy email"],
  [/\.hostinger\.com$/i, "Hostinger email"],
  [/\.amazonaws\.com$|\.awsapps\.com$/i, "Amazon WorkMail / SES"],
  [/\.mimecast\.com$/i, "Mimecast"],
  [/\.pphosted\.com$/i, "Proofpoint"],
];

async function txt(name: string, type: "MX" | "TXT"): Promise<string[] | null> {
  try {
    const url = new URL(DOH);
    url.searchParams.set("name", name);
    url.searchParams.set("type", type);
    const response = await fetch(url, { headers: { accept: "application/dns-json" }, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(4_000) });
    if (!response.ok) return null;
    const data = (await response.json()) as { Status?: number; Answer?: { type: number; data: string }[] };
    if (data.Status === 3) return []; // NXDOMAIN
    if (data.Status !== 0) return null;
    const wanted = type === "MX" ? 15 : 16;
    return (data.Answer ?? []).filter((a) => a.type === wanted).map((a) => String(a.data).slice(0, 1_000));
  } catch {
    return null;
  }
}

const unquote = (record: string) => record.replace(/"\s*"/g, "").replace(/^"|"$/g, "");

export async function domainFacts(email: string): Promise<DomainFacts> {
  const domain = email.split("@")[1];
  const [mxRaw, rootTxt, dmarcTxt] = await Promise.all([txt(domain, "MX"), txt(domain, "TXT"), txt(`_dmarc.${domain}`, "TXT")]);

  const hosts = (mxRaw ?? []).map((r) => r.split(/\s+/).pop()?.replace(/\.$/, "").toLowerCase() ?? "").filter(Boolean).slice(0, 10);
  const mxState: CheckState = mxRaw === null ? "unknown" : hosts.length ? "pass" : "fail";
  const hostedBy = MX_PROVIDERS.find(([pattern]) => hosts.some((h) => pattern.test(h)))?.[1] ?? null;
  const free = FREE_PROVIDERS[domain];

  const spfRecord = rootTxt?.map(unquote).find((r) => /^v=spf1\b/i.test(r)) ?? null;
  let spf: DomainFacts["spf"];
  if (rootTxt === null) spf = { state: "unknown", record: null, detail: "The DNS lookup didn't answer." };
  else if (!spfRecord) spf = { state: "fail", record: null, detail: "No SPF record, so receiving servers can't tell which servers may send mail for this domain." };
  else if (/[-~]all\b/i.test(spfRecord)) spf = { state: "pass", record: spfRecord, detail: "An SPF record lists the servers allowed to send mail for this domain." };
  else spf = { state: "warn", record: spfRecord, detail: "An SPF record exists but doesn't tell receivers to reject or flag other senders." };

  const dmarcRecord = dmarcTxt?.map(unquote).find((r) => /^v=DMARC1\b/i.test(r)) ?? null;
  const policy = dmarcRecord ? (/\bp=(none|quarantine|reject)\b/i.exec(dmarcRecord)?.[1]?.toLowerCase() ?? null) : null;
  let dmarc: DomainFacts["dmarc"];
  if (dmarcTxt === null) dmarc = { state: "unknown", record: null, policy: null, detail: "The DNS lookup didn't answer." };
  else if (!dmarcRecord) dmarc = { state: "fail", record: null, policy: null, detail: "No DMARC record, so emails pretending to come from this domain aren't blocked." };
  else if (policy === "reject" || policy === "quarantine") dmarc = { state: "pass", record: dmarcRecord, policy, detail: `DMARC is set to "${policy}", so spoofed emails from this domain are ${policy === "reject" ? "rejected" : "sent to spam"}.` };
  else dmarc = { state: "warn", record: dmarcRecord, policy, detail: "DMARC is only monitoring (p=none), so spoofed emails from this domain still get delivered." };

  return {
    domain,
    provider: free ?? hostedBy,
    freeProvider: Boolean(free),
    disposable: DISPOSABLE.has(domain),
    mx: { state: mxState, hosts },
    spf,
    dmarc,
  };
}
