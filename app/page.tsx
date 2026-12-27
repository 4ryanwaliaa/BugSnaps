import type { Metadata } from "next";
import Link from "@/components/site/content-link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { JsonLd, Section, SectionTitle, SiteShell } from "@/components/site/page-parts";
import { ScanForm } from "@/components/mypentest/scan-form";
import { FilmFeature } from "@/components/site/tool-films";
import { TutorialVideo } from "@/components/site/tutorial-video";
import { Github, Laptop, Link2, Mail, ShieldCheck, Wifi } from "lucide-react";
import { SuiteCore } from "@/components/home/suite-core";
import { ProductLibrary } from "@/components/home/product-library";
import { HomeResearch } from "@/components/home/research";
import "@/components/home/suite.css";
import { LegacyHashRedirect } from "@/components/home/legacy-hash-redirect";
import { ToolPriceList } from "@/components/pricing";
import { absoluteUrl, MYOSINT_ANDROID_PAGE, pageMetadata } from "@/lib/site";
import { recentAdvisoryPosts } from "@/lib/articles/recent-advisories";

export const metadata: Metadata = pageMetadata({
  title: "Website Security Testing & Free Pentest Scan | BugSnaps",
  absoluteTitle: true,
  description:
    "Check your website's security free, then run a pentest scan that shows the evidence and the fix. Also: PC, Wi-Fi, phishing link and email breach checks.",
  path: "/",
});

const CARD =
  "group flex flex-col rounded-2xl border border-white/[0.08] bg-surface p-6 transition-[border-color,background-color,transform] duration-200 hover:-translate-y-0.5 hover:border-accent/40 hover:bg-white/[0.03] motion-reduce:hover:translate-y-0";

/** A card that links to a tool or guide, with an arrow that nudges on hover. */
function LinkCard({ path, title, text }: { path: string; title: string; text: string }) {
  return (
    <Link href={path} className={CARD}>
      <div className="flex items-start justify-between gap-4">
        <h3 className="font-semibold tracking-tight">{title}</h3>
        <ArrowUpRight
          className="mt-0.5 h-4 w-4 shrink-0 text-muted-2 transition-[color,transform] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
          aria-hidden="true"
        />
      </div>
      <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
    </Link>
  );
}

export default function Home() {
  return (
    <SiteShell>
      <LegacyHashRedirect />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "ItemList", name: "BugSnaps security products",
        itemListElement: [["MyPentest","/mypentest"],["EndpointRadar","/endpointradar"],["PhishLens","/phishing-detector"],["MyOSINT","/myrecon"],["MyRecon",MYOSINT_ANDROID_PAGE],["Email Breach Check","/email-breach-check"]]
          .map(([name,path],i)=>({"@type":"ListItem",position:i+1,name,url:absoluteUrl(path)}))
      }} />
      <section className="suite-hero">
        <div className="suite-width suite-intro">
          <div>
            <p className="suite-kicker">BugSnaps security suite</p>
            <h1>Find security holes<br/><span>in your website.</span></h1>
            <p data-ai-summary="lead" className="suite-sub">Type its address to get a security grade and a list of what to fix. Free, and no account needed.</p>
            <ScanForm mode="instant" className="suite-scan" />
            <div className="suite-paths">
              <p id="other-checks">Or check something else</p>
              <ul aria-labelledby="other-checks">
                <li><a href="/endpointradar/scan"><Laptop size={16} aria-hidden="true"/> My Windows PC</a></li>
                <li><Link href="/phishing-detector"><Link2 size={16} aria-hidden="true"/> A suspicious link</Link></li>
                <li><Link href="/email-breach-check"><Mail size={16} aria-hidden="true"/> My email</Link></li>
                <li><Link href="/wifi-device-checker"><Wifi size={16} aria-hidden="true"/> My Wi-Fi</Link></li>
              </ul>
            </div>
            <div className="suite-trust">
              <Link href="/open-source"><Github size={16}/> Open-source editions</Link>
              <Link href="/security-readiness"><ShieldCheck size={16}/> Trust center</Link>
            </div>
          </div>
          <SuiteCore/>
        </div>
      </section>
      <ProductLibrary/>
      <Section labelledBy="crew-film-title" className="border-t border-white/5">
        <FilmFeature film="bs1" titleId="crew-film-title" placement="home" title="Meet the tools in 25 seconds.">
          <p>One film for all of them: what looks after your website, your PC and Wi-Fi, the links you get, and what the public web shows about you.</p>
        </FilmFeature>
      </Section>
      <Section labelledBy="suite-bundle-title" className="border-t border-white/5 bg-surface/30">
        <SectionTitle
          id="suite-bundle-title"
          eyebrow="Pricing"
          title="Start free. Upgrade one product at a time."
          lead="Your first MyPentest scan is free. After that, pay once for 2 full scans or go monthly. Monthly plans start with a 3-day free trial, in US$ or ₹. MyOSINT has separate plans."
          className="mb-10"
        />
        <ToolPriceList region="intl" />
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
          <Link href="/pricing" className="inline-flex items-center gap-1.5 font-medium text-accent hover:underline">
            View per-tool pricing &amp; 3-day trials <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link href="/small-business-cybersecurity-tools" className="font-medium text-blue-300">Small business security cost calculator</Link>
          <Link href="/solutions" className="inline-flex items-center gap-1.5 font-medium text-accent hover:underline">
            Browse all security solutions <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link href="/open-source" className="font-medium text-muted hover:text-foreground">
            Open-source EndpointRadar EDR
          </Link>
          <Link href="/community" className="font-medium text-muted hover:text-foreground">
            Community editions &amp; contributing
          </Link>
        </div>
      </Section>

      {/* World-Ready Security & Trust Banner */}
      <Section labelledBy="world-ready-trust-title" className="border-t border-white/5">
        <div className="rounded-2xl border border-white/[0.08] bg-gradient-to-r from-primary/[0.08] via-surface to-coral/[0.05] p-8 sm:p-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-[12px] font-medium uppercase tracking-[0.2em] text-coral">
                Trust &amp; methodology
              </p>
              <h2 id="world-ready-trust-title" className="mt-3 text-2xl font-semibold tracking-tight text-balance text-foreground sm:text-3xl">
                Know exactly what a scan covers before you rely on it.
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">
                We publish how MyPentest is tested, what it can and can&apos;t find, and when you need a human pentester instead. Read it, then decide.
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
              <Link
                href="/security-readiness"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent"
              >
                Visit the Trust Center <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
              <Link
                href="/benchmarks"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-5 py-3 text-sm font-medium text-foreground transition-colors hover:border-white/20 hover:bg-white/[0.08]"
              >
                Benchmark methodology
              </Link>
            </div>
          </div>
        </div>
      </Section>

      <Section labelledBy="choose-security-check" className="border-t border-white/5">
        <SectionTitle id="choose-security-check" eyebrow="Free tools" title="Check a site before launch." />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { path: "/free-website-security-check", title: "Free website security check", text: "Review HTTPS, cookies and domain settings without creating an account." },
            { path: "/security-headers-checker", title: "Security headers checker", text: "See how your site handles framing, scripts and referrers." },
            { path: "/ssl-certificate-checker", title: "SSL certificate checker", text: "Check certificate expiration, hostname and the chain of trust." },
            { path: "/spf-dmarc-checker", title: "SPF and DMARC checker", text: "Look for gaps in the records that protect your email domain." },
            { path: "/mypentest/example-report", title: "Example pentest report", text: "See how a finding connects to evidence and a specific fix." },
            { path: "/mypentest/how-to-use", title: "MyPentest video tutorial", text: "Walk through proving a site is yours and your first website security test." },
          ].map(item=><LinkCard key={item.path} {...item}/>)}
        </div>
        <Link href="/free-tools" className="mt-6 inline-flex items-center gap-2 text-blue-300">All free tools <ArrowRight size={16}/></Link>
      </Section>
      <TutorialVideo />
      <HomeResearch />
      <Section labelledBy="security-resources-title" className="border-t border-white/5">
        <SectionTitle
          id="security-resources-title"
          eyebrow="Free resources"
          title="Plan your security assessment."
          lead="Understand what to test, choose a workflow for your application, and compare the tools that fit your scope."
        />
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { path: "/guides/api-security-test-cases", title: "API security test cases", text: "Download a CSV matrix for ownership, roles and tenant boundaries." },
            { path: "/guides/pentest-report-template", title: "Free pentest report template", text: "Track evidence, remediation and retest outcomes in a reusable CSV." },
            { path: "/blog/bola-idor-vulnerability-prevention-guide", title: "BOLA vs IDOR explained", text: "Understand object authorization failures and how to verify a fix." },
            { path: "/guides", title: "Practical security guides", text: "Access control, APIs, sessions, evidence and remediation." },
            { path: "/use-cases", title: "Workflows for your application", text: "SaaS, ecommerce, multi-tenant apps and release validation." },
            { path: "/alternatives", title: "Choose a testing tool", text: "Sourced alternatives with strengths and operating trade-offs." },
          ].map((item) => <LinkCard key={item.path} {...item} />)}
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href="/resources" className="group inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline">
            All security resources <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
          <Link href="/website-security-checklist" className="text-sm font-medium text-accent hover:underline">
            Website security checklist before launch
          </Link>
        </div>
      </Section>
      <Section labelledBy="advisory-guides-title" className="border-t border-white/5">
        <SectionTitle
          id="advisory-guides-title"
          eyebrow="Vulnerability briefings"
          title="Check what the security headlines mean for your site."
          lead="Understand affected software, verify deployed patches and use a scoped scan to review supported security checks."
        />
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {recentAdvisoryPosts.map((article) => (
            <Link key={article.slug} href={`/blog/${article.slug}`} prefetch={false} className={CARD}>
              <h3 className="text-lg font-semibold tracking-tight">{article.title}</h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{article.description}</p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-accent">
                Read the guide <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
        <Link href="/vulnerability-guides" prefetch={false} className="group mt-8 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline">
          Explore the React2Shell and framework vulnerability guide collection
          <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      </Section>

    </SiteShell>
  );
}
