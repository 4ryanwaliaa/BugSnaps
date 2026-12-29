import Link from "@/components/site/content-link";
import { ArrowRight, } from "lucide-react";
import { CtaBand, JsonLd, RelatedResources, Section, SiteShell, PageHeader, ToolStage } from "@/components/site/page-parts";
import { AdSlot } from "@/components/site/ad-slot";
import { TrialPrompt } from "@/components/site/trial-prompt";
import { PageSummary } from "@/components/site/page-summary";
import { FilmFeature } from "@/components/site/tool-films";
import { InstantSecurityCheck } from "@/components/security-check/instant-check";
import { ORG_ID, SITE_URL, faqJsonLd, howToJsonLd } from "@/lib/site";
import { TOOL_PAGES, type ToolPage } from "@/lib/security-check-pages";

/** Shared layout for the free instant-check tool pages. */
export function SecurityToolPage({ page }: { page: ToolPage }) {
  const siblings = TOOL_PAGES.filter((p) => p.path !== page.path);
  return (
    <SiteShell>
      <JsonLd data={faqJsonLd(page.faqs)} />
      <JsonLd
        data={howToJsonLd({
          name: `How to run ${page.h1}`,
          description: page.description,
          path: page.path,
          totalTime: page.totalTime,
          steps: page.steps.map((step) => ({
            name: step.title,
            text: step.text,
            url: "#how-it-works",
          })),
        })}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: page.h1,
          url: `${SITE_URL}${page.path}`,
          applicationCategory: "SecurityApplication",
          operatingSystem: "Web",
          description: page.description,
          isAccessibleForFree: true,
          publisher: { "@id": ORG_ID },
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />
      <PageHeader
        tone="sun"
        crumbs={[{ name: "Free tools", path: "/free-tools" }, { name: page.h1, path: page.path }]}
        title={page.h1}
        lead={page.lead}
      />
      <ToolStage tone="sun" id="checker" className="check-stage">
        <InstantSecurityCheck focus={page.focus} sample={page.sample} />
      </ToolStage>

      <AdSlot placement="afterTool" className="pt-10" />

      <Section labelledBy="what-we-check">
        <PageSummary className="mb-12">{page.summary}</PageSummary>
        <h2 id="what-we-check" className="text-3xl font-semibold tracking-tight">What this check looks at</h2>
        <p className="mt-3 max-w-2xl text-muted">
          Passive checks only: public DNS, public certificate logs and one ordinary homepage visit. Nothing is sent that a normal browser wouldn&apos;t send.
        </p>
        <dl className="mt-8 grid gap-3 sm:grid-cols-2">
          {page.checks.map((check) => (
            <div key={check.name} className="rounded-2xl border border-white/[0.07] bg-surface p-5">
              <dt className="font-semibold">{check.name}</dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-muted">{check.why}</dd>
            </div>
          ))}
        </dl>
      </Section>

      {page.path === "/free-website-security-check" ? (
        <Section labelledBy="report-card-film-title" className="border-t border-white/[.07]">
          <FilmFeature film="bs2" titleId="report-card-film-title" placement="website_check" title="A report card for your website.">
            <p>This 23-second film shows what you get: a grade, and a list of what to fix. The report in it is a sample.</p>
          </FilmFeature>
        </Section>
      ) : null}

      <Section labelledBy="how-it-works" className="border-t border-white/[.07]">
        <h2 id="how-it-works" className="text-3xl font-semibold tracking-tight">How it works</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {page.steps.map((step, index) => (
            <li key={step.title} className="rounded-2xl border border-white/[0.07] bg-surface p-6">
              <span className="font-mono text-xs text-muted-2">0{index + 1}</span>
              <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-10 rounded-2xl border border-white/[0.07] p-6">
          <h3 className="font-semibold">What a passive check can&apos;t see</h3>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
            Broken login and password reset flows, one user reading another user&apos;s data (IDOR/BOLA), SQL injection, cross-site scripting, exposed admin
            panels and leaky API endpoints are all invisible from DNS and headers. Finding those needs active testing, which is only safe and legal on a
            site you own.{" "}
            <Link href="/mypentest" className="text-accent hover:underline">MyPentest</Link> does that after you prove the site is yours with a small file or a
            DNS record. New accounts get 1 free scan with no card.
          </p>
        </div>
        <TrialPrompt product="mypentest" className="mt-10" />
      </Section>

      <Section labelledBy="passive-vs-dast" className="border-t border-white/[.07]">
        <h2 id="passive-vs-dast" className="text-3xl font-semibold tracking-tight">{page.positioning.heading}</h2>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-muted">{page.positioning.summary}</p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {page.positioning.points.map((point) => (
            <div key={point.title} className="rounded-2xl border border-white/[0.07] bg-surface p-6">
              <h3 className="text-base font-semibold">{point.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-muted">{point.detail}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section labelledBy="tool-faq" className="border-t border-white/[.07]">
        <h2 id="tool-faq" className="text-3xl font-semibold tracking-tight">Questions</h2>
        <div className="mt-8 space-y-7">
          {page.faqs.map(({ question, answer }) => (
            <div key={question}>
              <h3 className="font-semibold">{question}</h3>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">{answer}</p>
            </div>
          ))}
        </div>
      </Section>

      <AdSlot placement="inContent" className="border-t border-white/[.07] pt-10" />

      <Section labelledBy="more-tools" className="border-t border-white/[.07]">
        <h2 id="more-tools" className="text-2xl font-semibold tracking-tight">More free checks and next steps</h2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {[...siblings.map((p) => ({ path: p.path, label: p.h1 })), ...page.related.filter((r) => !siblings.some((s) => s.path === r.path))].map((link) => (
            <li key={link.path}>
              <Link href={link.path} className="group flex items-center justify-between rounded-2xl border border-white/[0.07] bg-surface px-5 py-4 text-sm font-medium hover:border-accent/40">
                {link.label}
                <ArrowRight className="h-4 w-4 text-muted-2 transition-transform group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <RelatedResources
        title="Guides and tools for fixing what you find"
        lead="Use these technical guides and companion checks to harden headers, TLS, cookies, and email authentication."
        items={page.guides.map((g) => ({
          title: g.label,
          href: g.path,
          description: g.description,
          badge: g.badge,
        }))}
      />

      <CtaBand />
    </SiteShell>
  );
}
