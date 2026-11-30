import type { Metadata } from "next";
import Link from "@/components/site/content-link";
import { Check, CreditCard, LockOpen, Mail, RotateCcw, ScanSearch, ShieldCheck, Timer } from "lucide-react";
import { CtaBand, JsonLd, PageHeader, Section, SectionTitle, SiteShell } from "@/components/site/page-parts";
import { PricingPlans } from "@/components/mypentest/plan-cards";
import {
  FALLBACK_PLANS,
  INTERNATIONAL_USD_CENTS,
  SERVICE_PRICING,
  UNLOCK_PRICE_INR,
  formatPrice,
  getPlans,
} from "@/lib/plans";
import { CONTACT_EMAIL, ORG_ID, SITE_URL, faqJsonLd, pageMetadata } from "@/lib/site";
import { routes } from "@/lib/mypentest";
import { visitorRegion } from "@/lib/region";

const plusInr = FALLBACK_PLANS.find((p) => p.id === "plus")?.price ?? 0;
const plusUsd = `US$${(INTERNATIONAL_USD_CENTS.plus / 100).toFixed(2)}`;

export const metadata: Metadata = pageMetadata({
  title: "Penetration Testing Pricing | MyPentest Plans",
  description: `Start a 7-day free trial: 2 website scans with every finding shown, no card. Then Plus: 2 full pentests for ${formatPrice(plusInr, "INR")} (${plusUsd}). One-time payments.`,
  path: "/pricing",
});

function buildSteps(plusPrice: string) {
  return [
    {
      icon: ScanSearch,
      title: "Start a 7-day free trial",
      text: "Prove you own the domain and MyPentest maps and tests it. 2 scans in your first 7 days, no card needed.",
    },
    {
      icon: Timer,
      title: "See everything it found",
      text: "Every finding in full during the trial, critical and high included, with evidence and fixes.",
    },
    {
      icon: LockOpen,
      title: "Buy only when you need more",
      text: `After the trial, Plus adds 2 scans for ${plusPrice} and Operator adds 10. One-time payments, no expiry.`,
    },
  ];
}

const PROMISES = [
  { icon: RotateCcw, title: "No subscription", text: "Pay once. Nothing renews, nothing to cancel. Scan packs never expire." },
  {
    icon: ShieldCheck,
    title: "Refund if it fails",
    text: "If a paid scan can't complete because of us, you get the scan back or your money back.",
    href: "/refund-policy",
  },
  {
    icon: CreditCard,
    title: "Checkout you know",
    text: "Razorpay in India (UPI, cards, netbanking), PayPal elsewhere. We never see your card details.",
  },
  {
    icon: Timer,
    title: "Private by design",
    text: "Results are deleted 24 hours after the scan. We don't keep a copy of what we found.",
  },
];

const FAQ = [
  {
    q: "How does the 7-day free trial work?",
    a: "A new account gets 2 scans in the 7 days after its first scan, with every finding shown in full, critical and high included. Each scan covers up to 200 URLs and 500 discovered pages. There is no card and nothing to cancel: when the trial ends, you simply buy a scan pack if you want more scans.",
  },
  {
    q: "What's the difference between an unlock and Plus?",
    a: "An unlock shows the hidden findings in a report from the older free plan, which counted critical and high findings without detailing them. Plus adds 2 full scans with no cap on discovered pages: run one after you fix things to confirm the fixes worked.",
  },
  {
    q: "Is it a subscription?",
    a: "No. Every purchase is a one-time payment. Nothing renews automatically, and unused scans stay on your account with no expiry.",
  },
  {
    q: "Will a scan break my site?",
    a: "No. MyPentest only sends harmless probes. It never exploits, deletes or changes your data, runs no denial-of-service or password guessing, and only tests domains you've proved you own.",
  },
  {
    q: "What if my payment goes through but something breaks?",
    a: "Don't pay again. Reload the billing page and it confirms the payment, or email us the payment ID. If a report you paid to unlock is gone, the payment becomes a full scan automatically.",
  },
];

export default async function PricingPage({ searchParams }: { searchParams: Promise<{ region?: string | string[] }> }) {
  // Razorpay in ₹ for visitors in India, PayPal in US$ elsewhere (Vercel's
  // country header); ?region= is the visitor's own correction and wins.
  const [plans, region] = await Promise.all([getPlans(), searchParams.then((p) => visitorRegion(p.region))]);
  const plusPrice = region === "in" ? formatPrice(plusInr, "INR") : plusUsd;
  const steps = buildSteps(plusPrice);
  const faqItems = FAQ.map(({ q, a }) => ({ question: q, answer: a }));
  const operatorInr = FALLBACK_PLANS.find((p) => p.id === "operator")?.price ?? 149900;
  const softwareJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "MyPentest",
    applicationCategory: "SecurityApplication",
    operatingSystem: "Web",
    url: `${SITE_URL}/pricing`,
    description:
      "Automated web application penetration testing with a 7-day free trial (2 scans, every finding shown) and one-time INR and USD scan packs.",
    publisher: { "@id": ORG_ID },
    offers: [
      { "@type": "Offer", name: "MyPentest 7-day free trial", price: "0", priceCurrency: "INR", description: "2 scans in the first 7 days with every finding shown, up to 200 URLs and 500 discovered pages each." },
      { "@type": "Offer", name: "MyPentest 7-day free trial", price: "0", priceCurrency: "USD", description: "2 scans in the first 7 days with every finding shown, up to 200 URLs and 500 discovered pages each." },
      { "@type": "Offer", name: "MyPentest Report Unlock", price: (UNLOCK_PRICE_INR / 100).toFixed(0), priceCurrency: "INR", description: "Unlock critical and high findings in an existing free report." },
      { "@type": "Offer", name: "MyPentest Report Unlock", price: (INTERNATIONAL_USD_CENTS.unlock / 100).toFixed(2), priceCurrency: "USD", description: "Unlock critical and high findings in an existing free report." },
      { "@type": "Offer", name: "MyPentest Plus", price: (plusInr / 100).toFixed(0), priceCurrency: "INR", description: "2 full scans with no URL cap or expiry." },
      { "@type": "Offer", name: "MyPentest Plus", price: (INTERNATIONAL_USD_CENTS.plus / 100).toFixed(2), priceCurrency: "USD", description: "2 full scans with no URL cap or expiry." },
      { "@type": "Offer", name: "MyPentest Operator", price: (operatorInr / 100).toFixed(0), priceCurrency: "INR", description: "10 full scans with no URL cap or expiry." },
      { "@type": "Offer", name: "MyPentest Operator", price: (INTERNATIONAL_USD_CENTS.operator / 100).toFixed(2), priceCurrency: "USD", description: "10 full scans with no URL cap or expiry." },
    ],
  };

  return (
    <SiteShell>
      <JsonLd data={softwareJsonLd} />
      <JsonLd data={faqJsonLd(faqItems)} />
      <PageHeader
        crumbs={[{ name: "Pricing", path: "/pricing" }]}
        eyebrow="Pricing"
        title="MyPentest pricing: 7-day free trial and one-time packs."
        lead={`Start with a 7-day free trial: 2 scans of your website with every finding shown, no card. Then get Plus for 2 full pentests at ${plusPrice}, or Operator for 10. One-time payments. Nothing renews.`}
      />

      <Section labelledBy="plans-title">
        <h2 id="plans-title" className="sr-only">
          MyPentest plans
        </h2>
        <PricingPlans plans={plans} region={region} />
        <p className="mx-auto mt-6 max-w-6xl text-[13px] text-muted-2">
          The free plan includes one scan per account, up to 200 URLs and 500 discovered pages. Paid scans have no plan
          cap on URLs or pages; each scan still runs for at most one hour. India checkout is in ₹, international
          checkout in US$.
        </p>
      </Section>

      <Section labelledBy="how-title" className="border-t border-white/[0.05]">
        <SectionTitle
          id="how-title"
          eyebrow="How paying works"
          title="You only pay once you've seen there's a problem."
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
