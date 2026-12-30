
import { Enrollment } from "./enrollment";
import { RadarDemo } from "./radar-demo";
import "@/components/home/suite.css";
import "./endpoint.css";
import { ProductReading } from "@/components/site/product-reading";
import type { Metadata } from "next";
import Link from "@/components/site/content-link";
import { ArrowRight, ArrowUpRight, Github, Laptop, Wifi, Network } from "lucide-react";
import { PcCheckSteps } from "@/components/endpointradar/pc-check-steps";
import { JsonLd, Section, SectionTitle, SiteShell, PageHeader } from "@/components/site/page-parts";
import { PageSummary } from "@/components/site/page-summary";
import { LocalProductVideo } from "@/components/site/local-product-video";
import { ToolFilms } from "@/components/site/tool-films";
import { ProductPricingStrip } from "@/components/pricing";
import { FREE_CHECKS_PER_MONTH, GUEST_CHECKS } from "@/lib/endpointradar/pc-check-limits";
import { TOOL_PRICING_PLANS } from "@/lib/plans";
import { visitorRegion } from "@/lib/region";
import { ORG_ID, absoluteUrl, faqJsonLd, howToJsonLd, pageMetadata, productJsonLd } from "@/lib/site";

const endpointRadarPath = "/endpointradar";
const endpointRadarUrl = absoluteUrl(endpointRadarPath);
const endpointRadarRepository = "https://github.com/4ryanwalia/EndpointRadar";
const endpointRadarId = `${endpointRadarUrl}#software`;

export const metadata: Metadata = pageMetadata({
  title: "Free Open-Source EDR Scanner for Windows | EndpointRadar",
  description: "Free open-source EDR scanner for Windows. Check running programs, open ports, startup items and Defender, or see which devices are on your Wi-Fi.",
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
    question: "How many PC checks are free?",
    answer: `The PC check in your browser works ${GUEST_CHECKS === 1 ? "once" : `${GUEST_CHECKS} times`} without an account and ${FREE_CHECKS_PER_MONTH} times a month with a free one. EndpointRadar Managed has no limit. The settings check, the command checker, the Wi-Fi checker and the open-source scanner are free with no limit.`,
  },
  {
    question: "Is the settings check safe to run?",
    answer: "It is one PowerShell file you can read before you run it. It reads Windows settings, saves a result file on your Desktop, and makes no changes and no network requests. It does not need administrator rights.",
  },
  {
    question: "Can I see who is connected to my Wi-Fi from my PC?",
    answer: "Use the free Wi-Fi device checker with your router’s connected client list. A Windows neighbor cache can give a partial view. Neither source can tell you who is using a device, and an old entry may already be offline.",
  },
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
  { n: "03", title: "Prioritize the work", body: "Filter MITRE ATT&CK process alerts, socket listeners, persistence entries, and Windows posture fixes." },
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
      <PageHeader
        tone="mint"
        crumbs={[{ name: "Products", path: "/products" }, { name: "EndpointRadar", path: "/endpointradar" }]}
        title="Know your PC. Know your Wi-Fi."
        lead="See what’s running on your Windows PC and which devices are on your Wi-Fi. Start free, without an account, and get steps to fix what’s wrong."
        aside={<RadarDemo/>}
      >
        <div className="flex flex-wrap gap-3">
          <a href="/endpointradar/scan" className="site-button site-button-primary min-h-13 px-6"><Laptop size={18} aria-hidden="true"/> Check my PC</a>
          <Link href="/wifi-device-checker" className="site-button site-button-secondary min-h-13 px-6"><Wifi size={18} aria-hidden="true"/> Check my Wi-Fi</Link>
        </div>
        <p className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[15px] font-medium">
          <a href={endpointRadarRepository} className="inline-flex items-center gap-2"><Github size={16} aria-hidden="true"/> Apache-2.0 source</a>
          <a href="/endpointradar-console/index.html" className="inline-flex items-center gap-2"><Network size={16} aria-hidden="true"/> Network console</a>
        </p>
      </PageHeader>
      <Section labelledBy="pick-a-check">
        <PageSummary className="mb-12">
          EndpointRadar is a set of free checks for Windows PCs and Wi-Fi, plus an open-source EDR scanner for IT teams. It shows what is running, what starts with Windows, which ports are open and whether Defender and the firewall are on. Each check is one look at one moment: it does not watch your PC or block attacks.
        </PageSummary>
        <h2 id="pick-a-check" className="text-3xl font-semibold tracking-tight sm:text-4xl">What do you want to check?</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            ["/endpointradar/scan","Something feels wrong","See what’s running, what starts with Windows and what’s open to your network. Paste one line, no install.",`In your browser · ${GUEST_CHECKS} check without an account, then ${FREE_CHECKS_PER_MONTH} a month free`],
            ["/suspicious-command-checker","I was told to paste a command","Fake “prove you’re human” pages do this. Check the command before you run it.","Free, no limit · works on a phone"],
            ["#check-my-pc","Is my PC set up safely?","Look at antivirus, firewall, updates, drive encryption and Remote Desktop.","Free, no limit · one small download"],
          ].map(([href,title,body,cost])=><a key={href} href={href} className="group flex flex-col rounded-2xl border border-white/10 bg-surface p-6 transition-colors ">
            <h3 className="flex items-start justify-between gap-3 text-lg font-semibold">{title}<ArrowRight size={18} aria-hidden="true" className="mt-1 flex-none text-teal-200 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"/></h3>
            <p className="mt-3 flex-1 text-[15px] leading-relaxed text-slate-300">{body}</p>
            <p className="mt-5 text-sm text-teal-200">{cost}</p>
          </a>)}
        </div>
      </Section>
      <Section id="check-my-pc" labelledBy="check-my-pc-title" className="border-t border-white/[0.07]">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 id="check-my-pc-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">Check your PC’s settings</h2>
            <p className="mt-4 leading-relaxed text-muted">It looks at antivirus, firewall, updates, drive encryption, permission prompts and Remote Desktop. Then it tells you what to change and where to click.</p>
            <p className="mt-4 text-sm leading-relaxed text-muted-2">It’s a one-time look at your settings. It doesn’t search for viruses or watch your PC.</p>
            <a href="/endpointradar/app?example=1" className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-teal-300 hover:underline">See an example result first <ArrowRight size={16} aria-hidden="true"/></a>
          </div>
          <div className="rounded-2xl border border-white/10 bg-surface p-6 sm:p-8">
            <PcCheckSteps lastStep={<><h3 className="font-semibold">Open your result</h3><p className="mt-1 text-sm leading-relaxed text-slate-300">Drop the file from your Desktop onto the results page. It’s read in your browser and isn’t uploaded.</p><a href="/endpointradar/app" className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-5 text-sm font-semibold hover:bg-white/[0.1]">Open the results page <ArrowRight size={16} aria-hidden="true"/></a></>}/>
          </div>
        </div>
      </Section>
      <Section labelledBy="endpoint-start" className="border-t border-white/[0.07]">
        <h2 id="endpoint-start" className="text-3xl font-semibold tracking-tight">Other checks</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {[
            ["/wifi-device-checker","Wi-Fi devices","See which devices your router lists, and compare two lists to spot a new one."],
            ["/open-source#edr-package","Deeper PC scan for IT teams","The open-source Python scanner also covers running programs, open ports and startup items. It needs Python."],
            ["#enrollment","PCs missing from your EDR","Compare your company’s device list with your EDR console to find PCs that aren’t protected."],
            ["/endpointradar-console/index.html","Saved network traffic","Look inside a saved PCAP or PCAPNG network capture. The file isn’t uploaded."],
          ].map(([href,title,body])=><a key={href} href={href} className="rounded-2xl border border-white/10 bg-surface p-6 ">
            <h3 className="flex items-center justify-between gap-2 font-semibold text-teal-200">{title}<ArrowUpRight size={18}/></h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">{body}</p>
          </a>)}
        </div>
        <p className="mt-6 text-sm leading-relaxed text-slate-400">These checks are free without an account. Only inspect devices and networks you own or manage. <a href="#endpointradar-pricing-title" className="text-teal-300">Compare Managed plans</a></p>
      </Section>
      <Section labelledBy="endpointradar-video-title" className="border-b border-white/[0.07]">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
          <div>
            <SectionTitle
              id="endpointradar-video-title"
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
      <ToolFilms
        group="endpointradar"
        className="border-b border-white/[0.07]"
        title="Three things worth checking on your PC."
        lead="A program that doesn't belong, a command a web page told you to paste, and a device on your Wi-Fi you don't know. Each one has a free check."
      />
      <Section id="enrollment" labelledBy="enrollment-title" className="border-b border-white/10">
        <p className="suite-kicker">Free inventory comparison</p>
        <h2 id="enrollment-title" className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight sm:text-4xl">Find PCs that are missing from your EDR</h2>
        <Enrollment/>
      </Section>
      <Section labelledBy="how-it-works">
        <p className="font-mono text-xs uppercase tracking-[.2em] text-blue-400">How it works</p>
        <h2 id="how-it-works" className="mt-4 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">From local EDR telemetry to a clearer next step.</h2>
        <ol className="mt-10 grid gap-4 md:grid-cols-3">{steps.map((step) => <li key={step.n} className="rounded-2xl border border-white/[.08] bg-surface p-6"><span className="font-mono text-xs text-blue-400">{step.n}</span><h3 className="mt-5 text-lg font-semibold">{step.title}</h3><p className="mt-3 text-sm leading-relaxed text-muted">{step.body}</p></li>)}</ol>
      </Section>
      <Section labelledBy="coverage" className="border-t border-white/[.07]">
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
            <Link href="/compare/windows-edr-posture-tools" className="mt-3 block text-sm font-medium text-teal-300 hover:underline">Compare EndpointRadar vs Wazuh, Fibratus, osquery &amp; Sysmon →</Link>
          </div>
        </div>
      </Section>
      <Section labelledBy="endpointradar-pricing-title" className="border-t border-white/[.07]">
        <SectionTitle
          id="endpointradar-pricing-title"
          title="Free checks, and a plan with no limit."
          lead="Start free. EndpointRadar Managed takes the limit off PC checks and adds a shared workspace (beta) for several PCs. The first 3 days are free."
          className="mb-8"
        />
        <ProductPricingStrip productId="endpointradar" region={region} allowRegionToggle={true} headingLevel="h3" />
      </Section>
      <Section labelledBy="free-workspace" className="border-t border-white/[.07]">
        <div className="flex flex-col gap-8 rounded-3xl border border-blue-400/20 bg-blue-500/[.06] p-8 sm:p-10 lg:flex-row lg:items-center lg:justify-between"><div className="max-w-2xl"><p className="font-mono text-xs uppercase tracking-[.2em] text-blue-400">Free workspace</p><h2 id="free-workspace" className="mt-4 text-3xl font-semibold tracking-tight">Review your devices together.</h2><p className="mt-4 text-sm leading-relaxed text-muted">Import up to 100 scan records, compare dated results and print a client report. Data stays in the current browser tab. Scheduled scans, alerts and client accounts are not available in this workspace.</p></div><a href="/endpointradar/app" className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-white">Open free workspace <ArrowRight className="h-4 w-4" aria-hidden="true" /></a></div>
      </Section>
      {managedReady && <Section labelledBy="managed-workspace" className="border-t border-white/[.07]">
        <div className="max-w-3xl"><p className="font-mono text-xs uppercase tracking-[.2em] text-blue-400">Managed workspace · beta</p><h2 id="managed-workspace" className="mt-4 text-3xl font-semibold tracking-tight">Keep client device reviews together.</h2><p className="mt-4 leading-relaxed text-muted">Enroll Windows devices, set scan schedules, review posture changes and missing-report alerts, confirm checks on retest, and download client PDFs with changes since the last completed review. Each client has separate membership and administrator controls.</p><p className="mt-3 text-sm leading-relaxed text-muted-2">Beta: scheduled scans did not start on their own on the PC we tested, so don’t rely on them yet. Scans you start yourself work. You need a verified account, and a small Windows helper that runs while its user is signed in.</p><a href="/endpointradar/managed" className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-white">Open managed dashboard <ArrowRight className="h-4 w-4" /></a></div>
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
        <SectionTitle id="faq-title" title="Questions about EndpointRadar." />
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
