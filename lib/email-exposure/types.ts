/*
 * Email Exposure Check: shapes shared by the API routes and the page.
 *
 * Two levels of detail, and the line between them is the whole safety model:
 *
 *  - The public lookup (anyone, any address) returns breach names, dates and
 *    the *kinds* of data exposed, leaving out sensitive sites (adult, dating).
 *  - The full report is only ever built for the address in the caller's own
 *    verified Firebase sign-in. The API never accepts an address for it, so
 *    nobody can pull a full report on someone else's email.
 *
 * No route ever returns leaked values (passwords, numbers, addresses). BugSnaps
 * does not hold breach data; it asks LeakCheck (lib/email-exposure/leakcheck.ts),
 * which does not hand values out to us either.
 */

export interface Breach {
  name: string;
  title: string;
  domain: string;
  /** YYYY-MM-DD or YYYY-MM, when the breach happened (as reported); "" if unknown. */
  breachDate: string;
  /** YYYY-MM-DD, when the source loaded it; "" if unknown. */
  addedDate: string;
  /** Accounts in the breach; 0 when the source doesn't say. */
  pwnCount: number;
  /** Kinds of data this breach exposed; empty when the source only reports them per address. */
  dataClasses: string[];
  /** null when the source doesn't say whether the breach was verified. */
  verified: boolean | null;
  fabricated: boolean;
  spamList: boolean;
  malware: boolean;
  stealerLog: boolean;
  logo: string | null;
}

/** A breach in the full report: the public fields plus HIBP's write-up as plain text. */
export interface DetailedBreach extends Breach {
  description: string;
  disclosureUrl: string | null;
}

export interface Paste {
  source: string;
  id: string;
  title: string | null;
  date: string | null;
  emailCount: number;
}

export type ExposureLevel = "none" | "low" | "medium" | "high";

export interface ExposureSummary {
  level: ExposureLevel;
  breachCount: number;
  /** Data class → how many breaches exposed it, most frequent first. */
  dataTypes: { name: string; count: number }[];
  firstBreach: string | null;
  latestBreach: string | null;
  /** How many breaches included a password, or null when the source can't say per breach. */
  passwordsExposed: number | null;
  /** Whether any record for the address included a password. */
  passwordLeaked: boolean;
  /** Plain sentence explaining why the level is what it is. */
  reason: string;
}

export type CheckState = "pass" | "warn" | "fail" | "unknown";

export interface DomainFacts {
  domain: string;
  /** Gmail, Outlook, Proton … or null for a custom domain. */
  provider: string | null;
  freeProvider: boolean;
  disposable: boolean;
  mx: { state: CheckState; hosts: string[] };
  spf: { state: CheckState; record: string | null; detail: string };
  dmarc: { state: CheckState; record: string | null; policy: string | null; detail: string };
}

export interface LookupResult {
  email: string;
  checkedAt: string;
  breaches: Breach[];
  summary: ExposureSummary;
  domain: DomainFacts | null;
  source: { name: string; url: string };
  /** Breaches on sensitive sites left out of the public lookup (shown only in the owner's report). */
  hiddenSensitive: number;
  /** The exact value sent to the breach database: a 24-character SHA-256 prefix, never the address. */
  queriedHash: string;
}

export interface PublicProfile {
  /** Whether a public Gravatar profile exists for the address. */
  found: boolean;
  displayName: string | null;
  location: string | null;
  jobTitle: string | null;
  company: string | null;
  hasAvatar: boolean;
  profileUrl: string | null;
  links: { label: string; url: string }[];
  verifiedAccounts: { service: string; url: string }[];
  /** Set when the lookup could not be completed. */
  unavailable?: boolean;
}

export interface ActionItem {
  id: string;
  priority: "now" | "soon" | "later";
  title: string;
  detail: string;
  /** Breaches this action comes from (titles), if any. */
  because: string[];
}

export interface FullReport extends Omit<LookupResult, "breaches"> {
  breaches: DetailedBreach[];
  pastes: Paste[] | null;
  /** Why pastes is null (the data source has no paste search). */
  pastesNote: string | null;
  profile: PublicProfile;
  actions: ActionItem[];
}

export interface AccessState {
  email: string;
  emailVerified: boolean;
  premium: boolean;
  /** When the current Email Breach Check pass ends (ISO), if there is one. */
  expiresAt: string | null;
  /** Why premium is unavailable, in a sentence the page can show. */
  reason: string | null;
}
