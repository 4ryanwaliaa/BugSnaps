import type { Metadata } from "next";
import Link from "@/components/site/content-link";
import { ArrowRight } from "lucide-react";
import { CtaBand, JsonLd, PageHeader, Section, SiteShell } from "@/components/site/page-parts";
import { absoluteUrl, pageMetadata } from "@/lib/site";

const resourceMetadata = pageMetadata({
  title: "Security Testing Resources, Guides & Templates",
  description: "Plan an authorized security assessment with practical guides, app testing workflows, CSV templates, and sourced tool comparisons.",
  path: "/resources",
});

export const metadata: Metadata = {
  ...resourceMetadata,
  alternates: {
    ...resourceMetadata.alternates,
    types: { "application/atom+xml": absoluteUrl("/resources/atom.xml") },
  },
};

const collections = [
  { title: "Free security tools", path: "/free-tools", text: "Find the right free check for a website, suspicious link, device inventory, or public footprint." },
  { title: "Website security checklist before launch", path: "/website-security-checklist", text: "Review HTTPS, access, backups and alerts. Download a CSV to record evidence and sign off on a release." },
  { title: "Website incident response checklist", path: "/blog/suspected-rce-website-incident-response-checklist", text: "Preserve evidence after suspected server compromise and use a worked timeline to brief your response lead." },
  { title: "Phishing link checker comparison", path: "/compare/phishing-link-checkers", text: "Compare five tools, including PhishLens and CheckPhish, by what they check and what you share." },
  { title: "Report phishing in Gmail or Outlook", path: "/guides/phishing-email-evidence-preservation", text: "Find the web reporting controls, preserve the original email and download a text template for your IT report." },
  { title: "What to do after clicking a phishing link", path: "/guides/phishing-click-incident-triage", text: "Choose your next step based on whether you opened the page, entered account details, or downloaded a file." },
  { title: "PhishLens offline benchmark", path: "/benchmarks/phishing-link-checker", text: "See offline verdicts for 141,480 threat-listed hostnames and 17,149 registered .gov domains, with aggregate downloads." },
  { title: "Browser extension security assessment", path: "/blog/browser-extension-security-assessment", text: "Review a browser extension’s manifest, requested hosts, and access in a managed profile." },
  { title: "Reconciling Windows software inventories", path: "/blog/reconcile-windows-software-inventories", text: "Compare local and central software records using a five-row example." },
  { title: "Windows Security Protection History", path: "/guides/windows-security-protection-history", text: "Find recent Windows Security alerts, understand what the action cards mean and record details for IT." },
  { title: "Security playbooks", path: "/security-playbooks", text: "Choose a practical starting point for applications, APIs, Windows endpoints, digital footprints, suspicious links and broader assessments." },
  { title: "React2Shell and framework vulnerability guides", path: "/vulnerability-guides", text: "Check advisory names, affected deployments, framework patches and scan evidence across a connected collection of practical guides." },
  { title: "API security test cases (CSV)", path: "/guides/api-security-test-cases", text: "Download eight starting cases with positive controls, expected behavior and evidence fields." },
  { title: "Pentest findings and retest template", path: "/guides/pentest-report-template", text: "Download a blank findings register and learn what to include in scope, executive summaries and retests." },
  { title: "Security readiness and scope", path: "/security-readiness", text: "Review authorization, assessment boundaries, report limitations and when to bring in an expert penetration tester." },
  { title: "Pentesting benchmark methodology", path: "/benchmarks", text: "A reproducible protocol for detection, evidence, false positives and operating cost, with recording templates. Measured head-to-head results are pending." },
  { title: "Improve your website security", path: "/improvements", text: "Turn a vulnerability finding into a fix, prioritize engineering work and retest the affected path before closing the issue." },
  { title: "Why give BugSnaps a try?", path: "/why-bugsnaps", text: "See who MyPentest fits, what the free trial shows and how to evaluate the product on an application you own." },
  { title: "MyPentest vs AI assistants", path: "/compare/mypentest-vs-ai-assistants", text: "Compare a scoped web security assessment with ChatGPT, Claude Code and general AI workflow automation." },
  { title: "Security testing guides", path: "/guides", text: "Understand access control, API weaknesses, sessions, configuration and evidence. Each guide explains what to check, what a result means, and what still needs review." },
  { title: "Testing for your application", path: "/use-cases", text: "Build a scoped workflow for SaaS, ecommerce, multi-tenant services, authenticated applications and release checks. Start with roles and assets, then decide which tests fit." },
  { title: "Compare security tools", path: "/compare", text: "Compare MyPentest with named tools using vendor documentation. See strengths, limitations and when a different product is a better fit." },
  { title: "Tool alternatives", path: "/alternatives", text: "Choose an alternative by deployment, coverage, workflow and operating effort. Distinguish products that replace a task from those that complement it." },
  { title: "Security articles", path: "/blog", text: "Read practical explanations of assessment choices, authorization, scope and remediation." },
  { title: "Example assessment report", path: "/mypentest/example-report", text: "Inspect a sample finding and its evidence, severity, affected location and remediation. A sample is an illustration, not a result from your application." },
];

export default function ResourcesPage() {
  return (
    <SiteShell>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "BugSnaps security testing resources",
          url: absoluteUrl("/resources"),
          mainEntity: {
            "@type": "ItemList",
            name: "BugSnaps security testing resources",
            itemListElement: collections.map((c, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: c.title,
              url: absoluteUrl(c.path),
            })),
          },
        }}
      />
      <PageHeader
        crumbs={[{ name: "Resources", path: "/resources" }]}
        eyebrow="Security resources"
        title="Security Testing Resources, Guides & Comparisons"
        lead="Start with a question, follow a workflow for your application, and compare tools against the tests and evidence you need."
      >
        <a href="/resources/atom.xml" className="inline-flex min-h-11 items-center font-medium text-accent hover:underline">
          Follow defensive updates in a feed reader
        </a>
      </PageHeader>
      <Section labelledBy="collections-title">
        <h2 id="collections-title" className="text-2xl font-semibold tracking-tight">
          Where to start
        </h2>
        <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {collections.map((c) => (
            <li key={c.path}>
              <Link
                href={c.path}
                className="flex h-full flex-col rounded-2xl border border-white/10 bg-surface p-6 transition-colors hover:border-white/20"
              >
                <h3 className="text-lg font-semibold">{c.title}</h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{c.text}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm text-accent">
                  Explore <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>
      <Section labelledBy="reading-title" className="border-t border-white/5">
        <h2 id="reading-title" className="text-2xl font-semibold tracking-tight">
          How to use these resources
        </h2>
        <div className="mt-5 grid gap-6 text-sm leading-relaxed text-muted md:grid-cols-3">
          <p>
            <strong className="text-foreground">Scope first.</strong> Identify the owner, permitted hosts, test accounts and exclusions before an assessment. Only test systems you own or are authorized to test.
          </p>
          <p>
            <strong className="text-foreground">Check the evidence.</strong> A tool&apos;s supported feature is not proof that every path in your application was tested. Read observed findings alongside unchecked paths and limitations.
          </p>
          <p>
            <strong className="text-foreground">Read sources and dates.</strong> Our comparison pages cite vendor documentation and their review date. Guides link primary standards and testing references. Product availability can change.
          </p>
        </div>
        <p className="mt-6 text-sm text-muted">
          Written by BugSnaps, the provider of MyPentest. Tool comparisons include our own limitations. These resources do not certify regulatory compliance or guarantee that an application is free of vulnerabilities.
        </p>
        <Link href="/site-map" className="mt-5 inline-block text-sm text-accent hover:underline">
          Browse the complete site map
        </Link>
      </Section>
      <CtaBand />
    </SiteShell>
  );
}
