import Link from "@/components/site/content-link";
import type { ReactNode } from "react";
import { ArrowRight, ChevronRight, ShieldCheck, ScanSearch, Radar, Link2, Globe2, Mail, Fingerprint, BookOpen, CodeXml, ChartNoAxesCombined, Headset, Layers3, CreditCard, LockKeyhole } from "lucide-react";
import { TrustRow } from "@/components/site/trust-row";
import { SignalField } from "./signal-field";
import { Navbar } from "@/components/site/navbar";
import { Footer, type FooterBrand } from "@/components/site/footer";
import { breadcrumbJsonLd } from "@/lib/site";
import { newAssessmentUrl, routes } from "@/lib/mypentest";
import { SUBSCRIPTION } from "@/lib/plans";
import { cn } from "@/lib/utils";

export {
  FreeToolLine,
  EditorialAttribution,
  RelatedResources,
  getContextualToolResources,
  type EditorialAttributionProps,
  type RelatedResourceItem,
  type RelatedResourcesProps,
} from "@/components/site/related-resources";

/** Structured data, with "<" escaped so a value can never close the tag. */
export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

/** Shared navigation and content landmarks across the public site. */
export function SiteShell({
  children,
  className,
  footer = "bugsnaps",
}: {
  children: ReactNode;
  className?: string;
  footer?: FooterBrand;
}) {
  return (
    <>
      <Navbar />
      <main id="main" className={cn("public-site", className)}>
        {children}
      </main>
      <TrustRow />
      <Footer brand={footer} />
    </>
  );
}

export type Crumb = { name: string; path: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(items)} />
      <nav aria-label="Breadcrumb" className="text-[14px] text-muted-2">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/" className="transition-colors hover:text-foreground">
              Home
            </Link>
          </li>
          {items.map((item, index) => (
            <li key={item.path} className="flex items-center gap-1.5">
              <ChevronRight className="h-3 w-3" aria-hidden="true" />
              {index === items.length - 1 ? (
                <span aria-current="page" className="text-muted">
                  {item.name}
                </span>
              ) : (
                <Link href={item.path} className="transition-colors hover:text-foreground">
                  {item.name}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}

export type Tone = "blue" | "sun" | "mint" | "violet" | "coral" | "sky" | "pink";
const symbols = { blue: ShieldCheck, sun: ScanSearch, mint: Radar, violet: Link2, sky: Globe2, pink: Mail, coral: Fingerprint };
const topics: Record<string, typeof ShieldCheck> = {
  blog: BookOpen, guides: BookOpen, contact: Headset, services: CodeXml, benchmarks: ChartNoAxesCombined,
  products: Layers3, pricing: CreditCard, privacy: LockKeyhole, "free-tools": ScanSearch, resources: BookOpen,
};

export function PageHeader({
  crumbs,
  label,
  title,
  heading,
  lead,
  tone = "blue",
  aside,
  children,
}: {
  crumbs: Crumb[];
  /** A few plain words above the title, when the breadcrumb doesn't already say them. */
  label?: string;
  title: string;
  /** The title with a part marked, when plain text isn't enough. Same words as `title`. */
  heading?: ReactNode;
  lead?: ReactNode;
  tone?: Tone;
  /** Optional interactive tool or product preview. */
  aside?: ReactNode;
  children?: ReactNode;
}) {
  const SymbolIcon = topics[crumbs.at(-1)?.path.split("/")[1] ?? ""] ?? symbols[tone];
  return (
    <header className="page-top">
      <SignalField compact />
      <Container>
        <div className="page-top-grid" data-wide={aside ? "" : undefined}>
          <div className="min-w-0">
            <Breadcrumbs items={crumbs} />
            {label && <p className="page-top-label">{label}</p>}
            <h1 data-long={title.length > 34 ? "" : undefined}>{heading ?? title}</h1>
            {lead && <p data-ai-summary="lead" className="page-top-lead">{lead}</p>}
            {children && <div className="mt-8">{children}</div>}
          </div>
          {aside ?? (
            <nav aria-label="Security shortcuts" className="topic-art">
              <span><SymbolIcon size={64} strokeWidth={1.35} aria-hidden /></span>
              <Link href="/free-website-security-check"><ScanSearch size={21} /> Free check</Link>
              <Link href="/mypentest/example-report"><BookOpen size={20} /> Sample report</Link>
              <Link href="/contact"><Headset size={19} /> Talk to us</Link>
            </nav>
          )}
        </div>
      </Container>
    </header>
  );
}

export function ToolStage({ id, className, children }: { tone?: Tone; id?: string; className?: string; children: ReactNode }) {
  return (
    <div id={id} className="tool-stage scroll-mt-20">
      <Container className={className}>{children}</Container>
    </div>
  );
}

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-[1248px] px-5 sm:px-6 lg:px-8", className)}>{children}</div>;
}

export function Section({
  children,
  className,
  id,
  labelledBy,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
  labelledBy?: string;
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn("py-16 sm:py-24", className)}>
      <Container>{children}</Container>
    </section>
  );
}

export function SectionTitle({
  id,
  title,
  lead,
  className,
}: {
  id?: string;
  title: string;
  lead?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("max-w-2xl", className)}>
      <h2 id={id} className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        {title}
      </h2>
      {lead && <p className="mt-4 text-[17px] leading-relaxed text-muted text-pretty">{lead}</p>}
    </div>
  );
}

/** Readable long-form text with consistent spacing for headings and lists. */
export function Prose({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "max-w-3xl text-[16px] leading-[1.75] text-muted",
        "[&_h2]:mt-12 [&_h2]:mb-4 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-foreground",
        "[&_h3]:mt-8 [&_h3]:mb-3 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-foreground",
        "[&_p]:mt-4 [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_ol]:mt-4 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-5",
        "[&_strong]:font-medium [&_strong]:text-foreground [&_a]:text-accent [&_a:hover]:underline",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** The closing call to action most pages end on. */
export function CtaBand({
  primary = { label: "Start your free pentest", href: newAssessmentUrl() },
  title = "Test your application for free",
  lead = "Sign in, prove you own the domain, and MyPentest maps and tests it. No credit card.",
  secondary = { label: "Book a security consultation", href: "/contact" },
}: {
  primary?: { label: string; href: string };
  title?: string;
  lead?: string;
  secondary?: { label: string; href: string } | null;
}) {
  return (
    <section aria-labelledby="cta-title" className="py-16 sm:py-24">
      <Container>
        <div className="cta-poster ink">
          <h2 id="cta-title">{title}</h2>
          <p>{lead}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href={primary.href} className="site-button site-button-primary min-h-14 w-full px-7 text-[15px] sm:w-auto">
              {primary.label}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            {secondary && (
              <Link href={secondary.href} className="site-button site-button-secondary min-h-14 w-full px-5 text-[15px] sm:w-auto">
                {secondary.label}
              </Link>
            )}
          </div>
          <p className="cta-trial">
            Scan often?{" "}
            <a href={routes.billing}>Start the {SUBSCRIPTION.trialDays}-day free trial</a>: {SUBSCRIPTION.trialScans} full scans, nothing to pay today. It needs a payment method, and you can cancel before day {SUBSCRIPTION.trialDays}.
          </p>
          <ShieldCheck className="cta-symbol" strokeWidth={1.1} aria-hidden />
        </div>
      </Container>
    </section>
  );
}
