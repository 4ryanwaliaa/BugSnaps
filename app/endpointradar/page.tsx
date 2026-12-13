
import { SketchUnderline } from "@/components/ui/sketch-underline";
import { ProductReading } from "@/components/site/product-reading";
import type { Metadata } from "next";
import Link from "@/components/site/content-link";
import { ArrowRight, ArrowUpRight, FileJson, Laptop, LockKeyhole, Radar, ShieldCheck } from "lucide-react";
import { Breadcrumbs, JsonLd, Section, SectionTitle, SiteShell } from "@/components/site/page-parts";
import { LocalProductVideo } from "@/components/site/local-product-video";
import { ProductPricingStrip } from "@/components/pricing";
import { TOOL_PRICING_PLANS } from "@/lib/plans";
import { visitorRegion } from "@/lib/region";
import { ORG_ID, absoluteUrl, faqJsonLd, howToJsonLd, pageMetadata, productJsonLd } from "@/lib/site";

const endpointRadarPath = "/endpointradar";
const endpointRadarUrl = absoluteUrl(endpointRadarPath);
const endpointRadarRepository = "https://github.com/4ryanwalia/EndpointRadar";
const endpointRadarId = `${endpointRadarUrl}#software`;

export const metadata: Metadata = pageMetadata({
  title: "EndpointRadar (EDR) | Windows EDR & Posture Tool",
  description: "Run EndpointRadar (EDR) locally or over WinRM. Inspect LOLBin processes, sockets, persistence, FIM, and Defender/firewall posture with a 7-day trial.",
  path: endpointRadarPath,
});

const endpointRadarProductOffers = TOOL_PRICING_PLANS.endpointradar.tiers.flatMap((tier) => [
  {
    name: `${tier.name} (USD)`,
    price: (tier.usdCents / 100).toFixed(tier.usdCents === 0 ? 0 : 2),
    priceCurrency: "USD",
    description: tier.trialScope,
    url: tier.ctaHref,
  },
  {
    name: `${tier.name} (INR)`,
    price: String(tier.inrPaise / 100),
    priceCurrency: "INR",
    description: tier.trialScope,
    url: tier.ctaHref,
  },
]);

const endpointRadarOffers = endpointRadarProductOffers.map(({ name, price, priceCurrency }) => ({
  "@type": "Offer",
  name,
  price,
  priceCurrency,
}));

const endpointRadarJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": endpointRadarId,
      name: "EndpointRadar (EDR)",
      applicationCategory: "SecurityApplication",
      operatingSystem: "Windows, Linux, macOS, Web",
      url: endpointRadarUrl,
      description: "Open-source EndpointRadar (EDR) telemetry and Windows endpoint posture tool with LOLBin rules, socket-to-PID mapping, persistence audit, SHA-256 FIM, and a browser workspace.",
      publisher: { "@id": ORG_ID },
      offers: endpointRadarOffers,
    },
    {
      "@type": "SoftwareSourceCode",
      "@id": `${endpointRadarUrl}#scanner-source`,
      name: "EndpointRadar (EDR) Python scanner source code",
      codeRepository: endpointRadarRepository,
      targetProduct: { "@id": endpointRadarId },
    },
  ],
};

const faqs = [
  {
    question: "Is EndpointRadar (EDR) free and open source?",
    answer: "Yes. The Apache-2.0 open-source Python 3.9+ EndpointRadar EDR package runs locally from open-source/endpointradar-edr/ with zero mandatory dependencies, and the browser workspace imports up to 100 JSON scan records free without an account.",
  },
  {
    question: "How does agentless WinRM EDR collection work?",
    answer: "For an authorized remote Windows host, EndpointRadar can stage a temporary collector over WinRM and retrieve a point-in-time JSON report when WinRM, credentials, and Python are available on the target.",
  },
  {
    question: "What EDR telemetry does EndpointRadar inspect?",
    answer: "EndpointRadar (EDR) evaluates running processes against deterministic LOLBin rules mapped to MITRE ATT&CK, maps listening TCP and UDP sockets to process IDs, audits startup and scheduled persistence, checks SHA-256 file integrity baselines, and inspects Windows Defender, firewall, and patch posture. Because it runs as a point-in-time user-space or WinRM collector rather than a continuous kernel-mode driver, teams needing 24/7 kernel isolation can pair it with platform controls.",
  },
];

const steps = [
  { n: "01", title: "Run local EDR telemetry", body: "Execute open-source/endpointradar-edr/ locally or over WinRM on a host you are authorized to inspect." },
  { n: "02", title: "Open the report", body: "Import the workspace JSON into the browser workspace or export SARIF 2.1.0 for code and security workflows." },
  { n: "03", title: "Prioritise the work", body: "Filter MITRE ATT&CK process alerts, socket listeners, persistence entries, and Windows posture fixes." },
];

const endpointRadarHowTo = howToJsonLd({
  name: "How to Run EndpointRadar (EDR) Telemetry on Windows",
  description: "Collect local or WinRM Windows EDR telemetry, import the JSON report into the browser workspace, and prioritize endpoint posture fixes.",
  path: endpointRadarPath,
  steps: steps.map((step) => ({
    name: step.title,
    text: step.body,
    url: "#how-it-works",
  })),
});

const endpointRadarProduct = productJsonLd({
  name: "EndpointRadar (EDR)",
  description:
    "Open-source Windows EDR telemetry and endpoint posture scanner with a free browser workspace and an optional Managed workspace (beta).",
  path: endpointRadarPath,
  category: "Security Software",
  sku: "bugsnaps-endpointradar",
  offers: endpointRadarProductOffers,
});

export default async function EndpointRadarPage({
  searchParams,
}: {
  searchParams?: Promise<{ region?: string }>;
}) {
  const params = searchParams ? await searchParams : undefined;
  const region = await visitorRegion(params?.region);
  const managedReady = process.env.ENDPOINTRADAR_DATABASE_LOCKED === "true";
  return (
    <SiteShell>
      <JsonLd data={endpointRadarJsonLd} />
      <JsonLd data={endpointRadarProduct} />
      <JsonLd data={endpointRadarHowTo} />
      <JsonLd data={faqJsonLd(faqs)} />
      <div className="relative overflow-hidden border-b border-white/[0.07]">
        <div aria-hidden="true" className="dot-grid absolute inset-0" />
        <div aria-hidden="true" className="absolute -top-28 right-0 h-96 w-96 rounded-full bg-blue-600/15 blur-[120px]" />
        <div className="relative mx-auto grid max-w-6xl gap-12 px-6 pt-28 pb-20 sm:pt-36 lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:px-8">
          <div>
            <Breadcrumbs items={[{ name: "Products", path: "/products" }, { name: "EndpointRadar (EDR)", path: "/endpointradar" }]} />
            <p className="mt-8 flex items-center gap-2 font-mono text-xs uppercase tracking-[.2em] text-blue-400"><Radar className="h-4 w-4" aria-hidden="true" /> EndpointRadar (EDR) · by BugSnaps</p>
            <h1 className="mt-5 max-w-2xl text-4xl font-semibold leading-[1.08] tracking-tight sm:text-6xl">Windows EDR, network inventory and endpoint posture.</h1>
              <SketchUnderline className="mt-3 h-8 w-48" />
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">Run open-source Windows EDR telemetry locally or over WinRM, review a device map or saved packet capture privately in your browser, and inspect LOLBin processes, sockets, persistence and Defender posture.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="/endpointradar-console/index.html" className="inline-flex h-12 items-center rounded-full bg-teal-300 px-6 text-sm font-semibold text-zinc-950 hover:bg-teal-200">Open network console</a>
              <a href="/endpointradar/app" className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-white hover:bg-blue-500">Open free workspace <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
              {managedReady && <a href="/endpointradar/managed" className="inline-flex h-12 items-center gap-2 rounded-full border border-blue-400/30 px-6 text-sm font-semibold text-blue-200 hover:bg-blue-500/10">Manage clients <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>}
              <Link href="/open-source#edr-package" className="inline-flex h-12 items-center gap-2 rounded-full border border-white/15 px-6 text-sm font-medium hover:bg-white/5">Open-source EDR package <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
              <a href={endpointRadarRepository} className="inline-flex h-12 items-center gap-2 rounded-full border border-white/15 px-6 text-sm font-medium hover:bg-white/5">GitHub source <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></a>
            </div>
            <p className="mt-5 text-sm leading-relaxed text-muted-2">Apache-2.0 Python 3.9+ EDR package · Free browser workspace · 7-day Managed trial</p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-[#11151c] p-5 shadow-2xl shadow-black/30 sm:p-7" aria-label="Illustration of an EndpointRadar EDR report">
            <div className="flex items-center justify-between border-b border-white/10 pb-5"><div><p className="font-mono text-[11px] uppercase tracking-[.18em] text-blue-400">EDR &amp; posture overview</p><p className="mt-2 text-lg font-semibold">Your endpoint, in focus</p></div><Radar className="h-9 w-9 text-blue-400" aria-hidden="true" /></div>
            <div className="mt-6 grid grid-cols-2 gap-3"><div className="rounded-2xl border border-blue-400/15 bg-blue-400/[.06] p-5"><ShieldCheck className="h-5 w-5 text-blue-400" aria-hidden="true" /><p className="mt-5 text-sm font-medium">EDR telemetry</p><p className="mt-1 text-xs leading-relaxed text-muted">LOLBins, sockets &amp; persistence</p></div><div className="rounded-2xl border border-white/10 bg-white/[.025] p-5"><FileJson className="h-5 w-5 text-emerald-400" aria-hidden="true" /><p className="mt-5 text-sm font-medium">Workspace &amp; SARIF</p><p className="mt-1 text-xs leading-relaxed text-muted">Evidence, FIM &amp; remediation</p></div></div>
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-white/10 px-4 py-4 text-sm text-muted"><LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" /> Collect locally or over WinRM. Review JSON and SARIF reports in your browser.</div>
          </div>
        </div>
      </div>
      <Section labelledBy="endpointradar-video-title" className="border-b border-white/[0.07] bg-surface/40">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
          <div>
            <SectionTitle
              id="endpointradar-video-title"
              eyebrow="Product walkthrough"
              title="See EndpointRadar (EDR) in action."
              lead="Watch the 43-second walkthrough of local and WinRM endpoint checks, risk scoring, and browser workspace filtering."
            />
            <div className="mt-6 flex flex-wrap gap-4 text-sm font-medium">
              <Link href="/open-source" className="text-blue-400 hover:underline">
                Inspect Apache-2.0 Python EDR source
              </Link>
              <Link href="/community" className="text-muted hover:text-foreground">
                Community rules &amp; tests
              </Link>
            </div>
          </div>
          <LocalProductVideo productId="endpointradar" />
        </div>
      </Section>
      <Section labelledBy="how-it-works">
        <p className="font-mono text-xs uppercase tracking-[.2em] text-blue-400">How it works</p>
        <h2 id="how-it-works" className="mt-4 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">From local EDR telemetry to a clearer next step.</h2>
        <ol className="mt-10 grid gap-4 md:grid-cols-3">{steps.map((step) => <li key={step.n} className="rounded-2xl border border-white/[.08] bg-surface p-6"><span className="font-mono text-xs text-blue-400">{step.n}</span><h3 className="mt-5 text-lg font-semibold">{step.title}</h3><p className="mt-3 text-sm leading-relaxed text-muted">{step.body}</p></li>)}</ol>
      </Section>
      <Section labelledBy="coverage" className="border-t border-white/[.07] bg-surface/40">
        <div className="grid gap-10 lg:grid-cols-2"><div><p className="font-mono text-xs uppercase tracking-[.2em] text-blue-400">EDR telemetry &amp; posture</p><h2 id="coverage" className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">The checks that make a difference.</h2><p className="mt-5 max-w-lg leading-relaxed text-muted">The local collector inspects running processes against MITRE ATT&CK LOLBin rules, maps listening TCP/UDP sockets to PIDs, audits startup persistence, checks SHA-256 file integrity baselines, and examines antivirus, firewall profiles, patching, and installed software. Visibility depends on permissions and is reported explicitly in warnings.</p></div><div className="rounded-2xl border border-white/10 bg-background p-7"><Laptop className="h-6 w-6 text-blue-400" aria-hidden="true" /><h3 className="mt-5 text-lg font-semibold">Point-in-time user-space EDR telemetry</h3><p className="mt-3 text-sm leading-relaxed text-muted">EndpointRadar (EDR) runs as an Apache-2.0 point-in-time user-space or WinRM collector rather than installing a continuous kernel driver. The browser workspace reads exported JSON snapshots; it never touches your device directly.</p><div className="mt-5 flex flex-wrap gap-4"><Link href="/open-source#edr-package" className="inline-flex items-center gap-2 text-sm font-medium text-blue-400 hover:underline">Run open-source EDR locally <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link><a href="https://github.com/4ryanwalia/EndpointRadar#readme" className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-foreground">GitHub documentation <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></a></div></div></div>
      </Section>
      <Section labelledBy="agentless-edr" className="border-t border-white/[.07]">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <p className="font-mono text-xs uppercase tracking-[.2em] text-blue-400">Agentless WinRM collection</p>
            <h2 id="agentless-edr" className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Inspect an endpoint without a permanent agent.</h2>
            <p className="mt-5 leading-relaxed text-muted">For an authorized remote Windows host, EndpointRadar can stage a temporary collector over WinRM and retrieve a point-in-time JSON report without installing a persistent agent. Remote collection requires configured WinRM, credentials, Python on the target, and remote dependencies.</p>
            <a href="https://github.com/4ryanwalia/EndpointRadar#remote-scanning-over-winrm" className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-blue-400 hover:underline">See remote scanning requirements <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></a>
          </div>
          <div className="rounded-2xl border border-white/10 bg-surface p-7">
            <h3 className="text-lg font-semibold">Point-in-time EDR vs. continuous kernel drivers</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted">EndpointRadar (EDR) gives teams deterministic LOLBin detection, socket-to-PID visibility, persistence auditing, SHA-256 FIM, and host posture in one open-source tool without kernel-mode hooks. Pair it with platform isolation controls when 24/7 kernel blocking is required.</p>
            <Link href="/guides/free-agentless-edr-vs-windows-security-assessment" className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-blue-400 hover:underline">Compare agentless EDR and Windows assessments <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </div>
        </div>
      </Section>
      <Section labelledBy="endpointradar-pricing-title" className="border-t border-white/[.07] bg-surface/40">
        <SectionTitle
          id="endpointradar-pricing-title"
          eyebrow="Pricing & 7-day trial"
          title="Open-source CLI free, Managed with a 7-day trial."
          lead="Run the Apache-2.0 Python EDR package and browser workspace free. EndpointRadar Managed (beta) gives you a shared workspace your enrolled devices upload scans to: ₹399 / US$3.99 a month or ₹2,999 / US$29.99 a year, after a 7-day free trial."
          className="mb-8"
        />
        <ProductPricingStrip productId="endpointradar" region={region} allowRegionToggle={true} headingLevel="h3" />
      </Section>
      <Section labelledBy="free-workspace" className="border-t border-white/[.07]">
        <div className="flex flex-col gap-8 rounded-3xl border border-blue-400/20 bg-blue-500/[.06] p-8 sm:p-10 lg:flex-row lg:items-center lg:justify-between"><div className="max-w-2xl"><p className="font-mono text-xs uppercase tracking-[.2em] text-blue-400">Free workspace</p><h2 id="free-workspace" className="mt-4 text-3xl font-semibold tracking-tight">Review your devices together.</h2><p className="mt-4 text-sm leading-relaxed text-muted">Import up to 100 scan records, compare dated results and print a client report. Data stays in the current browser tab. Scheduled scans, alerts and client accounts are not available in this workspace.</p></div><a href="/endpointradar/app" className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold hover:bg-blue-500">Open free workspace <ArrowRight className="h-4 w-4" aria-hidden="true" /></a></div>
      </Section>
      {managedReady && <Section labelledBy="managed-workspace" className="border-t border-white/[.07] bg-surface/40">
        <div className="max-w-3xl"><p className="font-mono text-xs uppercase tracking-[.2em] text-blue-400">Managed workspace · beta</p><h2 id="managed-workspace" className="mt-4 text-3xl font-semibold tracking-tight">Keep client device reviews together.</h2><p className="mt-4 leading-relaxed text-muted">Enroll Windows devices, set scan schedules, review posture changes and missing-report alerts, confirm checks on retest, and download client PDFs with changes since the last completed review. Each client has separate membership and administrator controls.</p><p className="mt-3 text-sm leading-relaxed text-muted-2">Beta: automatic Windows task startup remains unresolved on the tested device. Scheduled scans and scheduled retests are not yet verified for production monitoring; use manual reviews until automatic reporting is confirmed on each device. Requires a verified account and an enrolled Windows helper, which runs while its installing user is signed in. Alerts appear in the dashboard.</p><a href="/endpointradar/managed" className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold hover:bg-blue-500">Open managed dashboard <ArrowRight className="h-4 w-4" /></a></div>
      </Section>}
      <Section labelledBy="endpoint-guides" className="border-t border-white/[.07]">
        <h2 id="endpoint-guides" className="text-2xl font-semibold tracking-tight">Put endpoint findings in context.</h2>
        <p className="mt-4 max-w-2xl leading-relaxed text-muted">Learn how to review Windows security posture, understand exposure, prioritize findings and verify changes.</p>
        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-blue-400">
          <li><Link href="/guides/windows-security-protection-history" className="hover:underline">Review Windows Security Protection History</Link></li>
          <li><Link href="/guides/windows-smartscreen-warning-review" className="hover:underline">Understand a SmartScreen warning</Link></li>
          <li><Link href="/guides/windows-security-event-1102-review" className="hover:underline">Review Windows Event ID 1102</Link></li>
        </ul>
        <Link href="/guides#endpoint-security" className="mt-5 inline-flex text-sm font-medium text-blue-400 hover:underline">Explore Windows endpoint guides <ArrowRight className="ml-2 h-4 w-4" /></Link>
      </Section>
      <Section labelledBy="faq-title" id="faq" className="border-t border-white/[.07]">
        <SectionTitle id="faq-title" eyebrow="FAQ" title="Questions about EndpointRadar." />
        <div className="mt-8 max-w-3xl divide-y divide-white/[0.06] rounded-2xl border border-white/[0.07] bg-surface">
          {faqs.map((faq) => (
            <details key={faq.question} className="group px-6 py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-medium">
                <h3>{faq.question}</h3>
                <span aria-hidden="true" className="text-muted transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">{faq.answer}</p>
            </details>
          ))}
        </div>
      </Section>
      <ProductReading productId="endpointradar" />
    </SiteShell>
  );
}
