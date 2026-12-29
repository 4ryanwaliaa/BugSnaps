

import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/site/content-link";
import { ArrowDown, ArrowRight, ArrowUpRight, Check, Fingerprint, Laptop, Link2, ScanSearch, Sparkles } from "lucide-react";
import { Breadcrumbs, Container, JsonLd, Section, SectionTitle, SiteShell } from "@/components/site/page-parts";
import { LocalProductVideo } from "@/components/site/local-product-video";
import { ToolPriceList, TrialCtaButton } from "@/components/pricing";
import { TOOL_PRICING_PLANS, type ToolProductId, formatToolPrice } from "@/lib/plans";
import { product } from "@/lib/products";
import { MYOSINT_ANDROID_PAGE, MYOSINT_URL, ORG_ID, absoluteUrl, pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Security Tools: MyPentest, PhishLens, EDR & MyOSINT",
  description: "Compare MyPentest, PhishLens, EndpointRadar, MyOSINT and MyRecon. Watch demos, review free tools and open-source editions, and compare US and India pricing.",
  path: "/products",
});

const showcases: {
  id: ToolProductId;
  number: string;
  category: string;
  platform: string;
  icon: typeof ScanSearch;
  headline: string;
  why: string;
  uses: string[];
  note: string;
  color: string;
  border: string;
  tint: string;
  glow: string;
}[] = [
  {
    id: "mypentest", number: "01", category: "FLAGSHIP · WEB & API SECURITY", platform: "WEB", icon: ScanSearch,
    headline: "Your app has an attack surface. Get to know it.",
    why: "BugSnaps' flagship automated penetration testing tool: explore and test your verified web app, then review CVSS-scored evidence and fixes.",
    uses: ["Discover pages, APIs and exposed secrets", "Run 62 defined checks on your verified domain", "Review evidence, severity and suggested fixes"],
    note: "For applications you own or are authorised to test.",
    color: "text-blue-300", border: "border-blue-400/20", tint: "bg-blue-400/[0.08]", glow: "bg-blue-500/15",
  },
  {
    id: "phishlens", number: "02", category: "PHISHING LINK & TRIAGE", platform: "WEB", icon: Link2,
    headline: "That link looks a little... off.",
    why: "Before you click, take a second look. PhishLens inspects a link's destination locally in your browser or supports shared team triage.",
    uses: ["See the destination hostname without visiting it", "Review URL signals in plain language or batches of 100", "Export redacted evidence and run the offline CLI"],
    note: "Signals are not a safety guarantee. An optional DNS check shares the hostname with Cloudflare.",
    color: "text-emerald-300", border: "border-emerald-400/20", tint: "bg-emerald-400/[0.08]", glow: "bg-emerald-500/15",
  },
  {
    id: "endpointradar", number: "03", category: "WINDOWS EDR & POSTURE", platform: "WINDOWS + WEB", icon: Laptop,
    headline: "Open-source Windows EDR telemetry and posture.",
    why: "Inspect LOLBin processes, listening sockets, persistence, and SHA-256 file integrity alongside Defender, firewall, and patch posture.",
    uses: ["Run open-source Python EDR telemetry locally or over WinRM", "Import workspace JSON or SARIF 2.1.0 into your browser", "Filter findings and compare up to 100 scan records free"],
    note: "Point-in-time user-space/WinRM collection rather than a kernel-mode continuous driver.",
    color: "text-violet-300", border: "border-violet-400/20", tint: "bg-violet-400/[0.08]", glow: "bg-violet-500/15",
  },
  {
    id: "myrecon", number: "04", category: "OSINT & DIGITAL FOOTPRINT", platform: "WEB + ANDROID", icon: Fingerprint,
    headline: "There's more to your digital footprint.",
    why: "Follow the clues you can actually investigate. MyOSINT brings public-source research and breach exposure checks into one place.",
    uses: ["Explore public username leads across platforms", "Check supported email breach exposure", "Investigate domains, WHOIS, DNS and IP context"],
    note: "Matches are leads, not proof of identity. Coverage varies by platform and provider.",
    color: "text-cyan-300", border: "border-cyan-400/20", tint: "bg-cyan-400/[0.08]", glow: "bg-cyan-500/15",
  },
];

const showcaseEntries = showcases.map((item) => ({
  ...item,
  product: product(item.id),
  pricing: TOOL_PRICING_PLANS[item.id],
}));

const itemList = {
  "@context": "https://schema.org", "@type": "ItemList", name: "BugSnaps products",
  itemListElement: showcaseEntries.map(({ id, product, pricing }, index) => ({
    "@type": "ListItem", position: index + 1,
    item: {
      "@type": "SoftwareApplication",
      name: product.name,
      description: product.summary,
      applicationCategory: "SecurityApplication",
      operatingSystem: id === "myrecon" ? "Web, Android" : id === "endpointradar" ? "Web, Windows, Linux, macOS" : "Web",
      url: absoluteUrl(product.href),
      publisher: { "@id": ORG_ID },
      offers: pricing.tiers.flatMap((tier) => [
        { "@type": "Offer", name: tier.name, price: String(tier.inrPaise / 100), priceCurrency: "INR" },
        { "@type": "Offer", name: tier.name, price: (tier.usdCents / 100).toFixed(tier.usdCents === 0 ? 0 : 2), priceCurrency: "USD" },
      ]),
    },
  })),
};

export default function ProductsPage() {
  return (
    <SiteShell>
      <JsonLd data={itemList} />
      <header className="relative overflow-hidden border-b border-white/[0.07]">
        <div aria-hidden="true" className="dot-grid absolute inset-0" />
        <div aria-hidden="true" className="absolute -top-32 right-0 h-[500px] w-[600px] rounded-full bg-coral/[0.08] blur-[130px]" />
        <Container className="relative pt-28 pb-16 sm:pt-36 sm:pb-20">
          <Breadcrumbs items={[{ name: "Products", path: "/products" }]} />
          <div className="mt-10 grid gap-9 lg:grid-cols-[1fr_.7fr] lg:items-end">
            <div>
              <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-coral"><Sparkles className="h-4 w-4" aria-hidden="true" /> The BugSnaps toolkit</p>
              <h1 className="mt-5 max-w-3xl text-4xl font-semibold leading-[1.06] tracking-tight sm:text-5xl lg:text-6xl">Cybersecurity products<span className="text-blue-400"> by BugSnaps.</span></h1>
              <p data-ai-summary="lead" className="mt-6 max-w-xl text-lg leading-relaxed text-muted">Explore MyPentest for web and API testing, PhishLens for suspicious links, EndpointRadar for Windows and Wi-Fi, and MyOSINT and MyRecon for public footprint research.</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-white/[0.035] p-6 sm:p-7">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">What&apos;s on your mind?</p>
              <nav aria-label="Jump to a product" className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {showcaseEntries.map(({ id, product, icon: Icon, color }) => <a key={id} href={`#${id}`} className="group flex min-h-12 items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-black/20 px-3 text-sm transition-colors hover:border-white/20 hover:bg-white/[0.05]"><span className="flex items-center gap-2"><Icon className={`h-4 w-4 ${color}`} aria-hidden="true" />{product.name}</span><ArrowDown className="h-3.5 w-3.5 text-muted-2 transition-transform group-hover:translate-y-1" aria-hidden="true" /></a>)}
              </nav>
            </div>
          </div>
        </Container>
      </header>

      <section aria-labelledby="showcase-title" className="py-16 sm:py-24">
        <Container>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4 sm:mb-14">
            <div><p className="font-mono text-xs uppercase tracking-[0.2em] text-coral">Product walkthroughs</p><h2 id="showcase-title" className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Pick your starting point.</h2></div>
            <p className="max-w-xs text-sm leading-relaxed text-muted">Watch each local product video, compare per-tool pricing, and find the free edition. Short on time? <Link href="/watch" className="text-accent underline underline-offset-4 hover:no-underline">See our 30-second films</Link>.</p>
          </div>
          <div className="space-y-5 sm:space-y-6">
            {showcaseEntries.map(({ id, number, category, platform, icon: Icon, headline, why, uses, note, color, border, tint, glow, product, pricing }, index) => {
              const paidUsd = formatToolPrice(pricing.usdCents, "intl");
              const paidInr = formatToolPrice(pricing.inrPaise, "in");
              const cadenceUnit = pricing.cadence === "monthly" ? "/mo" : " pack";
              return (
                <article key={id} id={id} className="relative scroll-mt-24 overflow-hidden rounded-[28px] border border-white/10 bg-surface">
                  <div aria-hidden="true" className={`pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full blur-[100px] ${glow}`} />
                  <div className="relative grid gap-8 p-6 sm:p-9 lg:grid-cols-2 lg:items-center lg:gap-12 lg:p-12">
                    <div className={index % 2 ? "lg:order-2" : ""}>
                      <div className="flex items-center gap-3">
                        {id === "myrecon" ? <Image src="/myrecon-logo.svg" alt="" width={48} height={48} className="h-12 w-12" /> : <span className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${border} ${tint} ${color}`}><Icon className="h-6 w-6" aria-hidden="true" /></span>}
                        <div><h3 className="text-lg font-semibold">{product.name}</h3><p className={`mt-1 font-mono text-[10px] tracking-[0.15em] ${color}`}>{category} <span className="text-muted-2">/ {platform}</span></p></div>
                        <span className="ml-auto font-mono text-xs text-muted-2">{number} / 04</span>
                      </div>
                      <div className="mt-7 flex flex-wrap items-center gap-2">
                        <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-muted">{product.isMainTool ? "Flagship · Main tool" : product.status === "beta" ? "Beta · free plan" : product.status === "available" ? "Available" : "Coming soon"}</span>
                        <span className="rounded-full border border-success/30 bg-success/10 px-3 py-1 font-mono text-xs text-success">{pricing.soldHere ? "3-day free trial" : "Separate plans"}</span>
                        <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-xs text-muted">Free · Paid from {paidUsd}{cadenceUnit} ({paidInr}{cadenceUnit})</span>
                      </div>
                      <p className="mt-5 max-w-lg text-3xl font-semibold leading-[1.1] tracking-tight sm:text-4xl">{headline}</p>
                      <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-muted sm:text-base">{why}</p>
                      <ul className="mt-6 space-y-3">{uses.map((use) => <li key={use} className="flex gap-3 text-sm leading-relaxed text-zinc-300"><Check className={`mt-0.5 h-4 w-4 shrink-0 ${color}`} aria-hidden="true" />{use}</li>)}</ul>
                      <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3">
                        <Link href={product.href} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-zinc-950 transition-colors hover:bg-blue-200">{product.cta}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
                        <TrialCtaButton targetId={id} variant="secondary" />
                        <Link href={product.openSourceHref ?? "/open-source"} className="inline-flex min-h-10 items-center text-sm text-accent hover:underline">
                          {product.openSourceHref === "/open-source" ? "Open-source EDR" : "Community CLI"}
                        </Link>
                        {id === "endpointradar" && <><a href="/endpointradar/scan" className="inline-flex min-h-10 items-center text-sm text-teal-300">Check my PC free</a><Link href="/wifi-device-checker" className="inline-flex min-h-10 items-center text-sm text-teal-300">Free Wi-Fi device checker</Link></>}
                        {id === "myrecon" && <><a href={MYOSINT_URL} className="inline-flex min-h-10 items-center gap-1 text-sm text-muted hover:text-white">Website <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></a><a href={MYOSINT_ANDROID_PAGE} className="inline-flex min-h-10 items-center gap-1 text-sm text-muted hover:text-white">MyRecon for Android <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></a></>}
                      </div>
                      <p className="mt-5 max-w-lg text-xs leading-relaxed text-muted-2">{note}</p>
                    </div>
                    <div className={`relative overflow-hidden rounded-[24px] border ${border} bg-[#0c0e13] p-5 sm:p-7 ${index % 2 ? "lg:order-1" : ""}`}>
                      <LocalProductVideo productId={id} />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </Container>
      </section>

      <Section labelledBy="products-bundle-title" className="border-t border-white/[0.07] bg-surface/40">
        <SectionTitle
          id="products-bundle-title"
          eyebrow="Pricing & open source"
          title="One price per tool, or run local Apache-2.0 editions."
          lead="MyPentest, PhishLens Team and EndpointRadar Managed each start with a 3-day free trial. MyOSINT is billed separately on myosintapp.com. Or explore our open-source packages."
          className="mb-10"
        />
        <ToolPriceList region="intl" />
        <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-6 sm:flex-row sm:items-center sm:justify-between">
          <div><h2 className="font-semibold">Explore deeper MyPentest guides &amp; open-source tooling</h2><p className="mt-1 text-sm text-muted">Review MyPentest workflows, inspect Apache-2.0 source packages, or compare full pricing.</p></div>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {["free-ai-pentesting", "website-pentesting-ai", "ai-penetration-testing"].map((id) => { const page = product(id); return <Link key={id} href={page.href} className="text-sm text-accent hover:underline">{page.name} <span aria-hidden="true">↗</span></Link>; })}
            <Link href="/open-source" className="text-sm text-accent hover:underline">Open-source EDR <span aria-hidden="true">↗</span></Link>
            <Link href="/community" className="text-sm text-accent hover:underline">Community editions <span aria-hidden="true">↗</span></Link>
            <Link href="/pricing" className="text-sm text-accent hover:underline">Full pricing <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
      </Section>
    </SiteShell>
  );
}
