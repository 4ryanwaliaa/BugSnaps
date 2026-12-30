import type { Metadata } from "next";
import Link from "@/components/site/content-link";
import {
  ArrowRight,
  FileCode2,
  Fingerprint,
  Globe,
  Laptop,
  Link2,
  Lock,
  Mail,
  ShieldCheck,
  Terminal,
  Wifi,
  UserRoundSearch,
} from "lucide-react";
import { TrialPrompt } from "@/components/site/trial-prompt";
import { CtaBand, JsonLd, PageHeader, Section, SectionTitle, SiteShell } from "@/components/site/page-parts";
import { FREE_CHECKS_PER_MONTH } from "@/lib/endpointradar/pc-check-limits";
import { newAssessmentUrl, routes } from "@/lib/mypentest";
import { collectionPageJsonLd, faqJsonLd, pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Free Cybersecurity Tools Online - Instant Checks",
  description:
    "Free cybersecurity tools online: check a Windows PC, a suspicious link or command, Wi-Fi devices, website security, SSL, DMARC and email breaches.",
  path: "/free-tools",
});

const INSTANT_TOOLS = [
  {
    name: "Windows PC Check",
    href: "/endpointradar/scan",
    badge: "Windows · 1st check free",
    icon: Laptop,
    summary: `See what is running on your PC, what starts with Windows and what is open to your network. Run one line and paste the result. One check without an account, then ${FREE_CHECKS_PER_MONTH} a month with a free one.`,
    whatItChecks: "Running programs, open ports, startup items, antivirus and firewall. Read in your browser, never uploaded.",
  },
  {
    name: "Suspicious Command Checker",
    href: "/suspicious-command-checker",
    badge: "Browser-local · Free",
    icon: Terminal,
    summary: "Told to press Windows+R and paste something? Paste it here first and read what it would do, in plain words.",
    whatItChecks: "Hidden windows, scrambled text, downloads that run straight away and fake “prove you’re human” tricks.",
  },
  {
    name: "Wi-Fi Device Checker",
    href: "/wifi-device-checker",
    badge: "Browser-local · Free",
    icon: Wifi,
    summary: "See which devices your router listed and compare two snapshots to find unfamiliar entries. Try sample data or use Windows network records.",
    whatItChecks: "Device names, MAC and IP addresses in the lists you provide.",
  },
  {
    name: "Free Website Security Check",
    href: "/free-website-security-check",
    badge: "Perimeter · ~10s",
    icon: Globe,
    summary:
      "Graded A–F external security check covering TLS certificates, HTTPS redirects, HTTP headers, cookie flags, SPF/DMARC/DKIM, DNSSEC, CAA, and Certificate Transparency logs.",
    whatItChecks: "Public DNS, TLS handshake, HTTP response headers, and public certificate logs.",
  },
  {
    name: "Security Headers Checker",
    href: "/security-headers-checker",
    badge: "HTTP Headers · ~5s",
    icon: ShieldCheck,
    summary:
      "Inspect Strict-Transport-Security (HSTS), Content-Security-Policy (CSP), X-Frame-Options, X-Content-Type-Options, Referrer-Policy, and cookie attributes with copy-ready fixes.",
    whatItChecks: "Live homepage headers after redirects, version banners, and Set-Cookie flags.",
  },
  {
    name: "SSL Certificate Checker",
    href: "/ssl-certificate-checker",
    badge: "TLS / SSL · ~5s",
    icon: Lock,
    summary:
      "Verify certificate chain trust, days until expiry, negotiated TLS version, HTTP-to-HTTPS redirects, HSTS, DNS CAA records, and Certificate Transparency hostnames.",
    whatItChecks: "TLS chain, expiration window, CAA issuance limits, and HTTPS upgrade behavior.",
  },
  {
    name: "SPF & DMARC Checker",
    href: "/spf-dmarc-checker",
    badge: "Email DNS · ~5s",
    icon: Mail,
    summary:
      "Check if anyone can spoof your email domain by auditing SPF lookup limits, multiple-record errors, DMARC enforcement policy, common DKIM selectors, MTA-STS, and TLS-RPT.",
    whatItChecks: "SPF, DMARC, DKIM selectors, MTA-STS, TLS-RPT, and null MX DNS records.",
  },
  {
    name: "PhishLens Link Checker",
    href: "/phishing-detector",
    badge: "Browser-local · Instant",
    icon: Link2,
    summary:
      "Inspect suspicious links locally in your browser without opening the destination URL. Highlights lookalike hostnames, punycode, redirect parameters, and optional DNS context.",
    whatItChecks: "Local lexical URL analysis, brand-impersonation signals, and optional DNS lookups.",
  },
  {
    name: "Email Breach Check",
    href: "/email-breach-check",
    badge: "Exposure · Instant",
    icon: UserRoundSearch,
    summary:
      "Check whether an email address appeared in known public data breaches via hash-based lookup, inspect exposed data categories, and test passwords safely using k-anonymity.",
    whatItChecks: "Scrambled email hash lookup (LeakCheck), domain SPF/DMARC, and 5-char hash password check.",
  },
];

const COMPANION_RESOURCES = [
  {
    name: "EndpointRadar (EDR)",
    href: "/endpointradar",
    badge: "Windows EDR & Posture",
    icon: Laptop,
    summary:
      "Inspect LOLBin processes, listening sockets mapped to PIDs, persistence mechanisms, SHA-256 file integrity, and Windows Defender, firewall, and update posture.",
  },
  {
    name: "MyOSINT",
    href: "/myrecon",
    badge: "Digital Footprint",
    icon: Fingerprint,
    summary:
      "Investigate public username leads across platforms, domain WHOIS and DNS records, IP context, and supported email exposure leads.",
  },
  {
    name: "Open-Source Security Tools",
    href: "/open-source",
    badge: "Apache-2.0 Packages",
    icon: Terminal,
    summary:
      "Run BugSnaps' Apache-2.0 EndpointRadar EDR Python collector and community CLI packages locally in your terminal or CI scripts.",
  },
  {
    name: "Website Security Checklist",
    href: "/website-security-checklist",
    badge: "Pre-launch Guide",
    icon: FileCode2,
    summary:
      "Walk through application, transport, DNS, authentication, and incident-readiness checks before shipping a new site or release.",
  },
];

const FAQS = [
  {
    question: "Do these free cybersecurity tools require an account or credit card?",
    answer:
      "No. All nine checks work right away with no credit card. Eight need no account at all: Suspicious Command Checker, Wi-Fi Device Checker, Website Security Check, Security Headers Checker, SSL Certificate Checker, SPF & DMARC Checker, PhishLens and Email Breach Check. The Windows PC Check works once without an account, and a free account adds 3 checks a month.",
  },
  {
    question: "Are the instant checks safe to run on production websites?",
    answer:
      "Yes. The website, header, SSL, and email DNS tools are passive checks only. They inspect public DNS records, public certificate transparency logs, and a single normal homepage response without sending attack payloads or brute-forcing paths.",
  },
  {
    question: "What is the difference between free passive tools and MyPentest?",
    answer:
      "Passive tools inspect what is visible from the outside: certificates, headers, cookies, and DNS records. They cannot test authenticated user flows, broken object-level authorization (BOLA/IDOR), SQL injection, or hidden API routes. MyPentest runs 62 non-destructive checks after you verify domain ownership via DNS.",
  },
  {
    question: "When should we choose a manual penetration test instead of automated tools?",
    answer:
      "Schedule an expert-led manual engagement when you need multi-step business-logic testing, custom threat modeling, chained exploit validation, or human-attested reports for enterprise procurement and compliance reviews.",
  },
];

const collectionItems = [
  ...INSTANT_TOOLS.map((t) => ({ name: t.name, path: t.href })),
  ...COMPANION_RESOURCES.map((r) => ({ name: r.name, path: r.href })),
  { name: "MyPentest Automated Penetration Testing", path: "/mypentest" },
];

export default function FreeToolsHubPage() {
  return (
    <SiteShell>
      <JsonLd
        data={collectionPageJsonLd({
          name: "Free Cybersecurity Tools Online",
          description:
            "Free cybersecurity tools online: check a Windows PC, a suspicious link or command, Wi-Fi devices, website security, SSL, DMARC and email breaches.",
          path: "/free-tools",
          items: collectionItems,
        })}
      />
      <JsonLd data={faqJsonLd(FAQS)} />

      <PageHeader
        crumbs={[{ name: "Products", path: "/products" }, { name: "Free tools", path: "/free-tools" }]}
        title="Free cybersecurity tools online"
        lead="Compare Wi-Fi devices, inspect suspicious links, and check website headers, certificates, email authentication and breach exposure without signing up."
      >
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/free-website-security-check"
            className="site-button site-button-primary min-h-11 px-6 text-sm"
          >
            Run full website check
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/mypentest/example-report"
            className="site-button site-button-secondary min-h-11 px-5 text-sm"
          >
            Inspect full pentest report
          </Link>
        </div>
        <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
          <Link href="/compare/free-website-security-scanners" className="text-accent hover:underline">
            Compare free website security scanners →
          </Link>
          <Link href="/compare/windows-edr-posture-tools" className="text-accent hover:underline">
            Compare free Windows EDR tools (Wazuh, Fibratus, EndpointRadar) →
          </Link>
        </p>
      </PageHeader>

      <Section labelledBy="instant-tools-title">
        <SectionTitle
          id="instant-tools-title"
          title="Diagnostic and defensive tools you can run right now."
          lead="Each tool focuses on one practical security task using passive lookups or browser-local inspection, then shows you exactly what to fix."
        />
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {INSTANT_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <article
                key={tool.href}
                className="group flex flex-col rounded-2xl border border-white/[0.08] bg-surface p-6 transition-colors hover:border-accent/40"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-accent">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-2">
                    {tool.badge}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-semibold tracking-tight text-foreground">
                  {tool.name}
                </h3>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted">{tool.summary}</p>
                <p className="mt-4 rounded-xl border border-white/[0.06] bg-background/40 px-3.5 py-2.5 text-xs leading-relaxed text-muted-2">
                  <span className="font-medium text-foreground">Scope: </span>
                  {tool.whatItChecks}
                </p>
                <Link
                  href={tool.href}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
                >
                  Open {tool.name}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              </article>
            );
          })}
        </div>
      </Section>

      <Section labelledBy="companion-tools-title" className="border-t border-white/[0.06]">
        <SectionTitle
          id="companion-tools-title"
          title="Free local tooling, footprint checks, and checklists."
          lead="Beyond browser lookups, inspect Windows endpoint posture, investigate OSINT exposure leads, or audit pre-launch readiness."
        />
        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {COMPANION_RESOURCES.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.href}
                className="group flex flex-col rounded-2xl border border-white/[0.08] bg-surface p-6 transition-colors hover:border-accent/40"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-coral">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-2">
                    {item.badge}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-foreground">{item.name}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{item.summary}</p>
                <Link
                  href={item.href}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
                >
                  Explore {item.name}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              </article>
            );
          })}
        </div>
      </Section>

      <Section labelledBy="free-trials-title" className="border-t border-white/[0.06]">
        <SectionTitle
          id="free-trials-title"
          title="Need more than the free checks?"
          lead="MyPentest, EndpointRadar and PhishLens each have a paid plan. You can try any of them free for 3 days."
        />
        <div className="mt-8 grid gap-4">
          <TrialPrompt product="mypentest" />
          <TrialPrompt product="endpointradar" />
          <TrialPrompt product="phishlens" />
        </div>
      </Section>

      <Section labelledBy="passive-to-active-title" className="border-t border-white/[0.06]">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <p className="font-mono text-[12px] font-medium uppercase tracking-[0.2em] text-coral">
              When passive checks are not enough
            </p>
            <h2 id="passive-to-active-title" className="mt-3 text-3xl font-semibold tracking-tight">
              Move from external surface checks to verified web &amp; API pentesting.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted">
              Passive checks verify your outer configuration—TLS trust, response headers, cookie flags, and DNS email records—in seconds without
              touching your application code. However, broken login flows, cross-account access bugs (BOLA/IDOR), SQL injection, and exposed API
              endpoints live behind your application routes.
            </p>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              With <Link href="/mypentest" className="text-accent hover:underline">MyPentest</Link>, you prove the site is yours with a small file or a DNS record
              and run 62 non-destructive automated checks—including paired-account access-control probes when you supply test credentials. New accounts
              get 1 free scan with no credit card, and can pay once for 2 full scans after that.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={newAssessmentUrl()}
                className="site-button site-button-primary min-h-11 px-6 text-sm"
              >
                Start free MyPentest scan
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                href={routes.exampleReport}
                className="site-button site-button-secondary min-h-11 px-5 text-sm"
              >
                View example pentest report
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-surface p-6">
            <h3 className="text-base font-semibold text-foreground">Passive tools vs MyPentest DAST</h3>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-muted">
              <li>
                <strong className="text-foreground">Setup:</strong> Free tools need zero sign-up or verification; MyPentest requires DNS ownership
                verification before sending active probes.
              </li>
              <li>
                <strong className="text-foreground">Coverage:</strong> Free tools check public perimeter signals; MyPentest crawls reachable routes,
                JavaScript API references, and authenticated endpoints.
              </li>
              <li>
                <strong className="text-foreground">Output:</strong> Instant graded findings and copy-ready snippets vs CVSS-scored evidence,
                confidence labels, and SARIF/Markdown exports.
              </li>
            </ul>
          </div>
        </div>
      </Section>

      <Section labelledBy="free-tools-faq" className="border-t border-white/[0.06]">
        <h2 id="free-tools-faq" className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Frequently asked questions
        </h2>
        <dl className="mt-8 max-w-3xl space-y-6">
          {FAQS.map((item) => (
            <div key={item.question}>
              <dt className="font-semibold text-foreground">{item.question}</dt>
              <dd className="mt-2 text-[15px] leading-relaxed text-muted">{item.answer}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <CtaBand
        title="Ready to test inside your web application?"
        lead="Run 1 free MyPentest scan on your verified domain—or review a complete sample report first."
      />
    </SiteShell>
  );
}
