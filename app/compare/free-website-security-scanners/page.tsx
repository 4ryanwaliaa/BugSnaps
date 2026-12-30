import type { Metadata } from "next";
import { ArrowRight, Globe, ShieldCheck } from "lucide-react";
import Link from "@/components/site/content-link";
import { ScanForm } from "@/components/mypentest/scan-form";
import { CtaBand, JsonLd, PageHeader, RelatedResources, Section, SectionTitle, SiteShell } from "@/components/site/page-parts";
import { PageSummary } from "@/components/site/page-summary";
import { TrialPrompt } from "@/components/site/trial-prompt";
import { faqJsonLd, pageMetadata } from "@/lib/site";

const pathname = "/compare/free-website-security-scanners";

export const metadata: Metadata = pageMetadata({
  title: "Free Website Security Scanners Compared",
  description:
    "Compare BugSnaps, Mozilla Observatory, SecurityHeaders, SSL Labs, Sucuri SiteCheck and ImmuniWeb: what each free website security check covers.",
  path: pathname,
});

const faqs = [
  {
    question: "What does each free website security scanner look at?",
    answer:
      "Most free scanners focus on one layer. SecurityHeaders.com and MDN HTTP Observatory look at HTTP response headers, Qualys SSL Labs tests TLS in depth, and Sucuri SiteCheck looks for known malware and blocklisting. The BugSnaps check covers TLS, HTTPS redirects, security headers, cookies, SPF/DKIM/DMARC, DNSSEC, CAA and Certificate Transparency in about 10 seconds, but in less depth on TLS than SSL Labs, and it does not look for malware.",
  },
  {
    question: "Can a free passive website security check find SQL injection or broken logins?",
    answer:
      "No. Passive scanners only inspect what any public visitor can see (headers, certificates, DNS records, and the public homepage). Finding SQL injection, XSS, exposed APIs, or cross-account access bugs (BOLA/IDOR) requires an authorized active scan such as MyPentest after proving domain ownership.",
  },
  {
    question: "Will a free website security check tell me if something breaks later?",
    answer:
      "Most give you a snapshot of today. ImmuniWeb offers free weekly tests of up to 3 websites with results sent by email. BugSnaps does not send alerts: with a free account you can save up to 5 websites, check them again yourself, and see what changed since last time.",
  },
  {
    question: "Should I still use Qualys SSL Labs or Sucuri SiteCheck alongside BugSnaps?",
    answer:
      "Yes, they complement each other well. Use Qualys SSL Labs when you need an exhaustive legacy TLS cipher compatibility matrix, use Sucuri SiteCheck if you suspect active WordPress malware or search-engine blocklisting, and use BugSnaps for one grade across headers, certificates and email DNS, with fixes you can copy.",
  },
];

const scanners = [
  {
    name: "BugSnaps Free Check + MyPentest",
    focus: "One outside grade in about 10 seconds, plus an authorized active scan",
    checks:
      "TLS expiry & trust, HTTP-to-HTTPS redirect, HSTS, CSP, X-Frame-Options, cookie flags, SPF/DKIM/DMARC, MTA-STS, DNSSEC, CAA, Certificate Transparency, plus copy-paste Nginx/Next.js/DNS fixes.",
    monitoring:
      "No email alerts. Save up to 5 sites with a free account and check them again to see what changed, or show a live grade badge. One free MyPentest scan (62 checks) on a site you prove is yours.",
    limits:
      "The free check is passive and looks at the homepage and DNS only. It does not look for malware. Login, API and injection testing needs MyPentest and proof that the site is yours.",
    sources: [
      { label: "Run free website security check", href: "/free-website-security-check" },
      { label: "Explore MyPentest (62 checks)", href: "/mypentest" },
    ],
  },
  {
    name: "MDN HTTP Observatory (formerly Mozilla Observatory)",
    focus: "HTTP security headers & browser defense scoring",
    checks:
      "Grades Content-Security-Policy, HSTS, X-Frame-Options, X-Content-Type-Options, cookies, CORS, and Subresource Integrity (SRI) with clear A+ to F scores.",
    monitoring: "Run it when you want a new result. Its scan history is public.",
    limits: "Focuses on HTTP data, so it does not show TLS certificate details. It is not a test of your application behind a login.",
    sources: [{ label: "MDN HTTP Observatory", href: "https://developer.mozilla.org/en-US/observatory" }],
  },
  {
    name: "SecurityHeaders.com",
    focus: "Fast single-URL HTTP response header check",
    checks:
      "Inspects Content-Security-Policy, Strict-Transport-Security, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, and Permissions-Policy in seconds.",
    monitoring: "Run it when you want a new result.",
    limits: "Focused on HTTP response headers, not email DNS records, malware or flaws inside the application.",
    sources: [{ label: "SecurityHeaders.com", href: "https://securityheaders.com/" }],
  },
  {
    name: "Qualys SSL Labs (SSL Server Test)",
    focus: "Deep cryptographic TLS/SSL configuration analysis",
    checks:
      "TLS protocol versions, cipher-suite strength, forward secrecy, handshake simulations across browsers/OSes, certificate chain, and known TLS protocol flaws.",
    monitoring: "Run it when you want a new result.",
    limits: "A TLS test. It reports HSTS, but is not a review of your other headers, email records or application logic.",
    sources: [{ label: "Qualys SSL Labs", href: "https://www.ssllabs.com/ssltest/" }],
  },
  {
    name: "Sucuri SiteCheck",
    focus: "Public malware, defacement & blocklist detection",
    checks:
      "Checks the public site for known malware, blocklist status, website errors, out-of-date software and malicious code.",
    monitoring: "A free check you run yourself. Sucuri sells continuous scanning and cleanup as part of its platform.",
    limits: "It sees what the public site shows, so it can miss server-side malware, and it does not test APIs or logins.",
    sources: [{ label: "Sucuri SiteCheck", href: "https://sitecheck.sucuri.net/" }],
  },
  {
    name: "ImmuniWeb Website Security Test",
    focus: "Headers, CSP and GDPR / PCI DSS checks",
    checks:
      "Tests HTTP security and privacy headers and Content Security Policy, and runs GDPR and PCI DSS related checks.",
    monitoring: "Free weekly tests of up to 3 websites with results by email. One-off tests are limited each month: 10 without an account and 20 with a free one, when we looked in December 2026.",
    limits: "Like the other outside checks here, it does not sign in and test what one user can see of another.",
    sources: [
      { label: "ImmuniWeb Website Security Test", href: "https://www.immuniweb.com/websec/" },
      { label: "Free monitoring", href: "https://www.immuniweb.com/websec/monitoring/" },
    ],
  },
];

const rows = [
  {
    feature: "HTTP security headers (CSP, HSTS, etc.)",
    bugsnaps: "Yes + copy-paste fixes",
    observatory: "Yes",
    securityheaders: "Yes",
    ssllabs: "HSTS only",
    sucuri: "Not its focus",
  },
  {
    feature: "SSL/TLS expiry & certificate chain",
    bugsnaps: "Yes (~10s)",
    observatory: "No",
    securityheaders: "No",
    ssllabs: "Yes, in the most depth",
    sucuri: "Not its focus",
  },
  {
    feature: "SPF, DKIM & DMARC email spoofing",
    bugsnaps: "Yes + DNS TXT fixes",
    observatory: "No",
    securityheaders: "No",
    ssllabs: "No",
    sucuri: "No",
  },
  {
    feature: "Known malware & blocklists",
    bugsnaps: "No",
    observatory: "No",
    securityheaders: "No",
    ssllabs: "No",
    sucuri: "Yes",
  },
  {
    feature: "Leads on to a login & API scan",
    bugsnaps: "Yes (1 free scan, then ₹499 / $4.99)",
    observatory: "No",
    securityheaders: "No",
    ssllabs: "No",
    sucuri: "Firewall & malware cleanup",
  },
];

export default function FreeWebsiteSecurityScannersComparisonPage() {
  return (
    <SiteShell>
      <JsonLd data={faqJsonLd(faqs)} />
      <PageHeader
        tone="sun"
        crumbs={[
          { name: "Compare", path: "/compare" },
          { name: "Free website security scanners", path: pathname },
        ]}
        title="Compare free online website security scanners"
        lead="Every free website security checker looks at a different slice of your site. See what BugSnaps, Mozilla Observatory, SecurityHeaders, SSL Labs, Sucuri SiteCheck, and ImmuniWeb test, or check your own site now in about 10 seconds."
      >
        <ScanForm mode="instant" />
      </PageHeader>

      <Section labelledBy="scanner-matrix-title">
        <PageSummary className="mb-10">
          Free website security scanners each inspect a different slice of your perimeter: MDN Observatory and SecurityHeaders focus on HTTP headers, Qualys SSL Labs specializes in deep TLS ciphers, and Sucuri SiteCheck looks for known malware and blocklists. BugSnaps checks TLS, headers, cookies, SPF/DKIM/DMARC, DNSSEC and CAA in one run of about 10 seconds. MyPentest adds login and API testing on sites you prove are yours.
        </PageSummary>
        <SectionTitle
          id="scanner-matrix-title"
          title="What each free scanner actually checks"
          lead="Written by BugSnaps, so weigh our own column accordingly. Based on each tool's public pages in December 2026, except SecurityHeaders.com, whose site blocked our automated review; its details come from general knowledge of the tool."
        />
        <div className="mt-8 overflow-x-auto rounded-2xl border border-white/10 bg-surface">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-white/10 bg-white/[0.03] text-xs uppercase tracking-wider text-muted-2">
              <tr>
                <th scope="col" className="px-4 py-3.5">Check area</th>
                <th scope="col" className="px-4 py-3.5 text-accent">BugSnaps</th>
                <th scope="col" className="px-4 py-3.5">MDN Observatory</th>
                <th scope="col" className="px-4 py-3.5">SecurityHeaders</th>
                <th scope="col" className="px-4 py-3.5">SSL Labs</th>
                <th scope="col" className="px-4 py-3.5">Sucuri SiteCheck</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.07]">
              {rows.map((row) => (
                <tr key={row.feature}>
                  <th scope="row" className="px-4 py-3.5 font-medium text-foreground">{row.feature}</th>
                  <td className="px-4 py-3.5 font-medium text-foreground">{row.bugsnaps}</td>
                  <td className="px-4 py-3.5 text-muted">{row.observatory}</td>
                  <td className="px-4 py-3.5 text-muted">{row.securityheaders}</td>
                  <td className="px-4 py-3.5 text-muted">{row.ssllabs}</td>
                  <td className="px-4 py-3.5 text-muted">{row.sucuri}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section labelledBy="scanner-cards-title" className="border-t border-white/10">
        <SectionTitle
          id="scanner-cards-title"
          title="Tool-by-tool breakdown and limits"
          lead="When to use each free scanner—and when you need an authorized active penetration test."
        />
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {scanners.map((scanner) => (
            <article key={scanner.name} className="flex flex-col rounded-2xl border border-white/10 bg-surface p-6 sm:p-7">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-2">{scanner.focus}</p>
              <h3 className="mt-2 text-lg font-semibold text-foreground">{scanner.name}</h3>
              <dl className="mt-5 grow space-y-3.5 text-sm">
                <div>
                  <dt className="font-medium text-foreground">What it checks</dt>
                  <dd className="mt-1 leading-relaxed text-muted">{scanner.checks}</dd>
                </div>
                <div>
                  <dt className="font-medium text-foreground">Monitoring &amp; next steps</dt>
                  <dd className="mt-1 leading-relaxed text-muted">{scanner.monitoring}</dd>
                </div>
                <div>
                  <dt className="font-medium text-foreground">What it cannot see</dt>
                  <dd className="mt-1 leading-relaxed text-muted">{scanner.limits}</dd>
                </div>
              </dl>
              <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-white/10 pt-4 text-sm text-accent">
                {scanner.sources.map((src) => (
                  <li key={src.href}>
                    {src.href.startsWith("/") ? (
                      <Link href={src.href} className="underline-offset-4 hover:underline">{src.label}</Link>
                    ) : (
                      <a href={src.href} rel="noopener noreferrer" target="_blank" className="underline-offset-4 hover:underline">{src.label}</a>
                    )}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </Section>

      <Section labelledBy="passive-gap-title" className="border-t border-white/10">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">Beyond passive grading</p>
            <h2 id="passive-gap-title" className="mt-3 text-3xl font-semibold tracking-tight">
              An A+ header grade still misses broken logins and leaky APIs.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted">
              The scanners above look at a site from the outside. Once you fix those external gaps, prove ownership of your site in MyPentest (one file or DNS TXT record) and run 62 automated web and API checks—starting with 1 free scan with no credit card.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="/mypentest/app/new" className="site-button site-button-primary min-h-11 px-5 text-sm">
                <Globe className="h-4 w-4" aria-hidden="true" />
                Start 1 free MyPentest scan
              </a>
              <Link href="/mypentest/example-report" className="site-button site-button-secondary min-h-11 px-5 text-sm">
                View example report
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-surface p-6">
            <ShieldCheck className="h-6 w-6 text-success" aria-hidden="true" />
            <h3 className="mt-4 text-lg font-semibold">A simple order for any site</h3>
            <ol className="mt-4 list-decimal space-y-2.5 pl-5 text-sm leading-relaxed text-muted">
              <li>Run the <Link href="/free-website-security-check" className="text-accent hover:underline">10-second free check</Link> to fix TLS, HSTS, CSP, cookie, and SPF/DMARC gaps.</li>
              <li>Save the site in <a href="/my-sites" className="text-accent hover:underline">My websites</a> and check it again after each change to see what is better and what is new.</li>
              <li>Run <Link href="/mypentest" className="text-accent hover:underline">MyPentest</Link> after releases to verify authenticated flows, APIs, exposed secrets, and injection probes.</li>
            </ol>
          </div>
        </div>
        <TrialPrompt product="mypentest" className="mt-10" />
      </Section>

      <Section labelledBy="scanner-faq-title" id="faq" className="border-t border-white/10">
        <SectionTitle id="scanner-faq-title" title="Questions about free website security scanners" />
        <div className="mt-8 max-w-3xl divide-y divide-white/[0.06] rounded-2xl border border-white/10 bg-surface">
          {faqs.map((faq) => (
            <details key={faq.question} className="group px-6 py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-medium">
                <h3>{faq.question}</h3>
                <span aria-hidden="true" className="text-muted transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">{faq.answer}</p>
            </details>
          ))}
        </div>
      </Section>

      <RelatedResources
        title="Run individual checks or compare pentesting platforms"
        includeMyPentestCta={false}
        items={[
          {
            title: "Free Website Security Check",
            href: "/free-website-security-check",
            badge: "Free tool",
            description: "Instant A–F grade across TLS, security headers, cookies, SPF/DMARC, DNSSEC, and CAA.",
          },
          {
            title: "Security Headers Checker",
            href: "/security-headers-checker",
            badge: "Free tool",
            description: "Inspect HSTS, CSP, X-Frame-Options, and Referrer-Policy with copy-paste snippets.",
          },
          {
            title: "SPF & DMARC Checker",
            href: "/spf-dmarc-checker",
            badge: "Free tool",
            description: "Check email spoofing protection, 10-lookup SPF errors, DKIM, and MTA-STS.",
          },
          {
            title: "MyPentest vs Vulnerability Scanners",
            href: "/compare/mypentest-vs-vulnerability-scanners",
            badge: "Comparison",
            description: "See how differential active pentesting differs from signature-only scanners.",
          },
        ]}
      />
      <CtaBand />
    </SiteShell>
  );
}
