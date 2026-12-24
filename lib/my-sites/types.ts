import type { Grade } from "@/lib/domain-intel/report";
import type { Severity } from "@/lib/domain-intel/findings";

/** Websites one free account can keep. */
export const MAX_SITES = 5;

/** Where the free check leaves the domain to save. Read once, in the same tab, after signing in. */
export const SAVE_SITE_KEY = "bugsnaps:save-site";

export type SavedIssue = { id: string; title: string; severity: Severity };

export type SavedSite = {
  domain: string;
  checkedAt: string;
  grade: Grade;
  score: number;
  issues: SavedIssue[];
  /** Compared with the check before this one. Null after the first check. */
  change: {
    since: string;
    grade: Grade;
    score: number;
    fixed: string[];
    added: string[];
    /** Couldn't be looked for again, so still listed and still counted. */
    unsure: string[];
  } | null;
};

/** /my-sites, with a domain filled in but not saved: only a click or the check itself saves. */
export const mySitesUrl = (domain?: string) => (domain ? `/my-sites?site=${encodeURIComponent(domain)}` : "/my-sites");
