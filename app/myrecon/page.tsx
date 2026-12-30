import type { Metadata } from "next";
import Link from "@/components/site/content-link";
import { ArrowRight, ArrowUpRight, Check, Database, Globe, Key, ShieldAlert, Smartphone } from "lucide-react";
import { CtaBand, PageHeader, Section, SectionTitle, SiteShell } from "@/components/site/page-parts";
import { LocalProductVideo } from "@/components/site/local-product-video";
import { pageMetadata } from "@/lib/site";
import { newAssessmentUrl } from "@/lib/mypentest";

const MYOSINT_HOME_REF =
  "https://www.myosintapp.com/?utm_source=bugsnaps&utm_medium=referral&utm_campaign=bugsnaps_myrecon";
const MYOSINT_PRICING_REF =
  "https://www.myosintapp.com/pricing?utm_source=bugsnaps&utm_medium=referral&utm_campaign=bugsnaps_myrecon";
const MYOSINT_PLAY_REF =
  "https://play.google.com/store/apps/details?id=com.Myrecon.osint&referrer=utm_source%3Dbugsnaps%26utm_medium%3Dreferral%26utm_campaign%3Dbugsnaps_myrecon";

const baseMeta = pageMetadata({
  title: "MyOSINT (formerly MyRecon) — Official Website",
  description:
    "MyOSINT (formerly MyRecon) is built by BugSnaps founder Aryan Walia and hosted officially at myosintapp.com. Run public username, breach, domain, DNS, and IP checks.",
  path: "/myrecon",
});

export const metadata: Metadata = {
  ...baseMeta,
  // Consolidate search authority and brand citations onto the official MyOSINT domain.
  alternates: {
    canonical: "https://www.myosintapp.com/",
  },
};

const capabilities = [
  {
    icon: Database,
    title: "Public Username Search",
    description:
      "Search public profile leads across hundreds of platforms with evidence-aware verdicts that separate confirmed matches from unknown or blocked responses.",
  },
  {
    icon: Key,
    title: "Email Breach Exposure",
    description:
      "Check supported breach records and linked public accounts for an email address. Results are leads for self-audit and authorized investigation.",
  },
  {
    icon: Globe,
    title: "Domain, DNS & WHOIS",
    description:
      "Review public domain registration, DNS, and infrastructure context on myosintapp.com before scoping an authorized security review.",
  },
  {
    icon: ShieldAlert,
    title: "IP & Link Inspection",
    description:
      "Inspect public IP context, redirect chains, and suspicious links or QR codes across the web toolkit and Android app.",
  },
];

export default function MyReconPage() {
  return (
    <SiteShell>
      <PageHeader
        tone="coral"
        crumbs={[
          { name: "Products", path: "/products" },
          { name: "MyOSINT (formerly MyRecon)", path: "/myrecon" },
        ]}
        title="MyOSINT (formerly MyRecon) lives at myosintapp.com."
        lead="This is the BugSnaps overview card for MyOSINT, the independent OSINT and digital footprint platform built by BugSnaps founder Aryan Walia. All web lookups, Pro plans, and product documentation are hosted directly on myosintapp.com."
      >
        <div className="flex flex-col flex-wrap gap-3 sm:flex-row">
          <a
            href={MYOSINT_HOME_REF}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-accent"
          >
            Open MyOSINTApp.com <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href={MYOSINT_PRICING_REF}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 py-2 text-sm font-medium transition-colors hover:border-white/30"
          >
            View MyOSINT Pro plans <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <a
            href={MYOSINT_PLAY_REF}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 py-2 text-sm font-medium transition-colors hover:border-white/30"
          >
            <Smartphone className="h-4 w-4" aria-hidden="true" /> Get MyRecon on Google Play
          </a>
        </div>
      </PageHeader>

      <Section labelledBy="myosint-summary-title" className="border-t border-white/[0.05]">
        <div className="grid gap-10 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <SectionTitle
              id="myosint-summary-title"
              title="One official home for MyOSINT and MyRecon."
              lead="MyRecon moved to its dedicated domain, myosintapp.com. BugSnaps keeps this short referral page so visitors looking for MyRecon or MyOSINT reach the official web toolkit, documentation, and Android listing."
            />
            <ul className="mt-6 space-y-3 text-sm text-muted">
              <li className="flex gap-3">
                <Check className="mt-0.5 h-4 w-4 flex-none text-accent" aria-hidden="true" />
                <span>
                  <strong className="text-foreground">Separate product:</strong> MyOSINT subscriptions, accounts, and tools are managed exclusively at{" "}
                  <a href={MYOSINT_HOME_REF} className="text-accent underline underline-offset-2">
                    www.myosintapp.com
                  </a>
                  , not inside BugSnaps plans.
                </span>
              </li>
              <li className="flex gap-3">
                <Check className="mt-0.5 h-4 w-4 flex-none text-accent" aria-hidden="true" />
                <span>
                  <strong className="text-foreground">Built for self-audits and authorized research:</strong> Matching handles and public records are leads requiring verification before attribution.
                </span>
              </li>
              <li className="flex gap-3">
                <Check className="mt-0.5 h-4 w-4 flex-none text-accent" aria-hidden="true" />
                <span>
                  <strong className="text-foreground">Need web application penetration testing instead?</strong> Launch an authorized scan separately in{" "}
                  <a href={newAssessmentUrl()} className="text-accent underline underline-offset-2">
                    MyPentest
                  </a>{" "}
                  after completing account-bound domain verification.
                </span>
              </li>
            </ul>
            <div className="mt-6 flex flex-wrap gap-5 text-sm font-medium">
              <Link href="/community" className="inline-flex items-center gap-1.5 text-accent hover:underline">
                MyRecon Community CLI <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/open-source" className="inline-flex items-center gap-1.5 text-muted hover:text-foreground">
                Open-source packages <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/reconnaissance" className="inline-flex items-center gap-1.5 text-muted hover:text-foreground">
                Scoped BugSnaps Recon Services <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
          <LocalProductVideo productId="myrecon" />
        </div>
      </Section>

      <Section labelledBy="capabilities-title" className="border-t border-white/[0.05]">
        <SectionTitle
          id="capabilities-title"
          title="What you can check on myosintapp.com."
          lead="Visit the official MyOSINT website for the latest coverage, platform counts, and plan options."
        />
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {capabilities.map((c) => {
            const Icon = c.icon;
            return (
              <li key={c.title} className="spot flex flex-col rounded-2xl border border-white/[0.07] bg-surface p-6">
                <Icon className="h-6 w-6 text-accent" aria-hidden="true" />
                <h3 className="mt-4 text-base font-semibold tracking-tight">{c.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{c.description}</p>
              </li>
            );
          })}
        </ul>
      </Section>

      <CtaBand
        title="Ready to run a public footprint lookup?"
        lead="Continue on myosintapp.com for username, email breach, domain, DNS, and photo tools—or explore BugSnaps for authorized web penetration testing."
        secondary={{ label: "Visit MyOSINTApp.com", href: MYOSINT_HOME_REF }}
      />
    </SiteShell>
  );
}
