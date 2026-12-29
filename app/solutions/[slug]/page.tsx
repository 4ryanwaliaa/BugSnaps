import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, ShieldAlert } from "lucide-react";
import Link from "@/components/site/content-link";
import { LocalProductVideo } from "@/components/site/local-product-video";
import {
  CtaBand,
  JsonLd,
  PageHeader,
  Section,
  SectionTitle,
  SiteShell,
} from "@/components/site/page-parts";
import { ProductPricingStrip } from "@/components/pricing";
import {
  PROMO_HUB_PATH,
  PROMO_PAGES,
  getPromoPage,
  promoPath,
  type PromoProductId,
} from "@/lib/promo-pages";
import { nextSiblings } from "@/lib/sibling-links";
import { faqJsonLd, pageMetadata, serviceJsonLd } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return PROMO_PAGES.map((page) => ({ slug: page.slug }));
}

const PRODUCT_META: Record<
  PromoProductId,
  {
    name: string;
    href: string;
    ctaLabel: string;
    videoEyebrow: string;
    videoTitle: string;
    videoLead: string;
    pricingEyebrow: string;
    pricingTitle: string;
    pricingLead: string;
    ctaTitle: string;
    ctaLead: string;
    ctaPrimaryHref: string;
    ctaPrimaryLabel: string;
  }
> = {
  mypentest: {
    name: "MyPentest Automated Pentesting",
    href: "/mypentest",
    ctaLabel: "Open MyPentest workspace",
    videoEyebrow: "MyPentest Walkthrough",
    videoTitle: "See DNS-verified automated web & API pentesting in action.",
    videoLead:
      "Watch how MyPentest verifies domain ownership, executes 62 non-destructive checks, and exports CVSS 3.1 PDF, JSON, and SARIF 2.1.0 evidence.",
    pricingEyebrow: "MyPentest Plans",
    pricingTitle: "Start free, then try MyPentest Monthly free for 3 days.",
    pricingLead:
      "A free account includes 1 scan (up to 200 URLs). MyPentest Monthly starts with a 3-day free trial, then 10 scans a month with every finding shown.",
    ctaTitle: "Verify your domain and run a real MyPentest scan.",
    ctaLead:
      "Start with 1 free scan (up to 200 URLs) or a 3-day free trial of MyPentest Monthly.",
    ctaPrimaryHref: "/mypentest",
    ctaPrimaryLabel: "Launch MyPentest",
  },
  phishlens: {
    name: "PhishLens Phishing Link Checker",
    href: "/phishing-detector",
    ctaLabel: "Open PhishLens link checker",
    videoEyebrow: "PhishLens Walkthrough",
    videoTitle: "See local phishing link inspection and team batch triage.",
    videoLead:
      "Watch how PhishLens unpacks Punycode, @ traps, nested redirects, 100-URL team batches, and redacted exports without visiting untrusted URLs.",
    pricingEyebrow: "PhishLens Plans",
    pricingTitle: "Free browser link inspection, plus a shared team inbox.",
    pricingLead:
      "Inspect links free in your browser, or start a 3-day free trial of PhishLens Team for a shared review inbox.",
    ctaTitle: "Check suspicious links locally before anyone clicks.",
    ctaLead:
      "Use PhishLens free in your browser, run the offline .eml Python CLI, or start a 3-day PhishLens Team trial.",
    ctaPrimaryHref: "/phishing-detector",
    ctaPrimaryLabel: "Open PhishLens",
  },
  endpointradar: {
    name: "EndpointRadar (EDR)",
    href: "/endpointradar",
    ctaLabel: "Explore EndpointRadar (EDR)",
    videoEyebrow: "EndpointRadar (EDR) Walkthrough",
    videoTitle: "Inspect MITRE ATT&CK LOLBins, sockets, persistence, FIM, and Windows posture.",
    videoLead:
      "See the Apache-2.0 Python CLI collect point-in-time EDR telemetry locally or over WinRM and compare up to 100 host scans tab-locally.",
    pricingEyebrow: "EndpointRadar (EDR) Plans",
    pricingTitle: "Apache-2.0 CLI & local workspace free, or go managed.",
    pricingLead:
      "Audit endpoint JSON snapshots free in your browser, or start a 3-day free trial of EndpointRadar Managed (beta), a shared workspace for your devices' scans.",
    ctaTitle: "Audit workstation processes, sockets, and Windows posture today.",
    ctaLead:
      "Download the open-source Apache-2.0 Python CLI or open the free 100-record EndpointRadar (EDR) browser workspace.",
    ctaPrimaryHref: "/endpointradar",
    ctaPrimaryLabel: "Open EndpointRadar (EDR)",
  },
  myrecon: {
    name: "MyOSINT OSINT & Footprint Platform",
    href: "/myrecon",
    ctaLabel: "Explore MyOSINT OSINT",
    videoEyebrow: "MyOSINT Walkthrough",
    videoTitle: "Inspect WHOIS timelines, DNS posture, IP context, and username leads.",
    videoLead:
      "See MyOSINT across web (myosintapp.com), Android 11+, and the scope-guarded Apache-2.0 Community CLI with clear attribution boundaries.",
    pricingEyebrow: "MyOSINT Plans",
    pricingTitle: "Free web & Android OSINT lookups. Paid plans on myosintapp.com.",
    pricingLead:
      "Start with MyOSINT free on web and Android. MyOSINT is a separate product with its own plans on myosintapp.com.",
    ctaTitle: "Explore public domain, DNS, and digital footprint context.",
    ctaLead:
      "Launch MyOSINT on web or Android 11+, or test scope-guarded TLS/CSP checks locally.",
    ctaPrimaryHref: "/myrecon",
    ctaPrimaryLabel: "Explore MyOSINT",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = getPromoPage(slug);
  if (!page) return {};
  return pageMetadata({
    title: page.title,
    description: page.description,
    path: promoPath(page.slug),
    absoluteTitle: true,
    type: "website",
  });
}

export default async function PromoSolutionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = getPromoPage(slug);
  if (!page) notFound();

  const meta = PRODUCT_META[page.productId];
  const relatedPages = page.relatedSlugs
    .map((relSlug) => getPromoPage(relSlug))
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));
  const siblings =
    page.productId === "phishlens" || page.productId === "endpointradar"
      ? nextSiblings(
          PROMO_PAGES.filter((item) => item.productId === page.productId),
          page.slug,
          new Set(page.relatedSlugs),
        )
      : [];

  return (
    <SiteShell>
      <JsonLd
        data={serviceJsonLd({
          name: page.h1,
          description: page.description,
          path: promoPath(page.slug),
        })}
      />
      <JsonLd data={faqJsonLd(page.faqs)} />

      <PageHeader
        crumbs={[
          { name: "Solutions", path: PROMO_HUB_PATH },
          { name: page.breadcrumbLabel, path: promoPath(page.slug) },
        ]}
        eyebrow={page.eyebrow}
        title={page.h1}
        lead={page.lead}
      >
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-2">
          <span className="rounded-full border border-white/10 bg-surface px-3 py-1 font-mono uppercase tracking-[0.12em]">
            {page.category}
          </span>
          <span>Updated {page.updated}</span>
          <Link href={meta.href} className="font-medium text-accent hover:underline">
            {meta.ctaLabel} <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </PageHeader>

      <Section labelledBy="overview-title" className="border-t border-white/[0.05]">
        <div className="max-w-3xl">
          <SectionTitle
            id="overview-title"
            eyebrow="Overview"
            title={page.overview.heading}
          />
          <div className="mt-6 space-y-4 text-[16px] leading-[1.75] text-muted">
            <p>{page.overview.summary}</p>
            <p>{page.overview.context}</p>
          </div>
        </div>
      </Section>

      <Section
        labelledBy="checks-title"
        className="border-t border-white/[0.05] bg-surface/35"
      >
        <SectionTitle
          id="checks-title"
          eyebrow="Technical Checks"
          title="What this workflow inspects and surfaces"
        />
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {page.keyChecks.map((check) => (
            <div
              key={check.title}
              className="spot flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-surface p-6"
            >
              <div>
                <h3 className="text-lg font-semibold text-foreground">
                  {check.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {check.detail}
                </p>
              </div>
              <p className="mt-5 border-t border-white/[0.06] pt-3 font-mono text-xs text-coral">
                Signal: {check.signal}
              </p>
            </div>
          ))}
        </div>
      </Section>

      <Section labelledBy="workflow-title" className="border-t border-white/[0.05]">
        <SectionTitle
          id="workflow-title"
          eyebrow="Execution"
          title="Step-by-step operational workflow"
        />
        <ol className="mt-10 grid gap-6 lg:grid-cols-3">
          {page.workflowSteps.map((step, index) => (
            <li
              key={step.title}
              className="spot rounded-2xl border border-white/[0.08] bg-surface p-6"
            >
              <span className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-coral">
                Step 0{index + 1}
              </span>
              <h3 className="mt-2 text-lg font-semibold text-foreground">
                {step.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {step.detail}
              </p>
            </li>
          ))}
        </ol>
      </Section>

      <Section
        labelledBy="limits-title"
        className="border-t border-white/[0.05] bg-surface/35"
      >
        <SectionTitle
          id="limits-title"
          eyebrow="Remediation & Boundaries"
          title={page.remediationAndLimits.heading}
        />
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="spot rounded-2xl border border-white/[0.08] bg-surface p-6">
            <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
              <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />
              Practical Remediation Priorities
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {page.remediationAndLimits.remediation}
            </p>
          </div>
          <div className="spot rounded-2xl border border-white/[0.08] bg-surface p-6">
            <h3 className="flex items-center gap-2 text-base font-semibold text-foreground">
              <ShieldAlert className="h-4 w-4 text-coral" aria-hidden="true" />
              Scope &amp; Boundary Transparency
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {page.remediationAndLimits.scopeLimit}
            </p>
          </div>
        </div>
      </Section>

      <Section labelledBy="demo-title" className="border-t border-white/[0.05]">
        <SectionTitle
          id="demo-title"
          eyebrow={meta.videoEyebrow}
          title={meta.videoTitle}
          lead={meta.videoLead}
        />
        <div className="mt-8">
          <LocalProductVideo productId={page.productId} />
        </div>
      </Section>

      <Section
        labelledBy="pricing-title"
        className="border-t border-white/[0.05] bg-surface/35"
      >
        <SectionTitle
          id="pricing-title"
          eyebrow={meta.pricingEyebrow}
          title={meta.pricingTitle}
          lead={meta.pricingLead}
        />
        <div className="mt-8">
          <ProductPricingStrip
            productId={page.productId}
            region="intl"
            allowRegionToggle={true}
            headingLevel="h3"
          />
        </div>
      </Section>

      <Section labelledBy="ecosystem-title" className="border-t border-white/[0.05]">
        <SectionTitle
          id="ecosystem-title"
          eyebrow="Explore Further"
          title="Related workflows and BugSnaps resources"
        />
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="spot rounded-2xl border border-white/[0.08] bg-surface p-6">
            <h3 className="text-base font-semibold text-foreground">
              Related Solution Workflows
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              {[...relatedPages, ...siblings].map((rel) => (
                <li key={rel.slug}>
                  <Link
                    href={promoPath(rel.slug)}
                    className="inline-flex items-center gap-1.5 text-accent hover:underline"
                  >
                    {rel.h1}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </li>
              ))}
              {page.guideLinks?.map((guide) => (
                <li key={guide.href}>
                  <Link
                    href={guide.href}
                    className="inline-flex items-center gap-1.5 text-muted hover:text-foreground hover:underline"
                  >
                    {guide.label}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="spot rounded-2xl border border-white/[0.08] bg-surface p-6">
            <h3 className="text-base font-semibold text-foreground">
              Core BugSnaps Ecosystem
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <Link href={meta.href} className="text-accent hover:underline">
                  {meta.name} <span aria-hidden="true">↗</span>
                </Link>
              </li>
              <li>
                <Link href={PROMO_HUB_PATH} className="text-accent hover:underline">
                  All Security Solutions Hub <span aria-hidden="true">↗</span>
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="text-accent hover:underline">
                  Full INR &amp; USD pricing{" "}
                  <span aria-hidden="true">↗</span>
                </Link>
              </li>
              <li>
                <Link href="/open-source" className="text-accent hover:underline">
                  Open-Source EndpointRadar (EDR) <span aria-hidden="true">↗</span>
                </Link>
              </li>
              <li>
                <Link href="/community" className="text-accent hover:underline">
                  Community CLI Tools &amp; Contribution Tracks{" "}
                  <span aria-hidden="true">↗</span>
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </Section>

      <Section
        id="faq"
        labelledBy="faq-title"
        className="border-t border-white/[0.05] bg-surface/35"
      >
        <SectionTitle
          id="faq-title"
          eyebrow="FAQ"
          title="Frequently Asked Questions"
        />
        <div className="mt-10 max-w-3xl divide-y divide-white/[0.06] rounded-2xl border border-white/[0.07] bg-surface">
          {page.faqs.map((faq) => (
            <details key={faq.question} className="group px-6 py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-medium">
                <h3>{faq.question}</h3>
                <span
                  aria-hidden="true"
                  className="text-muted transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </Section>

      <CtaBand
        title={meta.ctaTitle}
        lead={meta.ctaLead}
        primary={{ label: meta.ctaPrimaryLabel, href: meta.ctaPrimaryHref }}
        secondary={{ label: "Browse all solutions", href: PROMO_HUB_PATH }}
      />
    </SiteShell>
  );
}
