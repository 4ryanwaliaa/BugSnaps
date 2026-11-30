/*
 * Email Exposure Check: shapes shared by the API routes and the page.
 *
 * Two levels of detail, and the line between them is the whole safety model:
 *
 *  - The public lookup (anyone, any address) returns what Have I Been Pwned
 *    shows publicly: breach names, dates and the *kinds* of data exposed.
 *  - The full report is only ever built for the address in the caller's own
 *    verified Firebase sign-in. The API never accepts an address for it, so
 *    nobody can pull a full report on someone else's email.
 *
 * No route ever returns leaked values (passwords, numbers, addresses). BugSnaps
 * does not hold breach data; it asks HIBP, which does not hand values out either.
 */

export interface Breach {
  name: string;
  title: string;
  domain: string;
  /** YYYY-MM-DD, when the breach happened (as reported). */
  breachDate: string;
  /** YYYY-MM-DD, when HIBP loaded it. */
  addedDate: string;
  pwnCount: number;
  dataClasses: string[];
  verified: boolean;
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
  passwordsExposed: number;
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
  source: { name: "Have I Been Pwned"; url: "https://haveibeenpwned.com" };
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
  /** null when the HIBP plan in use does not include paste search. */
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
