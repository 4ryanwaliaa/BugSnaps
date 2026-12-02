import type { Metadata } from "next";
import Link from "@/components/site/content-link";
import { ArrowRight, BookOpen, GitPullRequest, ShieldAlert, Terminal } from "lucide-react";
import { CtaBand, JsonLd, PageHeader, Section, SectionTitle, SiteShell } from "@/components/site/page-parts";
import { COMMUNITY_TRACKS, OPEN_SOURCE_PROJECTS } from "@/lib/open-source";
import { CONTACT_EMAIL, collectionPageJsonLd, faqJsonLd, pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Security Community & Local Tool Editions",
  description:
    "Join the BugSnaps security community. Run Apache-2.0 community editions for EndpointRadar EDR, PhishLens, MyRecon, and MyPentest locally.",
  path: "/community",
});

const COMMUNITY_FAQS = [
  {
    question: "How do the local community editions differ from the hosted BugSnaps platform?",
    answer:
      "Community editions run locally from source on your machine with zero external telemetry: EndpointRadar EDR checks local processes, sockets, persistence, and posture; PhishLens CLI inspects URLs and .eml files offline; MyRecon CLI checks scope, TLS, headers, and DNS; and MyPentest Community gates exported JSON or SARIF reports. Hosted plans add managed web/API pentesting, DNS-verified target scanning, and team workflows.",
  },
  {
    question: "How can security researchers contribute rules or test fixtures?",
    answer:
      "Review open-source/community-tools/CONTRIBUTING.md in the local workspace. Keep Python packages compatible with Python 3.9+ using the standard library only, keep Node helpers on built-in ESM modules, and include offline unit tests using fixtures or a local loopback server.",
  },
  {
    question: "What authorization rules apply when running MyRecon or MyPentest community helpers?",
    answer:
      "Both myrecon-cli and mypentest-community enforce domain allowlists and block private or loopback IP addresses by default. Only test domains, hosts, and endpoints you own or have explicit written authorization to assess.",
  },
  {
    question: "Where should I report a security vulnerability in BugSnaps tools?",
    answer:
      "Send a private vulnerability report to aryan@bugsnaps.in or follow our responsible disclosure policy at /responsible-disclosure with affected file paths, minimal reproduction steps, and observed impact.",
  },
];

export default function CommunityPage() {
  const collectionSchema = collectionPageJsonLd({
    name: "BugSnaps Security Community & Local Tool Editions",
    description:
      "Community editions, contribution tracks, and authorized-testing guidelines for BugSnaps open-source security tools.",
    path: "/community",
    items: [
      { name: "Open-Source Security & EDR Tools", path: "/open-source" },
      { name: "EndpointRadar EDR", path: "/endpointradar" },
      { name: "PhishLens Link Checker", path: "/phishing-detector" },
      { name: "MyRecon Platform", path: "/myrecon" },
      { name: "MyPentest Automated Pentesting", path: "/mypentest" },
      { name: "BugSnaps Security Guides", path: "/guides" },
    ],
  });

  return (
    <SiteShell>
      <JsonLd data={collectionSchema} />
      <JsonLd data={faqJsonLd(COMMUNITY_FAQS)} />

      <PageHeader
        crumbs={[{ name: "Community", path: "/community" }]}
        eyebrow="BugSnaps community"
        title="Community editions, local tooling, and security collaboration."
        lead="Run BugSnaps community editions locally on systems you own or have permission to test, inspect detection rules, and contribute improvements under Apache-2.0."
      >
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/open-source" className="site-button site-button-primary min-h-11 px-5 text-sm">
            View open-source packages <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link href="/responsible-disclosure" className="site-button site-button-secondary min-h-11 px-5 text-sm">
            Report a vulnerability
          </Link>
        </div>
      </PageHeader>

      <Section labelledBy="editions-title" id="editions">
        <SectionTitle
          id="editions-title"
          eyebrow="Local community editions"
          title="Run practical checks locally across all four BugSnaps tools."
          lead="Every community edition focuses on transparent, verifiable local checks—pairing with hosted MyPentest, PhishLens, EndpointRadar, and MyRecon workflows when your team needs deeper assessment coverage."
        />

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {OPEN_SOURCE_PROJECTS.map((project) => (
            <article key={project.id} className="spot rounded-2xl border border-white/[0.08] bg-surface p-7">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-coral">
                  <Terminal className="h-4 w-4" aria-hidden="true" />
                  {project.edition}
                </span>
                <span className="font-mono text-xs text-muted">{project.license}</span>
              </div>
              <h3 className="mt-4 text-xl font-semibold tracking-tight">{project.name}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">{project.summary}</p>
              <div className="mt-4 rounded-xl border border-white/[0.06] bg-background p-3.5 font-mono text-xs text-muted">
                <p className="break-all">
                  <code>{project.runCommand}</code>
                </p>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-muted-2">
                <strong className="text-muted">Scope boundary:</strong> {project.limitations[0]}
              </p>
              <div className="mt-5 flex flex-wrap gap-4 text-sm font-medium">
                <Link href={project.productHref} className="inline-flex items-center gap-1.5 text-accent hover:underline">
                  Explore hosted tool <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link href="/pricing" className="text-muted hover:text-foreground">
                  Compare plans &amp; trials
                </Link>
              </div>
            </article>
          ))}
        </div>
      </Section>

      <Section labelledBy="contribute-title" id="contribute" className="border-y border-white/[0.05] bg-surface/40">
        <SectionTitle
          id="contribute-title"
          eyebrow="How to contribute"
          title="Four practical ways to collaborate."
          lead="Contributions prioritize deterministic behavior, zero external dependency bloat, and offline test coverage."
        />

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {COMMUNITY_TRACKS.map((track) => (
            <article key={track.id} className="rounded-2xl border border-white/[0.08] bg-surface p-7">
              <GitPullRequest className="h-5 w-5 text-accent" aria-hidden="true" />
              <h3 className="mt-4 text-lg font-semibold tracking-tight">{track.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">{track.description}</p>
              <p className="mt-4 font-mono text-xs text-muted-2">
                Reference: <code>{track.targetPath}</code>
              </p>
              <Link href={track.href} className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline">
                {track.actionLabel} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </Section>

      <Section labelledBy="governance-title" id="governance">
        <SectionTitle
          id="governance-title"
          eyebrow="Community standards"
          title="Authorized testing and evidence-first engineering."
          lead="BugSnaps community tooling is built for defensive practitioners, security engineers, and educators."
        />

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <article className="rounded-2xl border border-white/[0.08] bg-surface p-7">
            <BookOpen className="h-6 w-6 text-accent" aria-hidden="true" />
            <h3 className="mt-4 text-lg font-semibold tracking-tight">Evidence over marketing claims</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              Every detector and parser documents exact assumptions and visibility limits. When standard-user privileges
              block command-line inspection or disk encryption queries, EndpointRadar EDR emits explicit warnings instead
              of claiming a clean check. Review our{" "}
              <Link href="/products" className="text-accent hover:underline">
                full product catalog
              </Link>{" "}
              and{" "}
              <Link href="/guides" className="text-accent hover:underline">
                security guides
              </Link>{" "}
              for detailed workflows.
            </p>
          </article>
          <article className="rounded-2xl border border-white/[0.08] bg-surface p-7">
            <ShieldAlert className="h-6 w-6 text-accent" aria-hidden="true" />
            <h3 className="mt-4 text-lg font-semibold tracking-tight">Authorization &amp; vulnerability reporting</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              Only inspect domains, networks, and endpoints you own or have written permission to test. Report security
              bugs privately to{" "}
              <a href={`mailto:${CONTACT_EMAIL}?subject=BugSnaps%20Security%20Report`} className="text-accent hover:underline">
                {CONTACT_EMAIL}
              </a>{" "}
              or review our{" "}
              <Link href="/responsible-disclosure" className="text-accent hover:underline">
                responsible disclosure policy
              </Link>{" "}
              and{" "}
              <Link href="/contact" className="text-accent hover:underline">
                contact page
              </Link>
              .
            </p>
          </article>
        </div>
      </Section>

      <Section labelledBy="faq-title" id="faq" className="border-t border-white/[0.05] bg-surface/40">
        <SectionTitle id="faq-title" eyebrow="FAQ" title="Community and local-edition questions." />
        <div className="mt-10 max-w-3xl divide-y divide-white/[0.06] rounded-2xl border border-white/[0.08] bg-surface">
          {COMMUNITY_FAQS.map((faq) => (
            <details key={faq.question} className="group px-6 py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-medium">
                <h3>{faq.question}</h3>
                <span aria-hidden="true" className="text-muted transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">{faq.answer}</p>
            </details>
          ))}
        </div>
      </Section>

      <CtaBand
        primary={{ label: "Browse open-source tooling", href: "/open-source" }}
        title="Inspect the Apache-2.0 source and run local tests."
        lead="Explore EndpointRadar EDR, PhishLens Community, MyRecon Community, and MyPentest Community right from the workspace."
        secondary={{ label: "Contact the team", href: "/contact" }}
      />
    </SiteShell>
  );
}
