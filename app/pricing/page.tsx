import type { Metadata } from "next";
import Link from "@/components/site/content-link";
import { Check, CreditCard, LockOpen, Mail, RotateCcw, ScanSearch, ShieldCheck, Timer } from "lucide-react";
import { CtaBand, JsonLd, PageHeader, Section, SectionTitle, SiteShell } from "@/components/site/page-parts";
import { PricingPlans } from "@/components/mypentest/plan-cards";
import { AllToolsBundleCard, FreeTrialFlow, PerToolPricingGrid } from "@/components/pricing";
import {
  ALL_TOOLS_BUNDLE,
  EMAIL_EXPOSURE_PERIOD_DAYS,
  EMAIL_EXPOSURE_PRICE_INR,
  SERVICE_PRICING,
  SUBSCRIPTION,
  TOOL_PRICING_PLANS,
  formatPrice,
  getAllToolsBundle,
  getPlans,
} from "@/lib/plans";
import { CONTACT_EMAIL, ORG_ID, SITE_URL, faqJsonLd, pageMetadata } from "@/lib/site";
import { routes } from "@/lib/mypentest";
import { visitorRegion } from "@/lib/region";

const monthlyInr = `₹${(SUBSCRIPTION.inr / 100).toLocaleString("en-IN")}`;
const monthlyUsd = `US$${(SUBSCRIPTION.usdCents / 100).toFixed(2)}`;

export const metadata: Metadata = pageMetadata({
  title: "Security Tools & MyPentest Pricing",
  description: `Try MyPentest free for 7 days (${monthlyInr} / ${monthlyUsd}/mo after), compare PhishLens, EndpointRadar EDR, and MyRecon pricing, or save with the All-Tools Bundle.`,
  path: "/pricing",
});

function buildSteps(monthly: string) {
  return [
    {
      icon: ScanSearch,
      title: "Start a 7-day free trial",
      text: "Start MyPentest with a 7-day trial (Razorpay in India or PayPal anywhere) or activate a 7-day local trial preview for PhishLens, EndpointRadar EDR, MyRecon, or the All-Tools Bundle.",
    },
    {
      icon: Timer,
      title: "See everything it found",
      text: "MyPentest gives 2 scans during the trial with every finding shown in full, plus JSON, Markdown, HTML, SARIF, and PDF report downloads.",
    },
    {
      icon: LockOpen,
      title: "Keep testing per tool or bundle",
      text: `On day 7, MyPentest Monthly (${monthly}/mo) renews for 10 scans a month until cancelled, or choose an individual tool plan or the All-Tools Bundle.`,
    },
  ];
}

const PROMISES = [
  {
    icon: RotateCcw,
    title: "Cancel anytime",
    text: "One click on the Plans page stops future charges. Cancel in the trial and you're never charged; cancel later and you keep the month you paid for.",
  },
  {
    icon: ShieldCheck,
    title: "Refund if a scan fails",
    text: "If a paid MyPentest scan cannot complete because of an engine issue, you receive the scan back or a refund.",
    href: "/refund-policy",
  },
  {
    icon: CreditCard,
    title: "Checkout you know",
    text: "Razorpay in India (UPI Autopay, cards), PayPal elsewhere. We never see your card details.",
  },
  {
    icon: Timer,
    title: "Private by design",
    text: "MyPentest scan results are deleted 24 hours after completion, and 7-day trial previews stay strictly local in your browser.",
  },
];

const FAQ = [
  {
    q: "How does the 7-day free trial work?",
    a: `Start the MyPentest trial on the Plans page (Razorpay in ₹ in India, or PayPal in US$ anywhere) with nothing charged for 7 days and 2 full scans. On day 7, ${monthlyInr} (or ${monthlyUsd}) is charged monthly until you cancel. You can also preview 7-day local trials for PhishLens Team Pro, EndpointRadar EDR Pro, MyRecon Pro, and the All-Tools Bundle right on this page.`,
  },
  {
    q: "Will I be charged automatically after the MyPentest trial?",
    a: "Yes. That is how the MyPentest subscription trial works: the first charge happens on day 7 without asking again, and then every month. The Plans page shows the exact date. Cancel before then and nothing is charged.",
  },
  {
    q: "How do I cancel?",
    a: "Open Plans in MyPentest and press Cancel. Future charges stop at once at Razorpay or PayPal. Cancel during the trial and you're never charged; cancel after a payment and you keep your scans until the end of that month.",
  },
  {
    q: "What do I get each month on MyPentest?",
    a: "10 scans a month with every finding shown, no cap on URLs or discovered pages (each scan runs up to one hour), and PDF, HTML, Markdown, JSON and SARIF downloads. Unused scans don't carry over to the next month.",
  },
  {
    q: "Is there still a free option?",
    a: "Yes. A free account can run 1 MyPentest scan with no card, and PhishLens, EndpointRadar EDR, and MyRecon all keep free or open-source entry tiers.",
  },
  {
    q: "How much does the All-Tools Bundle save compared to individual plans?",
    a: "In India, individual paid plans total ₹2,996 and the All-Tools Bundle is ₹1,999 per month, saving ₹997 (33%). Internationally, individual paid plans total US$33.96 and the All-Tools Bundle is US$19.99 per month, saving US$13.97 (41%).",
  },
  {
    q: "What if my payment goes through but something breaks?",
    a: "Don't pay again. Reload the Plans page and it re-checks the subscription with Razorpay or PayPal, or email us the payment ID.",
  },
];

function offerPair(name: string, inrPaise: number, usdCents: number, description: string) {
  return [
    {
      "@type": "Offer",
      name: `${name} (INR)`,
      price: (inrPaise / 100).toFixed(inrPaise % 100 ? 2 : 0),
      priceCurrency: "INR",
      description,
    },
    {
      "@type": "Offer",
      name: `${name} (USD)`,
      price: (usdCents / 100).toFixed(2),
      priceCurrency: "USD",
      description,
    },
  ];
}

export default async function PricingPage({ searchParams }: { searchParams: Promise<{ region?: string | string[] }> }) {
  const [plans, region] = await Promise.all([getPlans(), searchParams.then((p) => visitorRegion(p.region))]);
  const monthly = region === "in" ? monthlyInr : monthlyUsd;
  const bundle = getAllToolsBundle(region);
  const steps = buildSteps(monthly);
  const faqItems = FAQ.map(({ q, a }) => ({ question: q, answer: a }));

  const softwareGraphJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: "MyPentest",
        applicationCategory: "SecurityApplication",
        operatingSystem: "Web",
        url: `${SITE_URL}/mypentest`,
        description:
          "Automated web application penetration testing: 1 free scan, or a 7-day free trial followed by a monthly subscription in INR or USD.",
        publisher: { "@id": ORG_ID },
        offers: [
          ...offerPair("MyPentest Free", 0, 0, "1 scan per account with medium and low findings in full. No card."),
          ...offerPair(
            "MyPentest Monthly",
            SUBSCRIPTION.inr,
            SUBSCRIPTION.usdCents,
            "Per month after a 7-day free trial: 10 scans a month with every finding shown. Renews monthly until cancelled.",
          ),
        ],
      },
      {
        "@type": "SoftwareApplication",
        name: TOOL_PRICING_PLANS.phishlens.productName,
        applicationCategory: "SecurityApplication",
        operatingSystem: "Web",
        url: `${SITE_URL}/phishing-detector`,
        description: TOOL_PRICING_PLANS.phishlens.tagline,
        publisher: { "@id": ORG_ID },
        offers: [
          ...offerPair("PhishLens Community", 0, 0, "Free in-browser phishing link checker up to 100 URLs per batch."),
          ...offerPair(
            "PhishLens Team Pro",
            TOOL_PRICING_PLANS.phishlens.inrPaise,
            TOOL_PRICING_PLANS.phishlens.usdCents,
            "Monthly shared phishing triage inbox with a 7-day free trial.",
          ),
        ],
      },
      {
        "@type": "SoftwareApplication",
        name: TOOL_PRICING_PLANS.endpointradar.productName,
        applicationCategory: "SecurityApplication",
        operatingSystem: "Windows, Web",
        url: `${SITE_URL}/endpointradar`,
        description: TOOL_PRICING_PLANS.endpointradar.tagline,
        publisher: { "@id": ORG_ID },
        offers: [
          ...offerPair(
            "EndpointRadar Open-Source & Workspace",
            0,
            0,
            "Open-source Windows CLI scanner and tab-local browser workspace for up to 100 scan records.",
          ),
          ...offerPair(
            "EndpointRadar EDR Pro",
            TOOL_PRICING_PLANS.endpointradar.inrPaise,
            TOOL_PRICING_PLANS.endpointradar.usdCents,
            "Monthly multi-endpoint Windows EDR posture and telemetry diffing up to 25 hosts with a 7-day free trial.",
          ),
        ],
      },
      {
        "@type": "SoftwareApplication",
        name: TOOL_PRICING_PLANS.myrecon.productName,
        applicationCategory: "SecurityApplication",
        operatingSystem: "Web, Android",
        url: `${SITE_URL}/myrecon`,
        description: TOOL_PRICING_PLANS.myrecon.tagline,
        publisher: { "@id": ORG_ID },
        offers: [
          ...offerPair("MyRecon Free Web & Android", 0, 0, "Free public OSINT lookups with standard limits."),
          ...offerPair(
            "MyRecon Pro",
            TOOL_PRICING_PLANS.myrecon.inrPaise,
            TOOL_PRICING_PLANS.myrecon.usdCents,
            "Monthly ad-free OSINT workspace with expanded daily lookups and a 7-day free trial.",
          ),
        ],
      },
      {
        "@type": "SoftwareApplication",
        name: ALL_TOOLS_BUNDLE.name,
        applicationCategory: "SecurityApplication",
        operatingSystem: "Web, Windows, Android",
        url: `${SITE_URL}/pricing`,
        description: ALL_TOOLS_BUNDLE.tagline,
        publisher: { "@id": ORG_ID },
        offers: offerPair(
          ALL_TOOLS_BUNDLE.name,
          ALL_TOOLS_BUNDLE.inrPaise,
          ALL_TOOLS_BUNDLE.usdCents,
          "Monthly bundle covering MyPentest, PhishLens, EndpointRadar EDR, and MyRecon with a 7-day free trial.",
        ),
      },
    ],
  };

  return (
    <SiteShell>
      <JsonLd data={softwareGraphJsonLd} />
      <JsonLd data={faqJsonLd(faqItems)} />
      <PageHeader
        crumbs={[{ name: "Pricing", path: "/pricing" }]}
        eyebrow="Pricing"
        title="Security tools & MyPentest pricing."
        lead={`Start with our flagship MyPentest 7-day free trial (${monthly}/mo for 10 scans after), explore per-tool pricing and 7-day trials for PhishLens, EndpointRadar EDR, and MyRecon, or save ${bundle.savingsPercent}% with the All-Tools Bundle (${bundle.formattedPrice}/mo).`}
      />

      <Section labelledBy="plans-title">
        <SectionTitle
          id="plans-title"
          eyebrow="Flagship tool"
          title="MyPentest automated pentest plans."
          lead="Try MyPentest free for 7 days with 2 full scans, then monthly for 10 scans, or run 1 free scan with no card."
          className="mb-10"
        />
        <PricingPlans plans={plans} region={region} />
        <p className="mx-auto mt-6 max-w-6xl text-[13px] text-muted-2">
          The free plan includes one scan per account, up to 200 URLs and 500 discovered pages. Trial scans keep those
          limits; paid monthly scans have no plan cap on URLs or pages, and each scan runs for at most one hour. India
          checkout is in ₹ through Razorpay, or in US$ through PayPal; international checkout is in US$ through PayPal.
        </p>
      </Section>

      <Section labelledBy="bundle-title" className="border-t border-white/[0.05] bg-surface/40">
        <SectionTitle
          id="bundle-title"
          eyebrow="All-in-one savings"
          title="BugSnaps All-Tools Security Bundle."
          lead={`Combine MyPentest, PhishLens, EndpointRadar (EDR), and MyRecon in one ${bundle.formattedPrice}/month plan and save ${bundle.formattedSavings} (${bundle.savingsPercent}%) every month, starting with a 7-day free trial.`}
          className="mb-10"
        />
        <AllToolsBundleCard region={region} headingLevel="h3" />
      </Section>

      <Section labelledBy="per-tool-title" className="border-t border-white/[0.05]">
        <SectionTitle
          id="per-tool-title"
          eyebrow="Per-tool pricing"
          title="Distinct plans & 7-day free trials for all four tools."
          lead="Every BugSnaps tool keeps a free or open-source entry tier alongside a clearly scoped paid tier and a 7-day free trial."
          className="mb-10"
        />
        <PerToolPricingGrid region={region} highlightTool="mypentest" />
      </Section>

      <Section labelledBy="trial-flow-title" className="border-t border-white/[0.05] bg-surface/40">
        <SectionTitle
          id="trial-flow-title"
          eyebrow="Interactive trial setup"
          title="Start a 7-day free trial locally."
          lead="Pick any individual security tool or the All-Tools Bundle below to activate a 7-day local trial preview right in your browser."
          className="mb-10"
        />
        <FreeTrialFlow region={region} headingLevel="h3" />
      </Section>

      <Section labelledBy="email-plan-title" className="border-t border-white/[0.05]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 rounded-2xl border border-white/[0.08] bg-surface/40 p-6 sm:p-8">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Separate plan</p>
            <h2 id="email-plan-title" className="mt-3 text-2xl font-semibold tracking-tight">Email Breach Check full report: {formatPrice(EMAIL_EXPOSURE_PRICE_INR, "INR")} for {EMAIL_EXPOSURE_PERIOD_DAYS} days</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              The breach check is free for any email. The full report for your own verified email explains every breach,
              gives you a fix list in order and shows what your public profile reveals. It&apos;s separate from MyPentest
              plans, paid in ₹, and doesn&apos;t renew on its own.
            </p>
          </div>
          <Link href="/email-breach-check" className="site-button site-button-secondary min-h-12 px-5 text-sm">Check your email</Link>
        </div>
      </Section>

      <Section labelledBy="how-title" className="border-t border-white/[0.05]">
        <SectionTitle
          id="how-title"
          eyebrow="How billing & trials work"
          title="Try it for a week before the first charge."
        />
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="min-w-0 rounded-2xl border border-white/[0.08] bg-surface p-6">
              <span className="font-mono text-[12px] text-muted-2">0{i + 1}</span>
              <Icon className="mt-3 h-5 w-5 text-accent" aria-hidden="true" />
              <h3 className="mt-3 font-semibold tracking-tight">{title}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section labelledBy="promises-title" className="border-t border-white/[0.05] bg-surface/40">
        <SectionTitle id="promises-title" eyebrow="Before you pay" title="What we promise." />
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PROMISES.map(({ icon: Icon, title, text, href }) => (
            <li key={title} className="min-w-0 rounded-2xl border border-white/[0.08] bg-background/60 p-6">
              <Icon className="h-5 w-5 text-success" aria-hidden="true" />
              <h3 className="mt-3 font-semibold tracking-tight">{title}</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-muted">{text}</p>
              {href && (
                <Link href={href} className="mt-3 inline-block text-[13px] text-accent hover:underline">
                  Read the refund policy
                </Link>
              )}
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-white/[0.08] bg-background/60 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h3 className="font-semibold tracking-tight">Who&apos;s behind BugSnaps</h3>
            <p className="mt-1.5 max-w-2xl text-[14.5px] leading-relaxed text-muted">
              BugSnaps is founded by Aryan Walia, a CEH-certified penetration tester. Questions about MyPentest,
              per-tool licensing, or the All-Tools Bundle? Email directly and you&apos;ll hear back from the builder.
            </p>
          </div>
          <div className="flex min-w-0 flex-wrap gap-3">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="inline-flex h-10 max-w-full items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-5 text-sm font-medium transition-colors hover:border-white/20"
            >
              <Mail className="h-4 w-4 flex-none" aria-hidden="true" />
              <span className="truncate">{CONTACT_EMAIL}</span>
            </a>
            <Link href="/about" className="inline-flex h-10 items-center px-2 text-sm text-accent hover:underline">
              About BugSnaps
            </Link>
          </div>
        </div>
      </Section>

      <Section labelledBy="faq-title" className="border-t border-white/[0.05]">
        <SectionTitle id="faq-title" eyebrow="FAQ" title="Questions people ask before paying." />
        <div className="mt-8 divide-y divide-white/[0.06] rounded-2xl border border-white/[0.08] bg-surface">
          {FAQ.map(({ q, a }) => (
            <details key={q} className="group px-6 py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                <h3>{q}</h3>
                <span aria-hidden="true" className="text-muted transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 text-[14.5px] leading-relaxed text-muted">{a}</p>
            </details>
          ))}
        </div>
        <p className="mt-8 text-center">
          <a
            href={routes.newAssessment}
            className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-white transition-colors hover:bg-accent"
          >
            Start your free scan
          </a>{" "}
          <a
            href={routes.billing}
            className="ml-2 inline-flex h-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] px-6 text-sm font-medium transition-colors hover:border-white/20"
          >
            Start 7-day free trial
          </a>
        </p>
      </Section>

      <Section labelledBy="services-title" className="border-t border-white/[0.05] bg-surface/40">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <SectionTitle
            id="services-title"
            eyebrow="Expert-led testing"
            title={`Manual engagements: ${SERVICE_PRICING.headline.toLowerCase()}.`}
            lead={SERVICE_PRICING.detail}
          />
          <div>
            <ul className="space-y-3">
              {SERVICE_PRICING.included.map((item) => (
                <li key={item} className="flex gap-3 text-[15px] text-muted">
                  <Check className="mt-1 h-4 w-4 flex-none text-success" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <Link
              href="/contact?topic=pentest"
              className="mt-7 inline-flex h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-white transition-colors hover:bg-accent"
            >
              Book a consultation
            </Link>
          </div>
        </div>
      </Section>

      <CtaBand />
    </SiteShell>
  );
}
