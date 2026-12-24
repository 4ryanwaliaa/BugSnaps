import { GRADE_PENALTY, gradeFor, type SecurityCheckReport } from "@/lib/domain-intel/report";
import type { SavedIssue, SavedSite } from "@/lib/my-sites/types";

const MAX_ISSUES = 60;

/** Which issues each lookup can find, by the wording of `unchecked` in findings.ts and web-findings.ts. */
const LOOKUPS: [startsWith: string, issues: RegExp][] = [
  ["Certificate Transparency", /^ct-/],
  ["Website headers", /^(web|hdr|tls-(?!rpt)|cookie|security-txt)/],
  ["TLS certificate", /^tls-(?!rpt)/],
  ["HTTP to HTTPS", /^web-/],
  ["SPF record", /^spf-/],
  ["Full SPF", /^spf-lookup/],
  ["DMARC", /^dmarc-/],
  ["MX records", /^(no-mx|mta-sts|tls-rpt|dkim)/],
  ["DNSSEC", /^dnssec-/],
  ["Nameservers", /^single-/],
  ["CAA", /^caa-/],
];

/** An issue that isn't in this report: is it gone, or did nobody look? A lookup we don't know could have found anything. */
function wasLookedFor(id: string, report: SecurityCheckReport): boolean {
  // This lookup can fail without being listed, so only its own pass counts.
  if (id === "mta-sts-missing") return report.passes.some((pass) => pass.id === "mta-sts-present");
  return report.unchecked.every((text) => {
    const lookup = LOOKUPS.find(([start]) => text.startsWith(start));
    return lookup ? !lookup[1].test(id) : false;
  });
}

/**
 * This check next to the last one. Notes (severity "info") are left out: they
 * cost no points and would make every change look bigger than it is.
 *
 * An issue that couldn't be looked for again stays on the list and in the
 * score, so a lookup that failed never passes for a fix.
 */
export function compareCheck(report: SecurityCheckReport, before: SavedSite | null): SavedSite {
  const found: SavedIssue[] = report.findings
    .filter((finding) => finding.severity !== "info")
    .map(({ id, title, severity }) => ({ id, title, severity }));
  const now = new Set(found.map((issue) => issue.id));
  const earlier = new Set(before?.issues.map((issue) => issue.id));
  const gone = before?.issues.filter((issue) => !now.has(issue.id)) ?? [];
  const fixed = gone.filter((issue) => wasLookedFor(issue.id, report));
  const unsure = gone.filter((issue) => !fixed.includes(issue));
  const score = Math.max(0, report.score - unsure.reduce((sum, issue) => sum + GRADE_PENALTY[issue.severity], 0));

  return {
    domain: report.domain,
    checkedAt: report.analyzedAt,
    grade: gradeFor(score),
    score,
    issues: [...found, ...unsure].slice(0, MAX_ISSUES),
    change: before && {
      since: before.checkedAt,
      grade: before.grade,
      score: before.score,
      fixed: fixed.map((issue) => issue.title),
      added: found.filter((issue) => !earlier.has(issue.id)).map((issue) => issue.title),
      unsure: unsure.map((issue) => issue.title),
    },
  };
}
