import type { Metadata } from "next";
import Link from "@/components/site/content-link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { JsonLd, Section, SectionTitle, SiteShell } from "@/components/site/page-parts";
import { ScanForm } from "@/components/mypentest/scan-form";
import { FilmFeature } from "@/components/site/tool-films";
import { TutorialVideo } from "@/components/site/tutorial-video";
import { Laptop, Link2, Mail, Wifi } from "lucide-react";
import { Bug } from "@/components/home/bugs";
import { UNSEEN_FLAWS } from "@/lib/benchmark-results";
import { BugHunt } from "@/components/home/bug-hunt";
import { HuntPath } from "@/components/home/hunt-path";
import { ProductLibrary } from "@/components/home/product-library";
import { HomeResearch } from "@/components/home/research";
import "@/components/home/suite.css";
import "@/components/home/hunt.css";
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

const BUG_KINDS = ["beetle", "spider", "ladybird", "ant", "tick", "moth"] as const;
const CAUGHT = UNSEEN_FLAWS.filter(([, , now]) => now).length;

const CARD =
  "group flex flex-col rounded-2xl border-2 border-white/15 p-6 transition-[border-color,background-color] duration-200 hover:border-[#ffd02e] hover:bg-surface";

/** A card that links to a tool or guide, with an arrow that nudges on hover. */
function LinkCard({ path, title, text }: { path: string; title: string; text: string }) {
  return (
    <Link href={path} className={CARD}>
      <div className="flex items-start justify-between gap-4">
        <h3 className="font-semibold tracking-tight">{title}</h3>
        <ArrowUpRight
          className="mt-0.5 h-4 w-4 shrink-0 text-muted-2 transition-[color,transform] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#ffd02e]"
          aria-hidden="true"
        />
      </div>
      <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
    </Link>
  );
}

export default function Home() {
  return (
    <SiteShell flip>
      <LegacyHashRedirect />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "ItemList", name: "BugSnaps security products",
        itemListElement: [["MyPentest","/mypentest"],["EndpointRadar","/endpointradar"],["PhishLens","/phishing-detector"],["MyOSINT","/myrecon"],["MyRecon",MYOSINT_ANDROID_PAGE],["Email Breach Check","/email-breach-check"]]
          .map(([name,path],i)=>({"@type":"ListItem",position:i+1,name,url:absoluteUrl(path)}))
      }} />
      <section className="own-look hunt-hero">
        <div className="suite-width hunt-hero-grid">
          <div>
            <h1>Find the bugs in your website <mark>before hackers do.</mark></h1>
            <p data-ai-summary="lead" className="hunt-sub">Type its address to get a security grade and a list of what to fix. Free, and no account needed.</p>
            <ScanForm mode="instant" className="hunt-scan" />
            <div className="hunt-also">
              <p id="other-checks">Or check something else</p>
              <ul aria-labelledby="other-checks">
                <li><a href="/endpointradar/scan"><Laptop size={16} aria-hidden="true"/> My Windows PC</a></li>
                <li><Link href="/phishing-detector"><Link2 size={16} aria-hidden="true"/> A strange link</Link></li>
                <li><Link href="/email-breach-check"><Mail size={16} aria-hidden="true"/> My email</Link></li>
                <li><Link href="/wifi-device-checker"><Wifi size={16} aria-hidden="true"/> My Wi-Fi</Link></li>
              </ul>
            </div>
          </div>
          <BugHunt/>
        </div>
      </section>
      <section className="own-look hunt-steps" aria-labelledby="hunt-steps-title">
        <div className="suite-width">
          <h2 id="hunt-steps-title">From an address to a fixed website in four steps.</h2>
          <HuntPath/>
        </div>
      </section>
      <ProductLibrary/>
      <Section labelledBy="crew-film-title" className="border-t border-white/5">
        <FilmFeature film="bs1" titleId="crew-film-title" placement="home" title="Meet the tools in 25 seconds.">
          <p>One film for all of them: what looks after your website, your PC and Wi-Fi, the links you get, and what the public web shows about you.</p>
        </FilmFeature>
      </Section>
      <Section labelledBy="suite-bundle-title" className="border-t border-white/5">
        <SectionTitle
          id="suite-bundle-title"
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

      <section className="own-look hunt-test" aria-labelledby="hunt-test-title">
        <div className="suite-width">
          <h2 id="hunt-test-title">We hid 24 bugs from our own scanner. It caught {CAUGHT}.</h2>
          <p>
            Each bug sat on its own test website that the scanner had never seen. It didn&apos;t report
            any of them once we had repaired the sites. The ones that got away are listed too, because you should know what a scan can miss.
          </p>
          <ul aria-hidden="true">
            {UNSEEN_FLAWS.map(([name, , caught], i) => (
              <li key={name} data-missed={caught ? undefined : ""}><Bug kind={BUG_KINDS[i % BUG_KINDS.length]} color={caught ? "#ffd02e" : "transparent"} /></li>
            ))}
          </ul>
          <div className="hunt-test-links">
            <Link href="/benchmarks">See all 24 <ArrowRight size={17} aria-hidden="true" /></Link>
            <Link href="/security-readiness">Visit the Trust Center</Link>
          </div>
        </div>
      </section>

      <Section labelledBy="choose-security-check" className="border-t border-white/5">
        <SectionTitle id="choose-security-check" title="Check a site before launch." />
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
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
          <Link href="/free-tools" className="inline-flex items-center gap-2 text-blue-300 hover:underline">All free tools <ArrowRight size={16}/></Link>
          <Link href="/compare/free-website-security-scanners" className="text-muted hover:text-foreground hover:underline">Compare free website scanners</Link>
          <Link href="/compare/windows-edr-posture-tools" className="text-muted hover:text-foreground hover:underline">Compare Windows EDR &amp; posture tools</Link>
        </div>
      </Section>
      <TutorialVideo />
      <HomeResearch />
      <Section labelledBy="security-resources-title" className="border-t border-white/5">
        <SectionTitle
          id="security-resources-title"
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
