import { SketchUnderline } from "@/components/ui/sketch-underline";
import Image from "next/image";
import Link from "@/components/site/content-link";
import { ArrowRight, ArrowUpRight, Laptop, Link2, ScanSearch } from "lucide-react";
import { Section } from "@/components/site/page-parts";
import { product } from "@/lib/products";
import { TOOL_PRICING_PLANS, type ToolProductId, formatToolPrice } from "@/lib/plans";
import { newAssessmentUrl } from "@/lib/mypentest";
import { MYRECON_ANDROID_URL, MYRECON_URL } from "@/lib/site";

const cards: {
  id: ToolProductId;
  icon: typeof ScanSearch;
  category: string;
  question: string;
  description: string;
  color: string;
  border: string;
  tint: string;
  glow: string;
}[] = [
  { id: "mypentest", icon: ScanSearch, category: "FLAGSHIP · WEB & API SECURITY", question: "Built an app? See what needs attention.", description: "Our main automated penetration testing platform: verify your domain, run 56 checks, and review findings with evidence and suggested fixes.", color: "text-blue-300", border: "border-blue-400/20", tint: "bg-blue-400/[0.08]", glow: "bg-blue-500/10" },
  { id: "phishlens", icon: Link2, category: "PHISHING LINK & TRIAGE", question: "That link look a little off?", description: "Inspect suspicious links locally in your browser without opening the destination, or triage batches in the team workspace.", color: "text-emerald-300", border: "border-emerald-400/20", tint: "bg-emerald-400/[0.08]", glow: "bg-emerald-500/10" },
  { id: "endpointradar", icon: Laptop, category: "ENDPOINT DETECTION & POSTURE (EDR)", question: "Inspect Windows endpoints with open-source EDR.", description: "Check LOLBin processes mapped to MITRE ATT&CK, listening sockets, persistence, SHA-256 FIM, and Defender/firewall posture in the browser workspace.", color: "text-violet-300", border: "border-violet-400/20", tint: "bg-violet-400/[0.08]", glow: "bg-violet-500/10" },
  { id: "myrecon", icon: ScanSearch, category: "OSINT & DIGITAL FOOTPRINT", question: "Curious about your digital footprint?", description: "Explore public username leads, breach exposure, WHOIS, DNS, and IP context on the web or Android.", color: "text-cyan-300", border: "border-cyan-400/20", tint: "bg-cyan-400/[0.08]", glow: "bg-cyan-500/10" },
];

export function HomeProducts() {
  return (
    <Section labelledBy="products-title" className="border-t border-white/[0.05]">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Products · The BugSnaps toolkit</p>
          <h2 id="products-title" className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Four security tools, one unified suite.</h2>
          <SketchUnderline className="mt-2 h-7 w-40" />
          <p className="mt-4 max-w-xl text-[17px] leading-relaxed text-muted">Start with MyPentest as our flagship pentester, alongside PhishLens, EndpointRadar (EDR), and MyRecon—each with a 7-day free trial and local open-source tooling.</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/pricing" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-muted hover:text-foreground">Compare pricing &amp; bundle</Link>
          <Link href="/products" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-accent hover:underline">Explore all four products <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
        </div>
      </div>

      <ul className="mt-10 grid gap-4 sm:mt-12 md:grid-cols-2">
        {cards.map(({ id, icon: Icon, category, question, description, color, border, tint, glow }, index) => {
          const item = product(id);
          const plan = TOOL_PRICING_PLANS[id];
          const paidPriceUsd = formatToolPrice(plan.usdCents, "intl");
          const paidPriceInr = formatToolPrice(plan.inrPaise, "in");
          const cadenceUnit = plan.cadence === "monthly" ? "/mo" : " pack";
          return (
            <li key={id} className="flex">
              <article className={`card-hover relative flex w-full flex-col overflow-hidden rounded-[24px] border bg-surface p-6 sm:p-8 ${item.isMainTool ? "border-accent/35" : "border-white/[0.08]"}`}>
                <div aria-hidden="true" className={`pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full blur-3xl ${glow}`} />
                <div className="relative flex items-center gap-3">
                  {id === "myrecon" ? <Image src="/myrecon-logo.svg" alt="" width={48} height={48} className="h-12 w-12" /> : <span className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${border} ${tint} ${color}`}><Icon className="h-6 w-6" aria-hidden="true" /></span>}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-semibold tracking-tight">{item.name}</h3>
                      {item.isMainTool && (
                        <span className="rounded-full border border-accent/35 bg-accent/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-accent">
                          Main tool
                        </span>
                      )}
                    </div>
                    <p className={`mt-1 font-mono text-[10px] tracking-[0.15em] ${color}`}>{category}</p>
                  </div>
                  <span className="ml-auto font-mono text-xs text-muted-2">0{index + 1} / 04</span>
                </div>
                <h4 className="relative mt-7 max-w-md text-2xl font-semibold leading-tight tracking-tight">{question}</h4>
                <p className="relative mt-3 flex-1 text-[15px] leading-relaxed text-muted">{description}</p>
                <div className="relative mt-5 flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full border border-success/30 bg-success/10 px-2.5 py-0.5 font-mono text-success">
                    7-day free trial
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 font-mono text-muted">
                    Free entry · Paid from {paidPriceUsd}{cadenceUnit} ({paidPriceInr}{cadenceUnit})
                  </span>
                </div>
                <div className="relative mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
                  {id === "mypentest" ? (
                    <>
                      <a href={newAssessmentUrl()} className="site-button site-button-secondary min-h-12 px-5 text-sm">Start free scan <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
                      <Link href={item.href} className="inline-flex min-h-10 items-center text-sm font-medium text-accent hover:underline">Explore MyPentest</Link>
                    </>
                  ) : (
                    <Link href={item.href} className="site-button site-button-secondary min-h-12 px-5 text-sm">{item.cta} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
                  )}
                  {id === "myrecon" ? (
                    <>
                      <a href={MYRECON_URL} className="inline-flex min-h-10 items-center gap-1 text-sm text-muted hover:text-foreground">Website <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></a>
                      <a href={MYRECON_ANDROID_URL} className="inline-flex min-h-10 items-center gap-1 text-sm text-muted hover:text-foreground">Android app <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></a>
                    </>
                  ) : (
                    <Link href={item.openSourceHref ?? "/open-source"} className="inline-flex min-h-10 items-center text-sm text-muted hover:text-foreground">
                      {item.openSourceHref === "/open-source" ? "Open-source EDR" : "Community CLI"}
                    </Link>
                  )}
                </div>
              </article>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
