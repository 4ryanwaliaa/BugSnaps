import type { Metadata } from "next";
import Link from "@/components/site/content-link";
import { ArrowRight, ShieldCheck, Radar, Link2, Search } from "lucide-react";
import {
  CtaBand,
  JsonLd,
  PageHeader,
  Section,
  SectionTitle,
  SiteShell,
} from "@/components/site/page-parts";
import { AllToolsBundleCard } from "@/components/pricing";
import {
  EXISTING_STATIC_SOLUTIONS,
  PROMO_HUB_PATH,
  PROMO_PAGES,
  getPromoPagesByProduct,
  promoPath,
  type PromoProductId,
  type PromoTopicCategory,
} from "@/lib/promo-pages";
import { collectionPageJsonLd, pageMetadata } from "@/lib/site";

const HUB_TITLE = "BugSnaps Security Solutions & Tool Workflows";
const HUB_DESCRIPTION =
  "Explore role, industry, compliance, and threat playbooks across MyPentest automated pentesting, PhishLens, EndpointRadar (EDR), and MyRecon.";

export const metadata: Metadata = pageMetadata({
  title: HUB_TITLE,
  description: HUB_DESCRIPTION,
  path: PROMO_HUB_PATH,
  absoluteTitle: true,
});

const PRODUCT_SECTIONS: {
  id: PromoProductId;
  sectionId: string;
  eyebrow: string;
  title: string;
  lead: string;
  productHref: string;
  productLabel: string;
  icon: typeof ShieldCheck;
  badge?: string;
}[] = [
  {
    id: "mypentest",
    sectionId: "mypentest-solutions",
    eyebrow: "Main Flagship Tool · Automated Pentesting",
    title: "MyPentest Web & API Penetration Testing Solutions",
    lead: "DNS-verified automated web and API security testing running 56 checks (32 passive + 24 safe-active) with CVSS 3.1 scoring and PDF, JSON, and SARIF 2.1.0 exports.",
    productHref: "/mypentest",
    productLabel: "Open MyPentest workspace",
    icon: ShieldCheck,
    badge: "Flagship",
  },
  {
    id: "phishlens",
    sectionId: "phishlens-solutions",
    eyebrow: "Local Link Triage & .eml Analysis",
    title: "PhishLens Phishing URL Checker & Team Triage Solutions",
    lead: "Browser-local phishing link analysis with Punycode decoding, IOC refanging, 100-URL team batch queues, redacted CSV/JSON exports, and offline .eml header CLI inspection.",
    productHref: "/phishing-detector",
    productLabel: "Open PhishLens link checker",
    icon: Link2,
  },
  {
    id: "endpointradar",
    sectionId: "endpointradar-solutions",
    eyebrow: "Endpoint Detection & Response (EDR)",
    title: "EndpointRadar (EDR) Host Telemetry & Windows Posture Solutions",
    lead: "Apache-2.0 zero-dependency Python EndpointRadar (EDR) for MITRE ATT&CK LOLBin checks, socket-to-PID mapping, persistence audits, SHA-256 FIM, and WinRM remote triage.",
    productHref: "/endpointradar",
    productLabel: "Open EndpointRadar (EDR)",
    icon: Radar,
  },
  {
    id: "myrecon",
    sectionId: "myrecon-solutions",
    eyebrow: "Public OSINT & Scope-Guarded CLI",
    title: "MyRecon Digital Footprint & OSINT Investigation Solutions",
    lead: "Unified public-source WHOIS, DNS/MX, IP context, breach exposure, and username leads on web (myrecon.xyz) and Android 11+, paired with scope-guarded TLS and CSP CLI checks.",
    productHref: "/myrecon",
    productLabel: "Explore MyRecon OSINT",
    icon: Search,
  },
];

const CATEGORY_ORDER: PromoTopicCategory[] = [
  "Industries",
  "Workflows & Threats",
  "Tech Stacks",
  "Compliance & Audit Readiness",
  "Team Roles",
  "Deployment & Regional",
];

export default function SolutionsHubPage() {
  const allCollectionItems = [
    ...EXISTING_STATIC_SOLUTIONS.map((item) => ({
      name: item.title,
      path: item.path,
    })),
    ...PROMO_PAGES.map((page) => ({
      name: page.h1,
      path: promoPath(page.slug),
    })),
  ];

  const totalCount = allCollectionItems.length;

  return (
    <SiteShell>
      <JsonLd
        data={collectionPageJsonLd({
          name: HUB_TITLE,
          description: HUB_DESCRIPTION,
          path: PROMO_HUB_PATH,
          items: allCollectionItems,
        })}
      />

      <PageHeader
        crumbs={[{ name: "Solutions", path: PROMO_HUB_PATH }]}
        eyebrow={`Security Solutions Hub · ${totalCount} Workflows`}
        title="Security Workflows Across All Four BugSnaps Tools"
        lead="Browse industry playbooks, technical check deep-dives, compliance readiness workflows, and team guides across MyPentest (flagship web and API pentesting), PhishLens, EndpointRadar (EDR), and MyRecon."
      >
        <div className="flex flex-wrap gap-3">
          {PRODUCT_SECTIONS.map((group) => (
            <a
              key={group.id}
              href={`#${group.sectionId}`}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-surface px-4 py-2 text-sm text-muted transition-colors hover:border-white/25 hover:text-foreground"
            >
              <span>{group.title.split(" ")[0]}</span>
              {group.badge ? (
                <span className="rounded-full bg-coral/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-coral">
                  {group.badge}
                </span>
              ) : null}
            </a>
          ))}
        </div>
      </PageHeader>

      <Section labelledBy="overview-bundle-title" className="border-t border-white/[0.05]">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <div>
            <SectionTitle
              id="overview-bundle-title"
              eyebrow="Unified Ecosystem"
              title="Pick the exact tool workflow matching your environment."
              lead="BugSnaps separates active DNS-verified web and API penetration testing (MyPentest), local URL and .eml phishing triage (PhishLens), host EDR telemetry and Windows posture (EndpointRadar), and passive public OSINT (MyRecon) so each control stays transparent and honest about its boundaries."
            />
            <div className="mt-6 flex flex-wrap gap-4 text-sm">
              <Link href="/products" className="text-accent hover:underline">
                Compare all four products <span aria-hidden="true">↗</span>
              </Link>
              <Link href="/pricing" className="text-accent hover:underline">
                INR &amp; USD pricing plans <span aria-hidden="true">↗</span>
              </Link>
              <Link href="/open-source" className="text-accent hover:underline">
                Apache-2.0 open-source EDR <span aria-hidden="true">↗</span>
              </Link>
              <Link href="/community" className="text-accent hover:underline">
                Community CLI editions <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
          <AllToolsBundleCard
            region="intl"
            allowRegionToggle={true}
            headingLevel="h3"
          />
        </div>
      </Section>

      {PRODUCT_SECTIONS.map((group, idx) => {
        const Icon = group.icon;
        const clusterPages = getPromoPagesByProduct(group.id);
        const categories = CATEGORY_ORDER.map((category) => ({
          category,
          items: clusterPages.filter((p) => p.category === category),
        })).filter((entry) => entry.items.length > 0);

        return (
          <Section
            key={group.id}
            id={group.sectionId}
            labelledBy={`${group.id}-heading`}
            className={
              idx % 2 === 0
                ? "border-t border-white/[0.05] bg-surface/35"
                : "border-t border-white/[0.05]"
            }
          >
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <SectionTitle
                id={`${group.id}-heading`}
                eyebrow={group.eyebrow}
                title={group.title}
                lead={group.lead}
              />
              <Link
                href={group.productHref}
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/15 bg-surface px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-white/30"
              >
                <Icon className="h-4 w-4 text-coral" aria-hidden="true" />
                {group.productLabel}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {group.id === "mypentest" ? (
              <div className="mt-10">
                <h3 className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-coral">
                  Core Pentest Playbooks ({EXISTING_STATIC_SOLUTIONS.length})
                </h3>
                <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {EXISTING_STATIC_SOLUTIONS.map((item) => (
                    <Link
                      key={item.path}
                      href={item.path}
                      className="spot group flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-surface p-5 transition-colors hover:border-white/25"
                    >
                      <div>
                        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-2">
                          MyPentest · Core Solution
                        </p>
                        <p className="mt-2 font-semibold text-foreground group-hover:text-accent">
                          {item.title}
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-muted">
                          {item.summary}
                        </p>
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-accent">
                        Read playbook
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="mt-10 space-y-10">
              {categories.map(({ category, items }) => (
                <div key={category}>
                  <h3 className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-muted-2">
                    {category} ({items.length})
                  </h3>
                  <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {items.map((page) => (
                      <Link
                        key={page.slug}
                        href={promoPath(page.slug)}
                        className="spot group flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-surface p-5 transition-colors hover:border-white/20"
                      >
                        <div>
                          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-2">
                            {page.breadcrumbLabel}
                          </p>
                          <p className="mt-2 font-semibold text-foreground group-hover:text-accent">
                            {page.h1}
                          </p>
                          <p className="mt-2 text-sm leading-relaxed text-muted">
                            {page.description}
                          </p>
                        </div>
                        <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-accent">
                          Explore workflow
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Section>
        );
      })}

      <CtaBand
        title="Ready to test your web apps, links, endpoints, or public domains?"
        lead="Verify domain ownership for a free MyPentest scan, inspect links locally in PhishLens, run EndpointRadar (EDR), or start a 7-day All-Tools Bundle preview."
        primary={{ label: "Start your free pentest", href: "/mypentest" }}
        secondary={{ label: "View pricing & bundle", href: "/pricing" }}
      />
    </SiteShell>
  );
}
