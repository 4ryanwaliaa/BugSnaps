import type { Metadata } from "next";
import Link from "@/components/site/content-link";
import { ArrowRight, Check } from "lucide-react";
import { CtaBand, JsonLd, PageHeader, RelatedResources, Section, SectionTitle, SiteShell } from "@/components/site/page-parts";
import { serviceSummaries } from "@/lib/services";
import { SERVICE_PRICING } from "@/lib/plans";
import { ORG, ORG_ID, SITE_URL, absoluteUrl, pageMetadata, serviceJsonLd } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Manual Penetration Testing & Security Services",
  description:
    "Expert-led penetration testing for web apps, APIs, networks, and cloud, plus code review and remediation retesting. Fixed quotes in writing.",
  path: "/services",
});

const servicesItemList = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "BugSnaps Security Testing Services",
  itemListElement: serviceSummaries.map((service, index) => ({
    "@type": "ListItem",
    position: index + 1,
    item: {
      "@type": "Service",
      name: service.title,
      description: service.description,
      url: absoluteUrl(service.href ?? "/services"),
      provider: { "@id": ORG_ID, "@type": "Organization", name: ORG.name, url: SITE_URL },
    },
  })),
};

export default function ServicesPage() {
  return (
    <SiteShell>
      <JsonLd
        data={serviceJsonLd({
          name: "BugSnaps Penetration Testing Services",
          description:
            "Expert-led penetration testing for web apps, APIs, networks, and cloud, plus code review and remediation retesting.",
          path: "/services",
        })}
      />
      <JsonLd data={servicesItemList} />
      <PageHeader
        crumbs={[{ name: "Services", path: "/services" }]}
        eyebrow="Services"
        title="Expert-led security testing, scoped to what you've built."
        lead="When automation isn't enough - business logic, compliance evidence, complex permissions - our testers take it from there. Delivered remotely from Gurugram, India and worldwide, aligned with OWASP Top 10 and OWASP API Security Top 10, with every engagement quoted in writing."
      />

      <Section labelledBy="list-title">
        <div className="mb-8 rounded-2xl border border-white/[0.08] bg-surface/70 p-6">
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">Remote VAPT · India &amp; Global</p>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
            BugSnaps provides remote penetration testing services in India (headquartered in Gurugram, Haryana) and globally, mapping manual web and API engagements to the{" "}
            <a href="https://owasp.org/www-project-top-ten/" className="text-accent underline-offset-4 hover:underline">OWASP Top 10</a>,{" "}
            <a href="https://owasp.org/API-Security/" className="text-accent underline-offset-4 hover:underline">OWASP API Security Top 10</a>, and{" "}
            <a href="https://owasp.org/www-project-web-security-testing-guide/" className="text-accent underline-offset-4 hover:underline">OWASP WSTG</a>.
          </p>
        </div>
        <h2 id="list-title" className="sr-only">
          All services
        </h2>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {serviceSummaries.map((service) => (
            <li key={service.title} className="flex">
              <article className="flex w-full flex-col spot rounded-2xl border border-white/[0.07] bg-surface p-6">
                <h3 className="text-lg font-semibold tracking-tight">
                  {service.href ? (
                    <Link href={service.href} className="hover:text-accent">
                      {service.title}
                    </Link>
                  ) : (
                    service.title
                  )}
                </h3>
                <p className="mt-2 flex-1 text-[15px] leading-relaxed text-muted">{service.description}</p>
                <ul className="mt-5 space-y-2 border-t border-white/[0.06] pt-4">
                  {service.deliverables.map((d) => (
                    <li key={d} className="flex items-center gap-2 text-sm text-muted">
                      <Check className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                      {d}
                    </li>
                  ))}
                </ul>
                {service.href && (
                  <Link href={service.href} className="mt-5 inline-flex items-center gap-1.5 text-sm text-accent hover:underline">
                    Learn more
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                )}
              </article>
            </li>
          ))}
        </ul>
      </Section>

      <Section labelledBy="pricing-title" className="border-t border-white/[0.05] bg-surface/40">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <SectionTitle id="pricing-title" eyebrow="Pricing" title={SERVICE_PRICING.headline} lead={SERVICE_PRICING.detail} />
          <ul className="space-y-3">
            {SERVICE_PRICING.included.map((item) => (
              <li key={item} className="flex gap-3 text-[15px] text-muted">
                <Check className="mt-1 h-4 w-4 flex-none text-success" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section labelledBy="solutions-title" className="border-t border-white/[0.05]">
        <SectionTitle
          id="solutions-title"
          eyebrow="Industry Solutions"
          title="Tailored testing for your industry and architecture."
          lead="Whether you're securing a multi-tenant SaaS, a fintech payment gateway, or preparing for an enterprise SOC 2 audit, BugSnaps delivers specialized testing workflows."
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link href="/solutions/saas-penetration-testing" className="group rounded-2xl border border-white/[0.07] bg-surface p-5 transition-colors hover:border-white/15">
            <h3 className="font-semibold group-hover:text-accent">SaaS Penetration Testing</h3>
            <p className="mt-2 text-xs leading-relaxed text-muted">Cross-tenant BOLA, invitation boundaries, and role hierarchy testing.</p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs text-accent">Learn more →</span>
          </Link>
          <Link href="/solutions/fintech-penetration-testing" className="group rounded-2xl border border-white/[0.07] bg-surface p-5 transition-colors hover:border-white/15">
            <h3 className="font-semibold group-hover:text-accent">Fintech &amp; Payment Testing</h3>
            <p className="mt-2 text-xs leading-relaxed text-muted">Price tampering, webhook HMAC forgery, and ledger race conditions.</p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs text-accent">Learn more →</span>
          </Link>
          <Link href="/solutions/startup-penetration-testing" className="group rounded-2xl border border-white/[0.07] bg-surface p-5 transition-colors hover:border-white/15">
            <h3 className="font-semibold group-hover:text-accent">Penetration Testing for Startups</h3>
            <p className="mt-2 text-xs leading-relaxed text-muted">Rapid, affordable assessments to pass enterprise vendor risk reviews.</p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs text-accent">Learn more →</span>
          </Link>
          <Link href="/solutions/soc2-penetration-testing" className="group rounded-2xl border border-white/[0.07] bg-surface p-5 transition-colors hover:border-white/15">
            <h3 className="font-semibold group-hover:text-accent">SOC 2 Compliance Pentesting</h3>
            <p className="mt-2 text-xs leading-relaxed text-muted">Scope an expert assessment and agree report and retest deliverables with your team and assessor.</p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs text-accent">Learn more →</span>
          </Link>
          <Link href="/solutions/api-penetration-testing" className="group rounded-2xl border border-white/[0.07] bg-surface p-5 transition-colors hover:border-white/15">
            <h3 className="font-semibold group-hover:text-accent">API Penetration Testing</h3>
            <p className="mt-2 text-xs leading-relaxed text-muted">REST, GraphQL query depth, mass assignment, and token privilege boundaries.</p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs text-accent">Learn more →</span>
          </Link>
          <Link href="/us-vs-competitors" className="group rounded-2xl border border-accent/25 bg-accent/[0.05] p-5 transition-colors hover:border-accent/40">
            <h3 className="font-semibold text-accent">Sector Benchmarks &amp; Competitors</h3>
            <p className="mt-2 text-xs leading-relaxed text-muted">See how BugSnaps compares against legacy DAST and AI tools across sectors.</p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs text-accent">View benchmarks →</span>
          </Link>
        </div>
      </Section>

      <Section labelledBy="individuals-title" className="border-t border-white/[0.05]">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-white/[0.08] bg-surface p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 id="individuals-title" className="text-lg font-semibold tracking-tight">For individuals: BugSnaps Personal</h2>
            <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">
              Find the accounts and data-broker listings tied to your identity, and remove them - consent-first, using
              official platform processes.
            </p>
          </div>
          <Link href="/personal" className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-white/10 px-5 text-sm hover:border-white/20">
            Explore BugSnaps Personal
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </Section>

      <RelatedResources
        eyebrow="Start with automated & passive checks"
        title="Prepare for a penetration test with BugSnaps tools"
        items={[
          {
            title: "Free Website Security Check",
            href: "/free-website-security-check",
            badge: "Free tool",
            description: "Inspect HTTPS, security headers, cookies, and email DNS records in seconds.",
          },
          {
            title: "Example MyPentest Report",
            href: "/mypentest/example-report",
            badge: "Sample output",
            description: "See CVSS-scored evidence, attack paths, and prioritized remediation formatting.",
          },
          {
            title: "Security Readiness & Trust",
            href: "/security-readiness",
            badge: "Methodology",
            description: "Review authorization rules, safe-active testing limits, and audit preparation steps.",
          },
        ]}
      />

      <CtaBand />
    </SiteShell>
  );
}
