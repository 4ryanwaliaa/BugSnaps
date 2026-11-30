import type { Metadata } from "next";
import Link from "@/components/site/content-link";
import { Check, CreditCard, LockOpen, Mail, RotateCcw, ScanSearch, ShieldCheck, Timer } from "lucide-react";
import { CtaBand, JsonLd, PageHeader, Section, SectionTitle, SiteShell } from "@/components/site/page-parts";
import { PricingPlans } from "@/components/mypentest/plan-cards";
import {
  EMAIL_EXPOSURE_PERIOD_DAYS,
  EMAIL_EXPOSURE_PRICE_INR,
  CYBER_MONDAY_SALE,
  SALE_PERCENT_OFF,
  SERVICE_PRICING,
  SUBSCRIPTION,
  formatPrice,
  getPlans,
  monthlyLabels,
  saleActive,
} from "@/lib/plans";
import { CONTACT_EMAIL, ORG_ID, SITE_URL, faqJsonLd, pageMetadata } from "@/lib/site";
import { routes } from "@/lib/mypentest";
import { visitorRegion } from "@/lib/region";

// Prices are read per request: the Cyber Monday price ends on a date.
export async function generateMetadata(): Promise<Metadata> {
  const { inr, usd } = monthlyLabels();
  return pageMetadata({
    title: "Penetration Testing Pricing | MyPentest Plans",
    description: `Try MyPentest free for 7 days: 2 website scans with every finding shown. Then ${inr} / ${usd} a month for 10 scans. Cancel anytime.`,
    path: "/pricing",
  });
}

function buildSteps(monthly: string) {
  return [
    {
      icon: ScanSearch,
      title: "Start a 7-day free trial",
      text: "Approve the payment with UPI Autopay or a card (Razorpay, in India) or PayPal. Nothing is charged for 7 days.",
    },
    {
      icon: Timer,
      title: "See everything it found",
      text: "2 scans during the trial, with every finding in full, critical and high included, with evidence and fixes.",
    },
    {
      icon: LockOpen,
      title: "Keep testing every month",
      text: `On day 7, ${monthly} is charged automatically, then every month, for 10 scans a month. Cancel before then and you're never charged.`,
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
    title: "Refund if it fails",
    text: "If a paid scan can't complete because of us, you get the scan back or your money back.",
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
    text: "Results are deleted 24 hours after the scan. We don't keep a copy of what we found.",
  },
];

function buildFaq(monthlyInr: string, monthlyUsd: string) {
  const sale = saleActive()
    ? [{
        q: "How does the Cyber Monday sale work?",
        a: `Until ${CYBER_MONDAY_SALE.endsLabel}, MyPentest Monthly is ${monthlyInr} (or ${monthlyUsd}) a month instead of ${formatPrice(CYBER_MONDAY_SALE.regular.inr, "INR")} (or US$${(CYBER_MONDAY_SALE.regular.usdCents / 100).toFixed(2)}), ${SALE_PERCENT_OFF}% off. Start your trial by then and your subscription stays at that price every month for as long as you keep it. Subscriptions started after the sale are charged the regular price.`,
      }]
    : [];
  return [
  ...sale,
  {
    q: "How does the 7-day free trial work?",
    a: `Start the trial on the Plans page and approve the recurring payment: Razorpay (UPI Autopay or card, in ₹) in India, or PayPal (in US$) anywhere, India included. Nothing is charged for 7 days, and you get 2 scans with every finding shown in full. On day 7, ${monthlyInr} (or ${monthlyUsd}) is charged automatically, then every month, until you cancel. Each account gets one trial.`,
  },
  {
    q: "Will I be charged automatically after the trial?",
    a: "Yes. That is how the trial works: the first charge happens on day 7 without asking again, and then every month. The Plans page shows the exact date. Cancel before then and nothing is charged. Razorpay may hold a small refundable amount when you set up the mandate, to check it works.",
  },
  {
    q: "How do I cancel?",
    a: "Open Plans in MyPentest and press Cancel. Future charges stop at once at Razorpay or PayPal. Cancel during the trial and you're never charged; cancel after a payment and you keep your scans until the end of that month. You can also cancel the mandate from your UPI app or your PayPal account.",
  },
  {
    q: "What do I get each month?",
    a: "10 scans a month with every finding shown, no cap on URLs or discovered pages (each scan runs up to one hour), and PDF, HTML, Markdown, JSON and SARIF downloads. Unused scans don't carry over to the next month.",
  },
  {
    q: "Is there still a free option?",
    a: "Yes. A free account can run 1 scan with no card. It shows medium and low findings in full and counts critical and high ones, so you know whether the trial is worth it.",
  },
  {
    q: "Will a scan break my site?",
    a: "No. MyPentest only sends harmless probes. It never exploits, deletes or changes your data, runs no denial-of-service or password guessing, and only tests domains you've proved you own.",
  },
  {
    q: "What if my payment goes through but something breaks?",
    a: "Don't pay again. Reload the Plans page and it re-checks the subscription with Razorpay or PayPal, or email us the payment ID.",
  },
  ];
}

export default async function PricingPage({ searchParams }: { searchParams: Promise<{ region?: string | string[] }> }) {
  // Razorpay in ₹ for visitors in India, PayPal in US$ elsewhere (Vercel's
  // country header); ?region= is the visitor's own correction and wins.
  const [plans, region] = await Promise.all([getPlans(), searchParams.then((p) => visitorRegion(p.region))]);
  const { inr: monthlyInr, usd: monthlyUsd } = monthlyLabels();
  const monthly = region === "in" ? monthlyInr : monthlyUsd;
  const onSale = saleActive();
  const regular = region === "in"
    ? formatPrice(CYBER_MONDAY_SALE.regular.inr, "INR")
    : `US$${(CYBER_MONDAY_SALE.regular.usdCents / 100).toFixed(2)}`;
  const steps = buildSteps(monthly);
  const faqItems = buildFaq(monthlyInr, monthlyUsd).map(({ q, a }) => ({ question: q, answer: a }));
  const softwareJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "MyPentest",
    applicationCategory: "SecurityApplication",
    operatingSystem: "Web",
    url: `${SITE_URL}/pricing`,
    description:
      "Automated web application penetration testing: 1 free scan, or a 7-day free trial followed by a monthly subscription in INR or USD.",
    publisher: { "@id": ORG_ID },
    offers: [
      { "@type": "Offer", name: "MyPentest Free", price: "0", priceCurrency: "INR", description: "1 scan per account with medium and low findings in full. No card." },
      { "@type": "Offer", name: "MyPentest Monthly", price: (SUBSCRIPTION.inr / 100).toFixed(0), priceCurrency: "INR", ...(onSale ? { priceValidUntil: "2026-12-07" } : {}), description: "Per month after a 7-day free trial: 10 scans a month with every finding shown. Renews monthly until cancelled." },
      { "@type": "Offer", name: "MyPentest Monthly", price: (SUBSCRIPTION.usdCents / 100).toFixed(2), priceCurrency: "USD", ...(onSale ? { priceValidUntil: "2026-12-07" } : {}), description: "Per month after a 7-day free trial: 10 scans a month with every finding shown. Renews monthly until cancelled." },
    ],
  };

  return (
    <SiteShell>
      <JsonLd data={softwareJsonLd} />
      <JsonLd data={faqJsonLd(faqItems)} />
      <PageHeader
        crumbs={[{ name: "Pricing", path: "/pricing" }]}
        eyebrow="Pricing"
        title="MyPentest pricing: 7-day free trial, then monthly."
        lead={`Try it free for 7 days: 2 scans of your website with every finding shown. Then ${monthly} a month for 10 scans${onSale ? ` (${CYBER_MONDAY_SALE.name}: ${SALE_PERCENT_OFF}% off the regular ${regular})` : ""}, charged automatically until you cancel. Or run 1 free scan with no card.`}
      />
      {onSale && (
        <div className="mx-auto -mt-2 mb-2 w-full max-w-6xl px-6 lg:px-8">
          <p className="rounded-2xl border border-coral/40 bg-coral/10 px-4 py-3 text-center text-[14px] leading-relaxed text-foreground">
            <strong className="text-coral">{CYBER_MONDAY_SALE.name}: {SALE_PERCENT_OFF}% off.</strong>{" "}
            {monthly}/month instead of <span className="line-through text-muted">{regular}</span> until{" "}
            {CYBER_MONDAY_SALE.endsLabel}. Start your trial by then and your subscription stays at {monthly} a month.
          </p>
        </div>
      )}

      <Section labelledBy="plans-title">
        <h2 id="plans-title" className="sr-only">
          MyPentest plans
        </h2>
        <PricingPlans plans={plans} region={region} />
        <p className="mx-auto mt-6 max-w-6xl text-[13px] text-muted-2">
          The free plan includes one scan per account, up to 200 URLs and 500 discovered pages. Trial scans keep those
          limits; paid monthly scans have no plan cap on URLs or pages, and each scan runs for at most one hour. India
          checkout is in ₹ through Razorpay, or in US$ through PayPal; international checkout is in US$ through PayPal.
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
          eyebrow="How paying works"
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
            <h3 className="font-semibold tracking-tight">Who&apos;s behind MyPentest</h3>
            <p className="mt-1.5 max-w-2xl text-[14.5px] leading-relaxed text-muted">
              MyPentest is built by BugSnaps, founded by Aryan Walia, a CEH-certified penetration tester. Questions
              before you buy? Email directly and you&apos;ll hear back from the person who built it.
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
          {faqItems.map(({ question: q, answer: a }) => (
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
