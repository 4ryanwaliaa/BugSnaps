import type { Metadata } from "next";
import Link from "@/components/site/content-link";
import { Clock, DollarSign, ArrowRight, Rocket } from "lucide-react";
import { CtaBand, JsonLd, PageHeader, RelatedResources, Section, SectionTitle, SiteShell } from "@/components/site/page-parts";
import { LocalProductVideo } from "@/components/site/local-product-video";
import { ProductPricingStrip } from "@/components/pricing";
import { faqJsonLd, pageMetadata, serviceJsonLd } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Startup Penetration Testing in India",
  description:
    "Start with a free web security assessment or discuss expert-led penetration testing for your startup in India. Compare scope and pricing.",
  path: "/solutions/startup-penetration-testing",
});

const faqs = [
  {
    question: "When should an early-stage startup get a penetration test?",
    answer:
      "Consider testing before a launch, after significant authentication or payment changes, and when a customer requests a security review. Choose the scope and testing method around the application and the evidence the reviewer requires.",
  },
  {
    question: "How long does a BugSnaps startup assessment take?",
    answer:
      "Automated scan duration depends on DNS verification, scope, reachable routes, supplied accounts and scan limits. You can watch progress in the app. Expert-led schedules and report delivery are agreed during scoping; this page does not promise a fixed turnaround.",
  },
  {
    question: "Do enterprise customers accept BugSnaps reports during procurement reviews?",
    answer:
      "Acceptance depends on the customer and the evidence they request. MyPentest reports technical findings within automated coverage. If procurement requires independent manual testing, a specific report or a signed retest document, discuss those as separately scoped deliverables before booking.",
  },
];

export default function StartupPenetrationTestingPage() {
  return (
    <SiteShell>
      <JsonLd
        data={serviceJsonLd({
          name: "Startup Penetration Testing in India",
          description:
            "Free automated web assessments and separately scoped expert penetration testing for startups preparing for launch or enterprise customer reviews.",
          path: "/solutions/startup-penetration-testing",
        })}
      />
      <JsonLd data={faqJsonLd(faqs)} />
      <PageHeader
        crumbs={[
          { name: "Solutions", path: "/solutions" },
          { name: "Startup Penetration Testing", path: "/solutions/startup-penetration-testing" },
        ]}
        eyebrow="Startup Security"
        title="Penetration testing for startups in India"
        lead="Start with a free automated web assessment or discuss a remote, expert-led penetration test for your startup. Choose the scope and report around your product and your customer’s requirements."
      />

      <Section labelledBy="overview-title">
        <h2 id="overview-title" className="text-2xl font-semibold tracking-tight">
          A Practical Starting Point for Startup Security
        </h2>
        <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-muted">
          Your first assessment can help uncover exposed secrets, access-control weaknesses, injection indicators and configuration issues. MyPentest runs defined checks on a verified domain and reports evidence and confidence. Use those observations to plan remediation and decide where a deeper expert review is needed.
        </p>

        <div className="mt-8 rounded-2xl border border-white/[0.08] bg-surface p-6">
          <h3 className="text-lg font-semibold">Scope before promises</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">The free scan, MyPentest Monthly and expert engagements serve different needs. Current plan access is listed on the pricing page; no measured cost-saving or time-to-scan percentage is published.</p>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border border-white/[0.08] bg-surface p-5">
            <Clock className="h-5 w-5 text-accent" />
            <h3 className="mt-3 font-semibold">Self-Service Assessment Setup</h3>
            <p className="mt-2 text-sm text-muted">
              Create an account, verify DNS ownership and configure your authorized scope. Supply dedicated test accounts for signed-in checks.
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-surface p-5">
            <DollarSign className="h-5 w-5 text-emerald-400" />
            <h3 className="mt-3 font-semibold">Predictable Flat Pricing</h3>
            <p className="mt-2 text-sm text-muted">
              MyPentest Monthly is one flat monthly price after a 7-day free trial, cancelled anytime. Check current pricing for scan allowances and report access.
            </p>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-surface p-5">
            <Rocket className="h-5 w-5 text-blue-400" />
            <h3 className="mt-3 font-semibold">Prepare for Customer Questionnaires</h3>
            <p className="mt-2 text-sm text-muted">
              Ask the customer what testing and report evidence they require. Expert engagements and signed deliverables are agreed separately.
            </p>
          </div>
        </div>
      </Section>

      <Section labelledBy="india-startup-title" className="border-t border-white/[0.05]">
        <h2 id="india-startup-title" className="text-2xl font-semibold tracking-tight">Plan your startup security assessment in India</h2>
        <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-muted">BugSnaps is based in Gurugram and offers remote website and API assessments. For an automated starting point, MyPentest has a free scan and India checkout in INR for paid scan packs. Expert-led testing is scoped separately: share your applications, roles, timeline and customer reporting requirements to discuss a quote.</p>
        <div className="mt-5 flex flex-wrap gap-5 text-sm font-medium text-accent">
          <Link href="/pricing" className="hover:underline">See current plans and pricing</Link>
          <Link href="/blog/penetration-testing-for-startups" className="hover:underline">Read the startup pentest planning guide</Link>
          <Link href="/use-cases/startup-before-launch" className="hover:underline">Startup pre-launch test plan</Link>
          <Link href="/use-cases/small-teams" className="hover:underline">Small teams workflow</Link>
          <Link href="/guides/attack-surface-inventory" className="hover:underline">Attack surface inventory</Link>
          <Link href="/guides/pentest-scope-authorization" className="hover:underline">Pentest scope &amp; authorization</Link>
          <Link href="/contact?topic=pentest" className="hover:underline">Discuss your scope</Link>
        </div>
      </Section>

      <Section labelledBy="comparison-link-title" className="border-t border-white/[0.05] bg-surface/30">
        <h2 id="comparison-link-title" className="text-2xl font-semibold tracking-tight">
          Choose Automated or Expert-Led Testing
        </h2>
        <div className="mt-4 max-w-3xl space-y-3 text-sm leading-relaxed text-muted">
          <p>
            Automated checks offer repeatable observations within a defined application surface. Expert-led testing can examine business logic and custom roles that automation cannot fully assess. Compare scope, evidence, report access and agreed timelines; no universal cost or speed advantage is claimed.
          </p>
          <div className="pt-2">
            <Link href="/us-vs-competitors" className="inline-flex items-center gap-1.5 font-medium text-accent hover:underline">
              Compare tools by scope and evidence <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </Section>

      <Section labelledBy="demo-title" className="border-t border-white/[0.05]">
        <SectionTitle
          id="demo-title"
          eyebrow="MyPentest Walkthrough"
          title="See DNS-verified automated penetration testing in action."
          lead="Watch how MyPentest verifies domain ownership, executes 56 non-destructive checks, and exports CVSS 3.1 PDF, JSON, and SARIF 2.1.0 evidence."
        />
        <div className="mt-8">
          <LocalProductVideo productId="mypentest" />
        </div>
      </Section>

      <Section labelledBy="pricing-title" className="border-t border-white/[0.05] bg-surface/35">
        <SectionTitle
          id="pricing-title"
          eyebrow="MyPentest Plans"
          title="Start free, then try MyPentest Monthly free for 7 days."
          lead="A free account includes 1 scan (up to 200 URLs). MyPentest Monthly starts with a 7-day free trial, then 10 scans a month with every finding shown."
        />
        <div className="mt-8">
          <ProductPricingStrip
            productId="mypentest"
            region="intl"
            allowRegionToggle={true}
            headingLevel="h3"
          />
        </div>
      </Section>

      <Section labelledBy="faq-title" className="border-t border-white/[0.05]">
        <h2 id="faq-title" className="text-2xl font-semibold tracking-tight">
          Frequently Asked Questions
        </h2>
        <div className="mt-6 space-y-6 max-w-3xl">
          {faqs.map((faq) => (
            <div key={faq.question} className="rounded-xl border border-white/[0.06] bg-surface p-5">
              <h3 className="font-semibold text-foreground">{faq.question}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{faq.answer}</p>
            </div>
          ))}
        </div>
      </Section>

      <RelatedResources
        eyebrow="Tools & next steps"
        title="Start with free checks before scoping a startup pentest"
        includeMyPentestCta={false}
        items={[
          {
            title: "MyPentest Automated Pentest",
            href: "/mypentest",
            badge: "Flagship",
            description: "Verify your startup domain and run 56 web and API security checks.",
          },
          {
            title: "Example MyPentest Report",
            href: "/mypentest/example-report",
            badge: "Sample report",
            description: "Review sample CVSS findings, evidence, and remediation steps.",
          },
          {
            title: "Free Website Security Check",
            href: "/free-website-security-check",
            badge: "Free tool",
            description: "Check HTTPS, security headers, cookies, and email DNS in one pass.",
          },
          {
            title: "SSL Certificate Checker",
            href: "/ssl-certificate-checker",
            badge: "Free tool",
            description: "Verify TLS certificate trust, expiry, HSTS, and CAA configuration.",
          },
          {
            title: "Penetration Testing Services",
            href: "/services",
            badge: "Manual VAPT",
            description: "Scope remote OWASP Top 10 manual testing from India (Gurugram HQ) and globally.",
          },
        ]}
      />

      <CtaBand title="Start with evidence from your own application." lead="Run a free automated assessment or discuss the deeper review your customer requires." secondary={{ label: "Discuss expert-led startup testing", href: "/contact?topic=enterprise" }} />
    </SiteShell>
  );
}
