import Link from "@/components/site/content-link";
import {
  EditorialAttribution,
  FreeToolLine,
  JsonLd,
  PageHeader,
  Prose,
  RelatedResources,
  Section,
  SiteShell,
  getContextualToolResources,
} from "@/components/site/page-parts";
import { guidePath, getSecurityGuide, SECURITY_GUIDES, type SecurityGuide, type SecurityGuideCategory } from "@/lib/security-guides";
import { nextSiblings } from "@/lib/sibling-links";
import { newAssessmentUrl } from "@/lib/mypentest";
import { absoluteUrl, faqJsonLd, OG_IMAGE, ORG, ORG_ID } from "@/lib/site";
import { TrialPrompt } from "@/components/site/trial-prompt";
import { PreferredSource } from "@/components/site/preferred-source";

type FooterLink = { href: string; label: string };

const TESTING_LINKS: FooterLink[] = [
  { href: "/guides/api-security-test-cases", label: "API test-case template" },
  { href: "/guides/pentest-report-template", label: "Pentest report template" },
  { href: "/mypentest/example-report", label: "View an example assessment report" },
  { href: "/website-security-checklist", label: "Website security checklist" },
  { href: "/security-playbooks", label: "Security playbooks" },
  { href: "/compare", label: "Compare security testing approaches" },
  { href: "/contact", label: "Discuss assessment scope" },
];

// Someone reading about Windows or phishing isn't after a pentest template.
const CATEGORY_LINKS: Partial<Record<SecurityGuideCategory, FooterLink[]>> = {
  "Endpoint security": [
    { href: "/blog/windows-security-event-ids-1102-4672-5140-5145-guide", label: "Windows security event IDs explained" },
    { href: "/blog/windows-security-posture-checklist", label: "Windows security posture checklist" },
    { href: "/blog/endpoint-posture-scanner-vs-edr", label: "Posture scanner or EDR: the difference" },
    { href: "/endpointradar", label: "Free open-source EDR for Windows" },
    { href: "/security-playbooks", label: "Security playbooks" },
  ],
  "Phishing and fraud": [
    { href: "/blog/how-to-read-a-suspicious-url", label: "How to read a suspicious URL" },
    { href: "/blog/phishing-link-checker-results-explained", label: "What a link checker result means" },
    { href: "/blog/lookalike-domain-courier-and-ecommerce-phishing-check", label: "Fake courier and shop links" },
    { href: "/phishing-detector", label: "Check a suspicious link free" },
    { href: "/security-playbooks", label: "Security playbooks" },
  ],
  "Digital footprint": [
    { href: "/blog/breach-exposure-check-results-explained", label: "What a breach check result means" },
    { href: "/blog/username-search-digital-footprint-review", label: "Review your old usernames" },
    { href: "/email-breach-check", label: "Check an email for breaches free" },
    { href: "/spf-dmarc-checker", label: "Check a domain's SPF and DMARC" },
    { href: "/security-playbooks", label: "Security playbooks" },
  ],
};

const CATEGORY_NAMES: Record<SecurityGuideCategory, string> = {
  "API security": "API security",
  "Web security": "web security",
  "Identity and access": "sign-in and access",
  "Endpoint security": "Windows and endpoint",
  "Cloud and network": "cloud and network",
  "Phishing and fraud": "phishing and fraud",
  "Digital footprint": "digital footprint",
  "Testing workflow": "security testing",
};

export function SecurityGuidePage({ guide }: { guide: SecurityGuide }) {
  const path = guidePath(guide.slug);
  const updatedLabel = new Date(`${guide.updated}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const contextualTools = getContextualToolResources(
    `${guide.slug} ${guide.title} ${guide.category}`,
    undefined,
    6,
  );
  const siblings = nextSiblings(
    SECURITY_GUIDES.filter((item) => item.category === guide.category),
    guide.slug,
    new Set(guide.related),
  );
  const footerLinks = CATEGORY_LINKS[guide.category] ?? TESTING_LINKS;
  const isEndpoint = guide.category === "Endpoint security";
  const isPhishing = guide.category === "Phishing and fraud";
  const isRecon = guide.category === "Digital footprint";
  const cta = guide.slug === "secure-cookie-attribute-review"
    ? { title: "Review the rest of your release.", body: "Use the pre-launch checklist to verify HTTPS, browser security headers, backups, and incident ownership alongside your session settings.", href: "/website-security-checklist", label: "Open the website security checklist" }
    : isEndpoint
    ? { title: "See what is running on your own PC.", body: "The browser PC check looks at running programs, open ports, startup items, antivirus and firewall, then says what to do. Your first check needs no account or install, and changes nothing on your PC.", href: "/endpointradar/scan", label: "Check my PC free" }
    : isPhishing
      ? { title: "Examine an unfamiliar link.", body: "PhishLens inspects URL structure locally in your browser. Verify the sender independently; a URL check cannot establish that a link is safe.", href: "/phishing-detector", label: "Explore PhishLens" }
      : isRecon
        ? { title: "Explore public-source context.", body: "MyOSINT provides leads for further investigation. Verify the source, relevance and ownership before acting on a result.", href: "/myrecon", label: "Explore MyOSINT" }
        : guide.category === "Cloud and network"
          ? { title: "Plan a scoped security assessment.", body: "Identify the assets, owners and permitted testing methods before assessing your cloud or network environment.", href: "/services", label: "Explore security services" }
          : { title: "Apply the guide to your own assessment.", body: "Start with an authorized target, known test data, and a clear scope. Use the report's evidence and coverage limits to decide which checks need further review.", href: newAssessmentUrl(), label: "Open MyPentest" };
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${absoluteUrl(path)}#article`,
    headline: guide.title,
    description: guide.description,
    abstract: guide.answer,
    datePublished: guide.published ?? guide.updated,
    dateModified: guide.updated,
    inLanguage: "en",
    articleSection: guide.category,
    author: { "@type": "Organization", name: ORG.name, url: absoluteUrl("/") },
    publisher: { "@id": ORG_ID },
    mainEntityOfPage: absoluteUrl(path),
    image: absoluteUrl(OG_IMAGE.url),
    citation: guide.sources.map((source) => source.url),
  };

  return (
    <SiteShell flip>
      <JsonLd data={articleSchema} />
      <JsonLd data={faqJsonLd(guide.faqs)} />
      <PageHeader
        crumbs={[{ name: "Security guides", path: "/guides" }, { name: guide.title, path }]}
        label={guide.category}
        title={guide.title}
        lead={guide.description}
      >
        <EditorialAttribution
          author="BugSnaps Security Research"
          dateLabel="Updated"
          dateTime={guide.updated}
          formattedDate={updatedLabel}
          compact
        />
        <PreferredSource />
      </PageHeader>

      <div className="paper"><article className="mx-auto w-full max-w-6xl px-6 py-14 sm:py-20 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(210px,1fr)] lg:gap-16">
          <div className="min-w-0">
            <section aria-labelledby="direct-answer-title" data-ai-summary="direct-answer" className="max-w-3xl rounded-2xl border border-accent/20 bg-accent/[0.04] p-6 sm:p-8">
              <h2 id="direct-answer-title" className="font-mono text-[12px] font-medium uppercase tracking-[0.16em] text-accent">
                Direct answer
              </h2>
              <p className="mt-3 text-lg leading-relaxed text-foreground/90">{guide.answer}</p>
              {guide.download && <a href={guide.download.path} download className="mt-5 inline-flex rounded-full bg-primary px-5 py-3 text-sm font-medium text-white hover:bg-accent">{guide.download.label}</a>}
            </section>

            {isEndpoint && /^(windows|defender)-/.test(guide.slug) ? (
              <aside className="mt-6 max-w-3xl rounded-2xl border-[3px] border-[#0b1020] bg-[#2456f5] p-5 text-white">
                <p className="text-sm font-bold text-[#ffd02e]">Check your own Windows PC in 60 seconds (Free)</p>
                <p className="mt-1.5 text-sm leading-relaxed text-white/95">
                  Run our read-only browser PC check to inspect Defender status, startup programs, open ports, and firewall profiles with plain-language fixes. No install and no account needed to start.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <a href="/endpointradar/scan" className="inline-flex min-h-10 items-center rounded-xl bg-[#ffd02e] px-4 text-sm font-bold text-[#0b1020] hover:bg-[#ffe07a]">
                    Check my Windows PC free
                  </a>
                  <a href="/endpointradar#check-my-pc" className="inline-flex min-h-10 items-center rounded-xl border-2 border-white px-4 text-sm font-semibold text-white hover:bg-white hover:text-[#0b1020]">
                    Open-source EDR scanner
                  </a>
                </div>
              </aside>
            ) : (
              <>
                <FreeToolLine items={contextualTools} className="mt-5" />
                <aside className="mt-5 max-w-3xl rounded-2xl border-2 border-[#0b1020] bg-[#eef1f9] p-4 sm:flex sm:items-center sm:justify-between sm:gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#0b1020]">
                      {isPhishing
                        ? "Have a suspicious link right now?"
                        : isRecon
                          ? "Want to check if your email leaked?"
                          : "Test your own website in 10 seconds (Free)"}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#414c66]">
                      {isPhishing
                        ? "Inspect it in PhishLens without visiting the site. Free, and no account needed."
                        : isRecon
                          ? "Run our free Email Breach Check or check your domain's SPF & DMARC."
                          : "Get a security grade and copy-paste fixes. Free, and no account needed."}
                    </p>
                  </div>
                  <Link
                    href={isPhishing ? "/phishing-detector" : isRecon ? "/email-breach-check" : "/free-website-security-check"}
                    className="mt-3 inline-flex min-h-10 flex-none items-center justify-center rounded-xl border-2 border-[#0b1020] bg-[#ffd02e] px-4 text-xs font-bold text-[#0b1020] hover:bg-[#ffe07a] sm:mt-0"
                  >
                    {isPhishing ? "Check link free" : isRecon ? "Check email free" : "Check my site free"}
                  </Link>
                </aside>
              </>
            )}

            {guide.quickFacts && guide.quickFacts.length > 0 && (
              <section aria-labelledby="quick-facts-title" className="mt-8 max-w-3xl">
                <h2 id="quick-facts-title" className="text-lg font-semibold">At a glance</h2>
                <div className="mt-4 overflow-x-auto rounded-2xl border border-white/[0.08]">
                  <table className="w-full text-left text-sm">
                    <tbody className="divide-y divide-white/[0.06]">
                      {guide.quickFacts.map((fact) => (
                        <tr key={fact.label}>
                          <th scope="row" className="w-1/3 bg-surface/50 px-4 py-3 align-top font-medium text-foreground/90">{fact.label}</th>
                          <td className="px-4 py-3 align-top leading-relaxed text-muted">{fact.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {guide.readNext && guide.readNext.length > 0 && (
              <nav aria-label="Go deeper" className="mt-6 max-w-3xl text-sm">
                <span className="text-muted">Go deeper: </span>
                {guide.readNext.map((item, index) => (
                  <span key={item.href}>
                    {index > 0 && <span className="text-muted"> · </span>}
                    <Link href={item.href} className="text-accent hover:underline">{item.label}</Link>
                  </span>
                ))}
              </nav>
            )}

            <Prose>
              {guide.sections.map((section, index) => {
                const source = section.source === undefined ? undefined : guide.sources[section.source];
                return (
                  <section key={section.title} aria-labelledby={`section-${index + 1}`}>
                    <h2 id={`section-${index + 1}`}>{section.title}</h2>
                    {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                    {section.checklist && (
                      <ul>
                        {section.checklist.map((item) => <li key={item}>{item}</li>)}
                      </ul>
                    )}
                    {source && (
                      <p className="!mt-3 text-sm">
                        Reference: <a href={source.url}>{source.title}</a>.
                      </p>
                    )}
                  </section>
                );
              })}
              <section aria-labelledby="limits-title">
                <h2 id="limits-title">Assessment limits</h2>
                <p>{guide.limitations}</p>
              </section>
            </Prose>

            <section aria-labelledby="faq-title" className="mt-12 max-w-3xl">
              <h2 id="faq-title" className="text-2xl font-semibold tracking-tight">Frequently asked questions</h2>
              <div className="mt-5 divide-y divide-white/[0.08] border-y border-white/[0.08]">
                {guide.faqs.map((faq) => (
                  <div key={faq.question} className="py-5">
                    <h3 className="text-base font-semibold">{faq.question}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-muted">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </section>

            <section aria-labelledby="sources-title" className="mt-12 max-w-3xl">
              <h2 id="sources-title" className="text-lg font-semibold">Primary sources and further reading</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                These guides combine published security guidance with practical assessment planning. Adapt checks to the owner&apos;s policy, environment, and authorized scope.
              </p>
              {(guide.published ?? guide.updated) === "2026-10-28" && <p className="mt-3 text-sm leading-relaxed text-muted">This guide was prepared with AI assistance using the linked sources and illustrative examples. Check current vendor guidance and your environment before making changes.</p>}
              <ul className="mt-4 space-y-3">
                {guide.sources.map((source) => (
                  <li key={source.url}>
                    <a href={source.url} className="text-sm text-accent underline-offset-4 hover:underline">{source.title}</a>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <aside className="self-start rounded-2xl border border-white/[0.08] bg-surface/50 p-6 lg:sticky lg:top-28" aria-labelledby="contents-title">
            <h2 id="contents-title" className="text-sm font-semibold">In this guide</h2>
            <ol className="mt-4 space-y-3">
              {guide.sections.map((section, index) => (
                <li key={section.title}>
                  <a href={`#section-${index + 1}`} className="text-sm leading-relaxed text-muted transition-colors hover:text-foreground">{section.title}</a>
                </li>
              ))}
              <li><a href="#limits-title" className="text-sm text-muted hover:text-foreground">Assessment limits</a></li>
              <li><a href="#faq-title" className="text-sm text-muted hover:text-foreground">Frequently asked questions</a></li>
            </ol>
          </aside>
        </div>
      </article></div>

      <Section labelledBy="related-guides-title" className="border-t border-white/[0.06]">
        <h2 id="related-guides-title" className="text-2xl font-semibold tracking-tight">Continue the assessment</h2>
        <ul className="mt-6 grid gap-5 md:grid-cols-3">
          {guide.related.map((slug) => {
            const related = getSecurityGuide(slug);
            if (!related) return null;
            return (
              <li key={slug} className="rounded-2xl border border-white/[0.08] p-6">
                <h3 className="font-semibold"><Link href={guidePath(slug)} className="hover:text-accent">{related.title}</Link></h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{related.description}</p>
              </li>
            );
          })}
        </ul>
        {siblings.length > 0 && (
          <nav aria-labelledby="more-guides-title" className="mt-8">
            <h3 id="more-guides-title" className="text-sm font-semibold">More {CATEGORY_NAMES[guide.category]} guides</h3>
            <ul className="mt-3 space-y-2">
              {siblings.map((item) => (
                <li key={item.slug}>
                  <Link href={guidePath(item.slug)} className="text-sm text-accent hover:underline">{item.title}</Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm">
          <Link href="/guides" className="text-accent hover:underline">Browse all security guides</Link>
          {footerLinks.map((item) => (
            <Link key={item.href} href={item.href} className="text-accent hover:underline">{item.label}</Link>
          ))}
        </div>
      </Section>

      <RelatedResources
        title="Verify these controls with BugSnaps tools"
        items={contextualTools}
        includeMyPentestCta={false}
      />

      <Section labelledBy="guide-cta-title" className="border-t border-white/[0.06]">
        <h2 id="guide-cta-title" className="text-2xl font-semibold tracking-tight">{cta.title}</h2>
        <p className="mt-4 max-w-2xl text-muted leading-relaxed">
          {cta.body}
        </p>
        <a href={cta.href} className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-accent">
          {cta.label}
        </a>
        <TrialPrompt product={isPhishing ? "phishlens" : isEndpoint ? "endpointradar" : "mypentest"} className="mt-10" />
      </Section>
    </SiteShell>
  );
}
