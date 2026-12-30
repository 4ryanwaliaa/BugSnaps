import type { MetadataRoute } from "next";
import { competitors, versusPath } from "@/lib/competitors";
import { SECURITY_GUIDES, guidePath } from "@/lib/security-guides";
import { SECURITY_USE_CASES, useCasePath } from "@/lib/security-use-cases";
import { ALTERNATIVE_PAGES, alternativePath } from "@/lib/alternatives";
import { PROMO_HUB_PATH, PROMO_PAGES, promoPath } from "@/lib/promo-pages";

/*
 * Every indexable page on the site, in one list. The sitemap is generated from
 * it, so a new page appears in the sitemap by being added here - and a page
 * that isn't a real, indexable URL (the signed-in app, the API) is simply
 * never added. `priority` is relative importance, not a ranking promise.
 */

type ChangeFrequency = NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;

export interface IndexableRoute {
  path: string;
  changeFrequency: ChangeFrequency;
  priority: number;
  /** Date of a substantive content change, not the date of each build. */
  lastModified?: string;
}

export const INDEXABLE_ROUTES: IndexableRoute[] = [
  { path: "/", changeFrequency: "weekly", priority: 1.0, lastModified: "2026-12-24" },
  { path: "/vulnerability-guides", changeFrequency: "weekly", priority: 0.8, lastModified: "2026-10-22" },

  // Product
  { path: "/watch", changeFrequency: "monthly", priority: 0.7, lastModified: "2026-12-24" },
  ...(["mypentest", "phishlens", "endpointradar", "myrecon"] as const).map((id) => ({ path: `/watch/${id}`, changeFrequency: "monthly" as const, priority: 0.6, lastModified: "2026-12-24" })),
  { path: "/phishing-detector", changeFrequency: "monthly", priority: 0.8, lastModified: "2026-12-27" },
  { path: "/small-business-cybersecurity-tools", changeFrequency: "monthly", priority: 0.8, lastModified: "2026-12-16" },
  { path: "/wifi-device-checker", changeFrequency: "monthly", priority: 0.9, lastModified: "2026-12-27" },
  { path: "/endpointradar/scan", changeFrequency: "monthly", priority: 0.9, lastModified: "2026-12-27" },
  { path: "/suspicious-command-checker", changeFrequency: "monthly", priority: 0.9, lastModified: "2026-12-27" },
  { path: "/free-tools", changeFrequency: "weekly", priority: 0.9, lastModified: "2026-12-27" },
  { path: "/free-website-security-check", changeFrequency: "weekly", priority: 0.9, lastModified: "2026-12-27" },
  { path: "/security-headers-checker", changeFrequency: "monthly", priority: 0.8, lastModified: "2026-12-27" },
  { path: "/spf-dmarc-checker", changeFrequency: "monthly", priority: 0.8, lastModified: "2026-12-27" },
  { path: "/ssl-certificate-checker", changeFrequency: "monthly", priority: 0.8, lastModified: "2026-12-27" },
  { path: "/mypentest", changeFrequency: "weekly", priority: 0.9, lastModified: "2026-12-24" },
  { path: "/endpointradar", changeFrequency: "monthly", priority: 0.8, lastModified: "2026-12-27" },
  { path: "/email-breach-check", changeFrequency: "monthly", priority: 0.8, lastModified: "2026-12-27" },
  { path: "/myrecon", changeFrequency: "weekly", priority: 0.9, lastModified: "2026-12-24" },
  { path: "/free-ai-pentesting", changeFrequency: "weekly", priority: 0.9, lastModified: "2026-12-24" },
  { path: "/website-pentesting-ai", changeFrequency: "weekly", priority: 0.9, lastModified: "2026-10-23" },
  { path: "/ai-penetration-testing", changeFrequency: "weekly", priority: 0.9, lastModified: "2026-10-23" },
  { path: "/mypentest/example-report", changeFrequency: "monthly", priority: 0.6, lastModified: "2026-11-21" },
  { path: "/mypentest/how-to-use", changeFrequency: "monthly", priority: 0.6, lastModified: "2026-12-24" },
  { path: "/mypentest/php2shell", changeFrequency: "monthly", priority: 0.6, lastModified: "2026-10-28" },
  { path: "/products", changeFrequency: "monthly", priority: 0.6, lastModified: "2026-12-16" },
  { path: "/pricing", changeFrequency: "monthly", priority: 0.7, lastModified: "2026-12-24" },
  { path: "/open-source", changeFrequency: "monthly", priority: 0.7, lastModified: "2026-12-01" },
  { path: "/community", changeFrequency: "monthly", priority: 0.7, lastModified: "2026-12-01" },

  // Services
  { path: "/services", changeFrequency: "monthly", priority: 0.7, lastModified: "2026-10-08" },
  { path: "/penetration-testing", changeFrequency: "monthly", priority: 0.8, lastModified: "2026-10-08" },
  { path: "/web-application-pentesting", changeFrequency: "monthly", priority: 0.8, lastModified: "2026-10-08" },
  { path: "/api-security-testing", changeFrequency: "monthly", priority: 0.8, lastModified: "2026-11-08" },
  { path: "/network-pentesting", changeFrequency: "monthly", priority: 0.7, lastModified: "2026-10-08" },
  { path: "/cloud-penetration-testing", changeFrequency: "monthly", priority: 0.8, lastModified: "2026-10-08" },
  { path: "/reconnaissance", changeFrequency: "monthly", priority: 0.8, lastModified: "2026-10-08" },
  { path: "/continuous-penetration-testing", changeFrequency: "weekly", priority: 0.8, lastModified: "2026-10-08" },

  // Solutions
  { path: PROMO_HUB_PATH, changeFrequency: "weekly", priority: 0.85, lastModified: "2026-12-01" },
  { path: "/solutions/saas-penetration-testing", changeFrequency: "monthly", priority: 0.8, lastModified: "2026-10-08" },
  { path: "/solutions/fintech-penetration-testing", changeFrequency: "monthly", priority: 0.8, lastModified: "2026-10-08" },
  { path: "/solutions/startup-penetration-testing", changeFrequency: "monthly", priority: 0.8, lastModified: "2026-11-01" },
  { path: "/solutions/soc2-penetration-testing", changeFrequency: "monthly", priority: 0.8, lastModified: "2026-10-08" },
  { path: "/solutions/api-penetration-testing", changeFrequency: "monthly", priority: 0.8, lastModified: "2026-10-08" },
  ...PROMO_PAGES.map((p): { path: string; changeFrequency: "monthly"; priority: number; lastModified: string } => ({
    path: promoPath(p.slug),
    changeFrequency: "monthly",
    priority: 0.75,
    lastModified: p.updated,
  })),

  // Comparisons
  { path: "/us-vs-competitors", changeFrequency: "weekly", priority: 0.9, lastModified: "2026-10-08" },
  { path: "/benchmarks", changeFrequency: "weekly", priority: 0.9, lastModified: "2026-11-26" },
  { path: "/benchmarks/phishing-link-checker", changeFrequency: "monthly", priority: 0.7, lastModified: "2026-11-27" },
  { path: "/improvements", changeFrequency: "monthly", priority: 0.8, lastModified: "2026-10-08" },
  { path: "/why-bugsnaps", changeFrequency: "monthly", priority: 0.8, lastModified: "2026-10-08" },
  { path: "/compare/mypentest-vs-ai-assistants", changeFrequency: "monthly", priority: 0.8, lastModified: "2026-10-08" },
  { path: "/compare", changeFrequency: "monthly", priority: 0.6, lastModified: "2026-12-13" },
  { path: "/compare/phishing-link-checkers", changeFrequency: "monthly", priority: 0.7, lastModified: "2026-11-26" },
  { path: "/compare/windows-edr-posture-tools", changeFrequency: "monthly", priority: 0.8, lastModified: "2026-12-30" },
  { path: "/compare/free-website-security-scanners", changeFrequency: "monthly", priority: 0.8, lastModified: "2026-12-30" },
  { path: "/compare/mypentest-vs-vulnerability-scanners", changeFrequency: "monthly", priority: 0.6, lastModified: "2026-11-21" },
  { path: "/compare/bugsnaps-vs-traditional-pentest", changeFrequency: "monthly", priority: 0.6, lastModified: "2026-11-21" },
  { path: "/compare/automated-vs-manual-penetration-testing", changeFrequency: "monthly", priority: 0.6, lastModified: "2026-11-21" },
  ...competitors.map((c) => ({ path: versusPath(c.slug), changeFrequency: "monthly" as const, priority: 0.7,
    lastModified: c.checkedOn })),

  // Content
  { path: "/blog", changeFrequency: "weekly", priority: 0.6, lastModified: "2026-11-21" },
  { path: "/security-playbooks", changeFrequency: "monthly", priority: 0.7, lastModified: "2026-10-28" },
  { path: "/resources", changeFrequency: "monthly", priority: 0.7, lastModified: "2026-12-08" },
  { path: "/website-security-checklist", changeFrequency: "monthly", priority: 0.7, lastModified: "2026-11-26" },
  { path: "/security-readiness", changeFrequency: "weekly", priority: 0.9, lastModified: "2026-12-24" },
  { path: "/guides", changeFrequency: "monthly", priority: 0.7, lastModified: "2026-11-01" },
  ...SECURITY_GUIDES.map((g) => ({ path: guidePath(g.slug), changeFrequency: "monthly" as const,
    priority: 0.6, lastModified: g.updated })),
  { path: "/use-cases", changeFrequency: "monthly", priority: 0.7, lastModified: "2026-10-02" },
  ...SECURITY_USE_CASES.map((u) => ({ path: useCasePath(u.slug), changeFrequency: "monthly" as const,
    priority: 0.6, lastModified: u.updated })),
  { path: "/alternatives", changeFrequency: "monthly", priority: 0.7, lastModified: "2026-12-13" },
  ...ALTERNATIVE_PAGES.map((a) => ({ path: alternativePath(a.slug), changeFrequency: "monthly" as const,
    priority: 0.6, lastModified: a.updated })),
  { path: "/site-map", changeFrequency: "monthly", priority: 0.3, lastModified: "2026-11-25" },

  // Company
  { path: "/security", changeFrequency: "monthly", priority: 0.7, lastModified: "2026-12-24" },
  { path: "/about", changeFrequency: "monthly", priority: 0.6, lastModified: "2026-10-08" },
  { path: "/contact", changeFrequency: "yearly", priority: 0.5, lastModified: "2026-10-08" },
  { path: "/careers", changeFrequency: "monthly", priority: 0.4, lastModified: "2026-11-21" },
  { path: "/personal", changeFrequency: "monthly", priority: 0.6, lastModified: "2026-11-21" },

  // Legal
  { path: "/privacy", changeFrequency: "yearly", priority: 0.2, lastModified: "2026-12-24" },
  { path: "/terms", changeFrequency: "yearly", priority: 0.2, lastModified: "2026-12-24" },
  { path: "/refund-policy", changeFrequency: "yearly", priority: 0.3, lastModified: "2026-12-24" },
  { path: "/responsible-disclosure", changeFrequency: "yearly", priority: 0.2, lastModified: "2026-11-21" },
];
