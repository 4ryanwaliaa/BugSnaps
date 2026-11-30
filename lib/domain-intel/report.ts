/**
 * The instant security check: DNS, email authentication, certificate
 * transparency and the website's public response, gathered in parallel and
 * turned into one graded report.
 *
 * The grade is deliberately simple and shown to the visitor with its formula:
 * start at 100, subtract 40 per critical, 20 per high, 8 per medium and 3 per
 * low finding. Informational notes cost nothing. It summarises these passive
 * checks only - it is not a verdict on the application's security.
 */

import { collectProfile } from "./collect";
import { buildFindings, type Finding, type Pass, type Severity } from "./findings";
import { inspectWebsite } from "./web";
import { buildWebFindings } from "./web-findings";

export type Category = "website" | "email" | "dns";
export type Grade = "A" | "B" | "C" | "D" | "F";

export type CheckFinding = Finding & { category: Category };
export type CheckPass = Pass & { category: Category };

export type SecurityCheckReport = {
  domain: string;
  apex: string;
  analyzedAt: string;
  grade: Grade;
  score: number;
  counts: Record<Severity, number>;
  findings: CheckFinding[];
  passes: CheckPass[];
  unchecked: string[];
  facts: {
    reachable: boolean;
    finalUrl: string | null;
    tlsIssuer: string | null;
    tlsDaysLeft: number | null;
    mailProvider: string | null;
    nameservers: string[];
    publicHostnames: number;
  };
};

const SEVERITY_ORDER: Severity[] = ["critical", "high", "medium", "low", "info"];
export const GRADE_PENALTY: Record<Severity, number> = { critical: 40, high: 20, medium: 8, low: 3, info: 0 };

function categorize(id: string): Category {
  if (/^(web|hdr|tls-(untrusted|expiring|valid)|cookie|security-txt)/.test(id)) return "website";
  if (/^(spf|dmarc|dkim|mta-sts|tls-rpt|no-mx)/.test(id)) return "email";
  return "dns";
}

export function gradeFor(score: number): Grade {
  if (score >= 90) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  if (score >= 40) return "D";
  return "F";
}

export class DoesNotResolve extends Error {}

export async function runSecurityCheck(domain: string): Promise<SecurityCheckReport> {
  const [profile, web] = await Promise.all([collectProfile(domain), inspectWebsite(domain)]);

  const resolves =
    profile.addresses.ipv4.length > 0 ||
    profile.addresses.ipv6.length > 0 ||
    profile.nameservers.value.length > 0 ||
    profile.mail.exchangers.length > 0;
  if (!resolves && profile.addresses.status !== "unavailable" && web.status !== "ok") {
    throw new DoesNotResolve(domain);
  }

  const dnsReport = buildFindings(profile);
  const webReport = buildWebFindings(web, domain);

  const findings: CheckFinding[] = [...webReport.findings, ...dnsReport.findings]
    .map((f) => ({ ...f, category: categorize(f.id) }))
    .sort((a, b) => SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity));
  const passes: CheckPass[] = [...webReport.passes, ...dnsReport.passes].map((p) => ({ ...p, category: categorize(p.id) }));

  const counts = Object.fromEntries(
    SEVERITY_ORDER.map((s) => [s, findings.filter((f) => f.severity === s).length]),
  ) as Record<Severity, number>;
  const score = Math.max(0, 100 - SEVERITY_ORDER.reduce((sum, s) => sum + counts[s] * GRADE_PENALTY[s], 0));

  return {
    domain,
    apex: profile.apex,
    analyzedAt: new Date().toISOString(),
    grade: gradeFor(score),
    score,
    counts,
    findings,
    passes,
    unchecked: [...webReport.unchecked, ...dnsReport.unchecked],
    facts: {
      reachable: web.status === "ok",
      finalUrl: web.finalUrl,
      tlsIssuer: web.tls?.issuer ?? null,
      tlsDaysLeft: web.tls?.daysLeft ?? null,
      mailProvider: profile.mail.provider,
      nameservers: profile.nameservers.value.slice(0, 4),
      publicHostnames: profile.certificates.status === "ok" ? profile.certificates.hostnames.length : 0,
    },
  };
}
