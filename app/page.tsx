import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, ScanLine, Globe2, Laptop, Link2, Mail, Wifi, ShieldCheck, MessagesSquare, FileCheck2, ScanSearch } from "lucide-react";
import Link from "@/components/site/content-link";
import { Container, JsonLd, Section, SiteShell } from "@/components/site/page-parts";
import { ScanForm } from "@/components/mypentest/scan-form";
import { ProductPreview } from "@/components/mypentest/product-preview";
import { TutorialVideo } from "@/components/site/tutorial-video";
import { HomeResearch } from "@/components/home/research";
import { LegacyHashRedirect } from "@/components/home/legacy-hash-redirect";
import { absoluteUrl, MYOSINT_ANDROID_PAGE, pageMetadata } from "@/lib/site";
import { UNSEEN_FLAWS } from "@/lib/benchmark-results";
import "./home.css";

export const metadata: Metadata = pageMetadata({
  title: "Free Website Security Check & Pentest Scanner | BugSnaps",
  absoluteTitle: true,
  description:
    "Get a free website security grade, find fixes for your team and explore verified web and API testing, phishing checks and Windows endpoint security.",
  path: "/",
});

const checks = [
  { icon: Globe2, title: "Website", text: "Security grade", href: "/free-website-security-check" },
  { icon: Link2, title: "Phishing", text: "Check a link", href: "/phishing-detector" },
  { icon: Mail, title: "Email", text: "Breach lookup", href: "/email-breach-check" },
  { icon: Laptop, title: "Windows PC", text: "Device health", href: "/endpointradar/scan" },
  { icon: Wifi, title: "Wi-Fi", text: "Connected devices", href: "/wifi-device-checker" },
];

const paths = [
  { icon: ScanSearch, title: "Test your application", text: "Verify your domain, run an automated MyPentest assessment and give developers a list of findings with evidence.", href: "/mypentest", action: "Explore MyPentest" },
  { icon: FileCheck2, title: "Verify your fixes", text: "Save your website report, run another check after a fix and compare the results to see what changed.", href: "/my-sites", action: "View saved websites" },
  { icon: MessagesSquare, title: "Work with a tester", text: "Discuss your application, the systems in scope and the evidence your customers need before you book a review.", href: "/contact", action: "Talk to an expert" },
];

const resources = [
  ["/website-security-checklist", "Website launch checklist"],
  ["/guides/pentest-report-template", "Pentest report template"],
  ["/small-business-cybersecurity-tools", "Small business cost calculator"],
  ["/guides/api-security-test-cases", "API security test cases"],
  ["/compare/free-website-security-scanners", "Compare free website scanners"],
  ["/compare/windows-edr-posture-tools", "Compare Windows security tools"],
];

const caught = UNSEEN_FLAWS.filter(([, , found]) => found).length;

export default function Home() {
  return (
    <SiteShell className="home">
      <LegacyHashRedirect />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "ItemList", name: "BugSnaps security products",
        itemListElement: [["MyPentest","/mypentest"],["EndpointRadar","/endpointradar"],["PhishLens","/phishing-detector"],["MyOSINT","/myrecon"],["MyRecon",MYOSINT_ANDROID_PAGE],["Email Breach Check","/email-breach-check"]]
          .map(([name,path],i)=>({"@type":"ListItem",position:i+1,name,url:absoluteUrl(path)}))
      }} />
      <section className="prism">
        <Container className="prism-layout">
          <div className="prism-copy">
            <p className="eyebrow"><ScanLine size={18} aria-hidden /> Website security scanner</p>
            <h1>Find security gaps.<br /><span>Fix them faster.</span></h1>
            <p data-ai-summary="lead" className="prism-lead">Get a free website security grade in seconds, clear steps to fix issues, and expert help when you need it.</p>
            <ScanForm mode="instant" />
          </div>
          <div aria-hidden className="prism-art">
            <Image src="/bugsnaps-prism.webp" alt="" width={1457} height={1080} unoptimized preload />
            <div className="reticle"><i /><i /><i /><i /></div>
          </div>
        </Container>
      </section>

      <nav className="quick-tools" aria-label="Free security tools">
        <Container>
          <div className="quick-head"><h2>Free security tools</h2><Link href="/free-tools">View all tools <ArrowRight size={16} aria-hidden /></Link></div>
          <ul>{checks.map(({ icon: Icon, href, title, text }) => (
            <li key={href}><Link href={href}>
              <span className="tool-icon"><Icon size={23} aria-hidden /></span>
              <span><strong>{title}</strong><small>{text}</small></span>
              <ArrowUpRight size={16} aria-hidden />
            </Link></li>
          ))}</ul>
        </Container>
      </nav>

      <Section labelledBy="business-title">
        <div className="quick-head">
          <div><p className="eyebrow">For businesses</p>
            <h2 id="business-title">Security for your team</h2></div>
          <Link href="/products">All products <ArrowRight size={16} aria-hidden /></Link>
        </div>
        <div className="business-paths">{paths.map(({ icon: Icon, href, title, text, action }) => (
          <Link key={href} href={href}>
            <Icon size={26} aria-hidden /><h3>{title}</h3><p>{text}</p>
            <span>{action} <ArrowRight size={16} aria-hidden /></span>
          </Link>
        ))}</div>
        <div className="business-links">
          <Link href="/pricing">Compare plans</Link><Link href="/services">Security services</Link>
          <Link href="/solutions">Solutions by use case</Link><Link href="/open-source">Open-source tools</Link>
        </div>
      </Section>

      <Section labelledBy="report-title" className="home-evidence">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow"><ShieldCheck size={18} aria-hidden /> Testing and evidence</p>
            <h2 id="report-title">See what a full scan finds</h2>
            <p>The free check looks at public settings. For deeper testing, MyPentest requires proof of domain ownership. Explore a report from our test application before you sign up.</p>
            <Link href="/mypentest/example-report" className="site-button site-button-primary min-h-12 px-5 text-sm">View example report <ArrowRight size={16} aria-hidden /></Link>
            <p>In our own benchmark, MyPentest detected {caught} of {UNSEEN_FLAWS.length} planted flaws on previously unseen sites. <Link href="/benchmarks#results-title">Review the results and misses</Link></p>
          </div>
          <ProductPreview />
        </div>
      </Section>
      <HomeResearch />
      <Section labelledBy="resources-title" className="border-t border-white/10">
        <div className="quick-head"><h2 id="resources-title">Practical resources</h2><Link href="/resources">All resources <ArrowRight size={16} aria-hidden /></Link></div>
        <div className="resource-list">{resources.map(([href, label]) => (
          <Link key={href} href={href}>{label}<ArrowUpRight size={16} aria-hidden /></Link>
        ))}</div>
      </Section>
      <TutorialVideo />
    </SiteShell>
  );
}
