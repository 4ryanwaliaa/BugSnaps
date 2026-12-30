import { PlanGuide } from "@/components/pricing/plan-guide";
import { FREE_CHECKS_PER_MONTH } from "@/lib/endpointradar/pc-check-limits";
import type { Metadata } from "next";
import Link from "@/components/site/content-link";
import { Check, CreditCard, LockOpen, Mail, RotateCcw, ScanSearch, ShieldCheck, Timer } from "lucide-react";
import { CtaBand, JsonLd, PageHeader, Section, SectionTitle, SiteShell } from "@/components/site/page-parts";
import { PricingPlans } from "@/components/mypentest/plan-cards";
import { PerToolPricingGrid } from "@/components/pricing";
import { SuitePlans } from "@/components/pricing/suite-plans";
import { TrialSteps } from "@/components/pricing/trial-steps";
import {
  EMAIL_EXPOSURE_PERIOD_DAYS,
  EMAIL_EXPOSURE_PRICE_INR,
  SERVICE_PRICING,
  SUBSCRIPTION,
  SUITE_PLANS,
  INTERNATIONAL_USD_CENTS,
  TOOL_PRICING_PLANS,
  UNLOCK_PRICE_INR,
  TOOL_TRIAL_NOTE,
  formatPrice,
  formatToolPrice,
  getPlans,
} from "@/lib/plans";
import { CONTACT_EMAIL, ORG_ID, SITE_URL, faqJsonLd, pageMetadata, productJsonLd } from "@/lib/site";
import { routes } from "@/lib/mypentest";
import { visitorRegion } from "@/lib/region";

const monthlyInr = `₹${(SUBSCRIPTION.inr / 100).toLocaleString("en-IN")}`;
const monthlyUsd = `US$${(SUBSCRIPTION.usdCents / 100).toFixed(2)}`;
const PL = TOOL_PRICING_PLANS.phishlens;
const ER = TOOL_PRICING_PLANS.endpointradar;
const PL_TIER = PL.tiers.find((tier) => tier.id === "phishlens-team")!;
const ER_TIER = ER.tiers.find((tier) => tier.id === "endpointradar-managed")!;
// USD leads in crawlable copy (metadata, FAQ, schema); visitors still see their
// own currency in the region-aware UI below (lib/region.ts).
const both = (inr: number, usd: number) => `${formatToolPrice(usd, "intl")} / ${formatToolPrice(inr, "in")}`;
const phishlensPrice = both(PL.inrPaise, PL.usdCents);
const endpointMonthly = both(ER.inrPaise, ER.usdCents);
const endpointPasses = (ER.passes ?? []).map((pass) => `${pass.days} days for ${both(pass.inrPaise, pass.usdCents)}`).join(", or ");
const PACK = TOOL_PRICING_PLANS.mypentest.payOnce!;
const packPriceBoth = both(PACK.inrPaise, PACK.usdCents);
const unlockPriceBoth = both(UNLOCK_PRICE_INR, INTERNATIONAL_USD_CENTS.unlock);
const mypentestYearly = both(SUBSCRIPTION.yearlyInr, SUBSCRIPTION.yearlyUsdCents);
const phishlensYearly = both(PL_TIER.yearlyInrPaise ?? 0, PL_TIER.yearlyUsdCents ?? 0);
const proPrice = both(SUITE_PLANS.pro.inrPaise, SUITE_PLANS.pro.usdCents);
const agencyPrice = both(SUITE_PLANS.agency.inrPaise, SUITE_PLANS.agency.usdCents);
const endpointYearly = both(ER_TIER.yearlyInrPaise ?? 0, ER_TIER.yearlyUsdCents ?? 0);

export const metadata: Metadata = pageMetadata({
  title: "Security Tools & MyPentest Pricing",
  description: `MyPentest: first scan free, 2 full scans for ${formatToolPrice(PACK.usdCents, "intl")} once, or ${monthlyUsd}/mo. PhishLens Team ${formatToolPrice(PL.usdCents, "intl")}/mo, EndpointRadar ${formatToolPrice(ER.usdCents, "intl")}/mo.`,
  path: "/pricing",
});

function buildSteps(monthly: string, pack: string, unlock: string) {
  return [
    {
      icon: ScanSearch,
      title: "Scan your site free",
      text: "Your first MyPentest scan costs nothing and needs no card. You see medium and low findings in full, and how many critical and high ones there are.",
    },
    {
      icon: LockOpen,
      title: "Pay once to see everything",
      text: `Unlock that report for ${unlock}, or get 2 full scans for ${pack}: one to find the problems, one to check your fixes. Nothing renews.`,
    },
    {
      icon: Timer,
      title: "Scan often? Go monthly",
      text: `MyPentest Monthly is ${monthly} for 10 scans a month. It starts with 3 free days, then renews automatically until you cancel. Cancel before day 3 and you're never charged.`,
    },
  ];
}

const PROMISES = [
  {
    icon: RotateCcw,
    title: "Cancel anytime",
    text: "For monthly and yearly plans, one click stops future charges. Cancel in the trial and you're never charged; cancel later and you keep the period you paid for.",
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
    text: "Razorpay in India (UPI Autopay, cards), PayPal or a card through PayPal elsewhere. We never see your card details.",
  },
  {
    icon: Timer,
    title: "Private by design",
    text: "MyPentest scan results are deleted 24 hours after completion. The free PhishLens link checker and the EndpointRadar PC check read your links and results in your browser.",
  },
];

const FAQ = [
  {
    q: "How do the 3-day free trials work?",
    a: `MyPentest, PhishLens Team and EndpointRadar Managed each start with 3 free days, monthly or yearly. You approve the subscription with Razorpay (₹, UPI Autopay or card, India) or PayPal (US$) when you start. On day 3 the price is charged automatically, then every period until you cancel. Each tool has its own trial, once per account. BugSnaps Pro and Agency have no trial: they are charged when you start.`,
  },
  {
    q: "What do the plans cost?",
    a: `MyPentest: 2 full scans for ${packPriceBoth}, paid once, or ${monthlyUsd} / ${monthlyInr} a month for 10 scans, or ${mypentestYearly} a year. Unlocking one free report costs ${unlockPriceBoth}. PhishLens Team: ${phishlensPrice} a month, or ${phishlensYearly} a year. EndpointRadar Managed: ${endpointMonthly} a month, or ${endpointYearly} a year. EndpointRadar also has one-time passes: ${endpointPasses}. Each one can be bought on its own. BugSnaps Pro has all of them for ${proPrice} a month, and BugSnaps Agency costs ${agencyPrice} a month.`,
  },
  {
    q: "Will I be charged automatically after the trial?",
    a: "Yes. The first charge happens on day 3 without asking again, and then every month (or year). The plan panel shows the exact date. Cancel before then and nothing is charged.",
  },
  {
    q: "Can I pay once, without a subscription?",
    a: `Yes. On MyPentest, 2 full scans cost ${packPriceBoth}, and unlocking the critical and high findings in one free report costs ${unlockPriceBoth}. EndpointRadar Managed has passes: ${endpointPasses}. All of these are charged once and never renew. PhishLens Team, BugSnaps Pro and BugSnaps Agency are subscriptions, and you can cancel them anytime.`,
  },
  {
    q: "Do I need a PayPal account to pay by card?",
    a: "Not always. In India, Razorpay takes UPI and cards. Elsewhere, PayPal can show a debit or credit card button at checkout, with no PayPal account. PayPal decides when it offers them, by country and by card. If you don't see one, use your PayPal account.",
  },
  {
    q: "What if a payment fails?",
    a: "PayPal or Razorpay tries it again automatically over the following days. The plan stays closed until a payment goes through, and a missed period is never added to a later bill. Cancel on the plan panel and the retries stop.",
  },
  {
    q: "How do I cancel?",
    a: "Open the plan panel for that tool (MyPentest Plans, the PhishLens team page, the EndpointRadar managed page, or the page of your Pro or Agency plan) and press Cancel. Future charges stop at once at Razorpay or PayPal. Cancel in the trial and you're never charged; cancel after a payment and you keep access until the end of that period.",
  },
  {
    q: "What do I get on MyPentest?",
    a: "The one-time pack is 2 full scans that wait on your account until you use them. MyPentest Monthly is 10 scans a month. Both show every finding, no cap on URLs or discovered pages (each scan runs up to one hour), and PDF, HTML, Markdown, JSON and SARIF downloads. Unused monthly scans don't carry over to the next month.",
  },
  {
    q: "Can I move from one tool to Pro or Agency?",
    a: "Yes. Cancel the tools you already pay for, then start the new plan. The checkout asks you to do this first, so two plans never renew side by side. What you already paid for stays open until its period ends and isn't refunded, so you can wait for that day before you start the new plan. If a tool is already paid for a long time ahead, contact us and we'll help you move.",
  },
  {
    q: "How do yearly plans work?",
    a: "You pay once for the year and it renews every year until you cancel. MyPentest scans still refill every month: 10 a month, not all at once. Agency's yearly price is in US$ through PayPal only, because Indian banks don't renew a payment that large by themselves.",
  },
  {
    q: "What stays free?",
    a: `A free account can run 1 MyPentest scan with no card. The PhishLens link checker and the open-source EndpointRadar scanner are free. The EndpointRadar PC check is free ${FREE_CHECKS_PER_MONTH} times a month. The paid plans add the PhishLens shared team inbox, unlimited PC checks and the EndpointRadar managed device workspace.`,
  },
  {
    q: "Is MyOSINT part of these plans?",
    a: "No. MyOSINT is a separate product with its own plans on myosintapp.com. It isn't included in any BugSnaps plan.",
  },
  {
    q: "What if my payment goes through but something breaks?",
    a: "Don't pay again. Reload the plan panel and it re-checks the subscription with Razorpay or PayPal, or email us the payment ID.",
  },
];

function offerPair(name: string, inrPaise: number, usdCents: number, description: string) {
  // USD first: it is the primary offer for US and international searchers.
  return [
    {
      "@type": "Offer",
      name: `${name} (USD)`,
      price: (usdCents / 100).toFixed(2),
      priceCurrency: "USD",
      description,
    },
    {
      "@type": "Offer",
      name: `${name} (INR)`,
      price: (inrPaise / 100).toFixed(inrPaise % 100 ? 2 : 0),
      priceCurrency: "INR",
      eligibleRegion: { "@type": "Country", name: "India", identifier: "IN" },
      description,
    },
  ];
}

export default async function PricingPage({ searchParams }: { searchParams: Promise<{ region?: string | string[] }> }) {
  const [plans, region] = await Promise.all([getPlans(), searchParams.then((p) => visitorRegion(p.region))]);
  const monthly = region === "in" ? monthlyInr : monthlyUsd;
  const pack = formatToolPrice(region === "in" ? PACK.inrPaise : PACK.usdCents, region);
  const unlock = formatToolPrice(region === "in" ? UNLOCK_PRICE_INR : INTERNATIONAL_USD_CENTS.unlock, region);
  const steps = buildSteps(monthly, pack, unlock);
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
          "Automated web application penetration testing: 1 free scan, 2 full scans paid once, or a monthly subscription after a 3-day free trial, in USD or INR.",
        publisher: { "@id": ORG_ID },
        offers: [
          ...offerPair("MyPentest Free", 0, 0, "1 scan per account with medium and low findings in full. No card."),
          ...offerPair("MyPentest Plus", PACK.inrPaise, PACK.usdCents, "Paid once: 2 full scans with every finding shown. They don't expire and nothing renews."),
          ...offerPair(
            "MyPentest Monthly",
            SUBSCRIPTION.inr,
            SUBSCRIPTION.usdCents,
            "Per month after a 3-day free trial: 10 scans a month with every finding shown. Renews monthly until cancelled.",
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
          ...offerPair("PhishLens link checker", 0, 0, "Free in-browser phishing link checker, up to 100 links per batch."),
          ...offerPair(
            "PhishLens Team",
            PL.inrPaise,
            PL.usdCents,
            "Per month after a 3-day free trial: shared team inbox for reported messages.",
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
            "EndpointRadar free PC check & open source",
            0,
            0,
            "A few browser PC checks a month, the open-source Windows scanner and its local workspace.",
          ),
          ...offerPair(
            "EndpointRadar Managed (monthly)",
            ER.inrPaise,
            ER.usdCents,
            "Per month after a 3-day free trial: unlimited PC checks and the managed workspace (beta).",
          ),
          ...offerPair(
            "EndpointRadar Managed (yearly)",
            ER_TIER.yearlyInrPaise ?? 0,
            ER_TIER.yearlyUsdCents ?? 0,
            "Per year after a 3-day free trial: unlimited PC checks and the managed workspace (beta).",
          ),
          ...(ER.passes ?? []).flatMap((pass) =>
            offerPair(`EndpointRadar Managed, ${pass.days}-day pass`, pass.inrPaise, pass.usdCents, `One payment for ${pass.days} days. It does not renew.`),
          ),
        ],
      },
    ],
  };

  const productSchemas = [
    productJsonLd({
      name: "MyPentest",
      description:
        "Automated web and API penetration testing: 1 free scan, 2 full scans paid once, or a monthly subscription after a 3-day free trial, in USD or INR.",
      path: "/mypentest",
      category: "Web & API Security Software",
      sku: "bugsnaps-mypentest",
      offers: [
        { name: "MyPentest Free (USD)", price: "0.00", priceCurrency: "USD", description: "1 scan per account with medium and low findings in full. No card.", url: "/mypentest/app/new" },
        { name: "MyPentest Free (INR)", price: "0", priceCurrency: "INR", description: "1 scan per account with medium and low findings in full. No card.", url: "/mypentest/app/new" },
        { name: "MyPentest Plus (USD)", price: (PACK.usdCents / 100).toFixed(2), priceCurrency: "USD", description: "Paid once: 2 full scans with every finding shown. They don't expire and nothing renews.", url: "/mypentest/app/billing" },
        { name: "MyPentest Plus (INR)", price: (PACK.inrPaise / 100).toFixed(0), priceCurrency: "INR", description: "Paid once: 2 full scans with every finding shown. They don't expire and nothing renews.", url: "/mypentest/app/billing" },
        { name: "MyPentest Monthly (USD)", price: (SUBSCRIPTION.usdCents / 100).toFixed(2), priceCurrency: "USD", description: "Per month after a 3-day free trial: 10 scans a month with every finding shown. Renews monthly until cancelled.", url: "/mypentest/app/billing" },
        { name: "MyPentest Monthly (INR)", price: (SUBSCRIPTION.inr / 100).toFixed(0), priceCurrency: "INR", description: "Per month after a 3-day free trial: 10 scans a month with every finding shown. Renews monthly until cancelled.", url: "/mypentest/app/billing" },
      ],
    }),
    productJsonLd({
      name: TOOL_PRICING_PLANS.phishlens.productName,
      description: TOOL_PRICING_PLANS.phishlens.tagline,
      path: "/phishing-detector",
      category: "Phishing Link Analysis Software",
      sku: "bugsnaps-phishlens",
      offers: [
        { name: "PhishLens link checker (USD)", price: "0.00", priceCurrency: "USD", description: "Free in-browser phishing link checker, up to 100 links per batch.", url: "/phishing-detector" },
        { name: "PhishLens link checker (INR)", price: "0", priceCurrency: "INR", description: "Free in-browser phishing link checker, up to 100 links per batch.", url: "/phishing-detector" },
        { name: "PhishLens Team (USD)", price: (PL.usdCents / 100).toFixed(2), priceCurrency: "USD", description: "Per month after a 3-day free trial: shared team inbox for reported messages.", url: "/phishing-detector/team" },
        { name: "PhishLens Team (INR)", price: (PL.inrPaise / 100).toFixed(0), priceCurrency: "INR", description: "Per month after a 3-day free trial: shared team inbox for reported messages.", url: "/phishing-detector/team" },
      ],
    }),
    productJsonLd({
      name: TOOL_PRICING_PLANS.endpointradar.productName,
      description: TOOL_PRICING_PLANS.endpointradar.tagline,
      path: "/endpointradar",
      category: "Security Software",
      sku: "bugsnaps-endpointradar",
      offers: [
        { name: "EndpointRadar Community (USD)", price: "0.00", priceCurrency: "USD", description: "A few browser PC checks a month, the open-source Windows scanner and its local workspace.", url: "/endpointradar/app" },
        { name: "EndpointRadar Community (INR)", price: "0", priceCurrency: "INR", description: "A few browser PC checks a month, the open-source Windows scanner and its local workspace.", url: "/endpointradar/app" },
        { name: "EndpointRadar Managed Monthly (USD)", price: (ER.usdCents / 100).toFixed(2), priceCurrency: "USD", description: "Per month after a 3-day free trial: unlimited PC checks and the managed workspace (beta).", url: "/endpointradar/managed" },
        { name: "EndpointRadar Managed Monthly (INR)", price: (ER.inrPaise / 100).toFixed(0), priceCurrency: "INR", description: "Per month after a 3-day free trial: unlimited PC checks and the managed workspace (beta).", url: "/endpointradar/managed" },
        { name: "EndpointRadar Managed Yearly (USD)", price: ((ER_TIER.yearlyUsdCents ?? 0) / 100).toFixed(2), priceCurrency: "USD", description: "Per year after a 3-day free trial: unlimited PC checks and the managed workspace (beta).", url: "/endpointradar/managed" },
        { name: "EndpointRadar Managed Yearly (INR)", price: ((ER_TIER.yearlyInrPaise ?? 0) / 100).toFixed(0), priceCurrency: "INR", description: "Per year after a 3-day free trial: unlimited PC checks and the managed workspace (beta).", url: "/endpointradar/managed" },
      ],
    }),
  ];

  return (
    <SiteShell>
      <JsonLd data={softwareGraphJsonLd} />
      {productSchemas.map((schema) => (
        <JsonLd key={schema.sku} data={schema} />
      ))}
      <JsonLd data={faqJsonLd(faqItems)} />
      <PageHeader
        crumbs={[{ name: "Pricing", path: "/pricing" }]}
        title="BugSnaps plans and pricing"
        aside={<PlanGuide pack={pack} monthly={monthly} />}
        lead={`Your first MyPentest scan is free, with no card. After that, pay ${pack} once for 2 full scans, or ${monthly} a month if you scan often.`}
      >
        <div className="flex flex-wrap items-center gap-3 text-sm font-medium">
          <a href={routes.newAssessment} className="site-button site-button-primary min-h-11 px-5">Start free scan</a>
          <a href="#plans-title" className="site-button site-button-secondary min-h-11 px-5">Compare plans</a>
        </div>
        <p className="mt-4 text-sm text-muted">
          Showing prices in {region === "in" ? "₹ (India)" : "US$"}.{" "}
          <a href={`/pricing?region=${region === "in" ? "intl" : "in"}#per-tool-title`} rel="nofollow" className="text-accent hover:underline">
            {region === "in" ? "Show US$ instead" : "In India? Show ₹"}
          </a>
          {" · "}
          <Link href="/small-business-cybersecurity-tools" className="text-accent hover:underline">Work out a monthly cost</Link>
        </p>
      </PageHeader>

      <Section labelledBy="plans-title">
        <SectionTitle
          id="plans-title"
          title="MyPentest automated pentest plans."
          lead="Not sure yet? Run the free scan first and see what it finds."
          className="mb-10"
        />
        <PricingPlans plans={plans} region={region} />
        <TrialSteps region={region} />
        <p className="mx-auto mt-6 max-w-6xl text-[13px] text-muted-2">
          The free plan includes one scan per account, up to 200 URLs and 500 discovered pages. Trial scans keep those
          limits. Scans you pay for have no plan cap on URLs or pages, and each scan runs for at most one hour. India
          checkout is in ₹ through Razorpay, or in US$ through PayPal; international checkout is in US$ through PayPal.
        </p>
        <div className="mx-auto mt-5 flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium">
          <Link href="/mypentest" className="text-accent hover:underline">
            Explore MyPentest 62 security checks →
          </Link>
          <Link href="/mypentest/example-report" className="text-accent hover:underline">
            Inspect an example pentest report →
          </Link>
          <Link href="/free-website-security-check" className="text-accent hover:underline">
            Run a free instant website security check →
          </Link>
        </div>
      </Section>

      <Section labelledBy="per-tool-title" className="border-t border-white/[0.05]">
        <SectionTitle
          id="per-tool-title"
          title="Compare free and paid plans by product."
          lead="MyOSINT is listed for reference: it is a separate product billed on myosintapp.com."
          className="mb-10"
        />
        <PerToolPricingGrid region={region} highlightTool="mypentest" allowRegionToggle />
        <p className="mx-auto mt-6 max-w-6xl text-[13px] text-muted-2">{TOOL_TRIAL_NOTE}</p>
      </Section>

      <Section labelledBy="suite-title" className="border-t border-white/[0.05]">
        <SectionTitle
          id="suite-title"
          title="Every tool in one plan."
          lead="For people who need more than one. There is no free trial here, so try each tool's own trial first."
          className="mb-10"
        />
        <SuitePlans region={region} />
        <p className="mx-auto mt-6 max-w-6xl text-[13px] text-muted-2">
          Charged when you start, then every month or year until you cancel. MyOSINT is not included. EndpointRadar&apos;s managed workspace is in beta.
        </p>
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
          title="See what it finds before you pay."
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

      <Section labelledBy="promises-title" className="border-t border-white/[0.05]">
        <SectionTitle id="promises-title" title="What we promise." />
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
              PhishLens or EndpointRadar plans? Email directly and you&apos;ll hear back from the builder.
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
        <SectionTitle id="faq-title" title="Questions people ask before paying." />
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
            href={routes.billing + "?region=" + region}
            className="ml-2 inline-flex h-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] px-6 text-sm font-medium transition-colors hover:border-white/20"
          >
            Start 3-day free trial
          </a>
        </p>
      </Section>

      <Section labelledBy="services-title" className="border-t border-white/[0.05]">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <SectionTitle
            id="services-title"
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
