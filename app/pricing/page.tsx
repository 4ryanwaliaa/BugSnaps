import type { Metadata } from "next";
import Link from "@/components/site/content-link";
import { Check, CreditCard, LockOpen, Mail, RotateCcw, ScanSearch, ShieldCheck, Timer } from "lucide-react";
import { CtaBand, JsonLd, PageHeader, Section, SectionTitle, SiteShell } from "@/components/site/page-parts";
import { PricingPlans } from "@/components/mypentest/plan-cards";
import { AllToolsBundleCard, FreeTrialFlow, PerToolPricingGrid } from "@/components/pricing";
import {
  ALL_TOOLS_BUNDLE,
  FALLBACK_PLANS,
  INTERNATIONAL_USD_CENTS,
  SERVICE_PRICING,
  TOOL_PRICING_PLANS,
  UNLOCK_PRICE_INR,
  formatPrice,
  getAllToolsBundle,
  getPlans,
} from "@/lib/plans";
import { CONTACT_EMAIL, ORG_ID, SITE_URL, faqJsonLd, pageMetadata } from "@/lib/site";
import { routes } from "@/lib/mypentest";
import { visitorRegion } from "@/lib/region";

const plusInr = FALLBACK_PLANS.find((p) => p.id === "plus")?.price ?? 49_900;
const operatorInr = FALLBACK_PLANS.find((p) => p.id === "operator")?.price ?? 149_900;
const unlockInr = formatPrice(UNLOCK_PRICE_INR, "INR");
const unlockUsd = `US$${(INTERNATIONAL_USD_CENTS.unlock / 100).toFixed(2)}`;
const plusUsd = `US$${(INTERNATIONAL_USD_CENTS.plus / 100).toFixed(2)}`;

export const metadata: Metadata = pageMetadata({
  title: "Security Tools & Pentest Pricing",
  description:
    "Compare MyPentest scan packs, per-tool pricing for PhishLens, EndpointRadar EDR, and MyRecon, 7-day free trials, and the all-tools bundle.",
  path: "/pricing",
});

function buildSteps(unlockPrice: string) {
  return [
    {
      icon: ScanSearch,
      title: "Start free or launch a 7-day trial",
      text: "Run a free MyPentest domain scan or activate a 7-day local trial preview for PhishLens, EndpointRadar EDR, MyRecon, or the All-Tools Bundle with no card required.",
    },
    {
      icon: Timer,
      title: "Inspect findings and report exports",
      text: "MyPentest shows medium and low findings in full and counts critical and high issues. Paid packs and trials include JSON, Markdown, HTML, SARIF, and PDF report downloads.",
    },
    {
      icon: LockOpen,
      title: "Upgrade per tool or bundle",
      text: `Unlock a single MyPentest report for ${unlockPrice}, pick a one-time scan pack, subscribe to an individual tool, or bundle all four tools to save.`,
    },
  ];
}

const PROMISES = [
  {
    icon: RotateCcw,
    title: "No surprise renewals on MyPentest",
    text: "MyPentest scan packs are one-time purchases with no expiry. Monthly plans and 7-day local trial previews clearly state their cadence.",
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
    text: "Razorpay in India (UPI, cards, netbanking), PayPal elsewhere. We never store your card details.",
  },
  {
    icon: Timer,
    title: "Private by design",
    text: "MyPentest scan results are deleted 24 hours after completion, and 7-day trial previews stay strictly local in your browser.",
  },
];

const FAQ = [
  {
    q: "What if the free MyPentest scan finds nothing serious?",
    a: "Then you do not pay anything. The unlock is only offered when the scan counted critical or high findings, so you never pay to open an empty report. Your medium and low findings are already shown in full.",
  },
  {
    q: "What is the difference between a report unlock, Plus, and Operator?",
    a: "An unlock reveals critical and high findings in the free report you already have. Plus adds 2 full scans with no expiry and unlocks your existing report, while Operator provides 10 full scans for teams retesting fixes across releases.",
  },
  {
    q: "How do the 7-day free trials work across the four tools?",
    a: "You can activate a 7-day free trial preview for MyPentest, PhishLens Team Pro, EndpointRadar EDR Pro, MyRecon Pro, or the All-Tools Bundle right on this page. Trial state is saved locally in your browser with no credit card required and no live Firebase or payment gateway writes.",
  },
  {
    q: "How much does the All-Tools Bundle save compared to individual plans?",
    a: "In India, individual paid plans total ₹2,996 and the All-Tools Bundle is ₹1,999 per month, saving ₹997 (33%). Internationally, individual paid plans total US$33.96 and the All-Tools Bundle is US$19.99 per month, saving US$13.97 (41%).",
  },
  {
    q: "Are MyPentest packs subscriptions or one-time payments?",
    a: "MyPentest Plus and Operator are one-time scan packs that never expire or auto-renew. Per-tool Pro plans for PhishLens, EndpointRadar EDR, MyRecon, and the All-Tools Bundle are priced as monthly subscriptions with 7-day local free trials.",
  },
  {
    q: "Will a MyPentest scan break my site?",
    a: "No. MyPentest only sends passive and safe-active probes. It never exploits, deletes, or modifies your data, runs no denial-of-service or password guessing, and only tests domains you have verified you own.",
  },
  {
    q: "What if my MyPentest payment goes through but something breaks?",
    a: "Do not pay again. Reload the billing page to confirm the payment, or email us your payment ID. If a report you paid to unlock has expired, the payment converts into a full scan automatically.",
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
  const unlockPrice = region === "in" ? unlockInr : unlockUsd;
  const plusPrice = region === "in" ? formatPrice(plusInr, "INR") : plusUsd;
  const bundle = getAllToolsBundle(region);
  const steps = buildSteps(unlockPrice);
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
          "Flagship automated web application penetration testing with one free scan, one-time INR and USD scan packs, and direct report downloads.",
        publisher: { "@id": ORG_ID },
        offers: [
          ...offerPair("MyPentest Free", 0, 0, "1 free scan per account, up to 200 URLs and 500 discovered pages."),
          ...offerPair(
            "MyPentest Report Unlock",
            UNLOCK_PRICE_INR,
            INTERNATIONAL_USD_CENTS.unlock,
            "Unlock critical and high findings in an existing free report.",
          ),
          ...offerPair("MyPentest Plus", plusInr, INTERNATIONAL_USD_CENTS.plus, "2 full scans with no expiry."),
          ...offerPair("MyPentest Operator", operatorInr, INTERNATIONAL_USD_CENTS.operator, "10 full scans with no expiry."),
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
        lead={`Start with our flagship MyPentest automated pentester (${unlockPrice} report unlock or ${plusPrice} Plus pack), explore per-tool pricing and 7-day free trials for PhishLens, EndpointRadar EDR, and MyRecon, or save ${bundle.savingsPercent}% with the All-Tools Bundle (${bundle.formattedPrice}/mo).`}
      />

      <Section labelledBy="plans-title">
        <SectionTitle
          id="plans-title"
          eyebrow="Flagship tool"
          title="MyPentest automated pentest plans."
          lead="Pay-once scan packs with no expiry. Run your free scan first, then unlock critical findings or upgrade when you need repeatable scans."
          className="mb-10"
        />
        <PricingPlans plans={plans} region={region} />
        <p className="mx-auto mt-6 max-w-6xl text-[13px] text-muted-2">
          The free plan includes one scan per account, up to 200 URLs and 500 discovered pages, with JSON, Markdown,
          HTML, SARIF, and PDF report downloads. Paid scan packs remove the URL and page caps, never expire, and run
          for up to one hour per scan. India checkout is in ₹, international checkout in US$.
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

      <Section labelledBy="how-title" className="border-t border-white/[0.05]">
        <SectionTitle
          id="how-title"
          eyebrow="How billing & trials work"
          title="Start free, preview for 7 days, and pay only for what you use."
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
