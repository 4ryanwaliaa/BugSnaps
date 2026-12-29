import type { Metadata } from "next";
import { EyeOff, Fingerprint, Hash, KeyRound, LockKeyhole, Mail, ShieldCheck, UserRoundSearch } from "lucide-react";
import { Breadcrumbs, JsonLd, RelatedResources, Section, SiteShell } from "@/components/site/page-parts";
import { PageSummary } from "@/components/site/page-summary";
import { AdSlot } from "@/components/site/ad-slot";
import { FilmFeature } from "@/components/site/tool-films";
import { ExposureChecker } from "@/components/email-exposure/checker";
import { HeroFeed, HeroTicker } from "@/components/email-exposure/hero-feed";
import { ORG_ID, SITE_URL, faqJsonLd, pageMetadata } from "@/lib/site";
import { EMAIL_EXPOSURE_PERIOD_DAYS, EMAIL_EXPOSURE_PRICE_INR, formatPrice } from "@/lib/plans";

const PRICE = formatPrice(EMAIL_EXPOSURE_PRICE_INR, "INR");

export const metadata: Metadata = pageMetadata({
  title: "Email Breach Check: Has My Email Been Leaked?",
  description: "Check if your email appeared in public data breaches, review leaked data types, test passwords safely, and get a prioritized fix plan.",
  path: "/email-breach-check",
});

const faqs = [
  { question: "How do I check if my email was in a data breach?", answer: "Type the address into the checker. It searches LeakCheck’s database of known breaches and lists each breach, when it happened and which kinds of data were exposed with the address, such as passwords or phone numbers." },
  { question: "Can I see my leaked password or phone number?", answer: "No, and nobody else can either. BugSnaps doesn’t hold breach data and never shows leaked values. You don’t need the old password to fix the problem: change it on the breached service and anywhere you reused it. You can check a password you use now with the password check, which never sends the password itself." },
  { question: "Why do I have to sign in for the full report?", answer: "The full report links your email to more detail, including your public profile. To stop strangers from profiling someone, it is only built for the email you sign in with, after Google sign-in or email verification proves the address is yours." },
  { question: "My email isn’t in any breach. Am I safe?", answer: "A clean result means no breach in LeakCheck’s database lists the address. Some breaches are never made public. Keep two-step verification on for your email and use a different password for each site." },
];

const promises = [
  { icon: EyeOff, text: "Your email is never stored" },
  { icon: Hash, text: "Searched by hash, not by address" },
  { icon: ShieldCheck, text: "Leaked values are never shown" },
];

const tiers = [
  { icon: Mail, title: "Free breach check", detail: "Any email: which breaches it’s in, when they happened, and what kinds of data leaked.", tone: "text-cyan-300 border-cyan-400/20 bg-cyan-400/10" },
  { icon: KeyRound, title: "Safe password check", detail: "See if a password you use has leaked. Only 5 characters of its hash leave your browser.", tone: "text-violet-300 border-violet-400/20 bg-violet-400/10" },
  { icon: Fingerprint, title: "Full report for your own email", detail: `${PRICE} for ${EMAIL_EXPOSURE_PERIOD_DAYS} days: every breach explained, a fix list in order, and what your public profile reveals. Doesn’t renew on its own.`, tone: "text-emerald-300 border-emerald-400/20 bg-emerald-400/10" },
];

export default function EmailBreachCheckPage() {
  return (
    <SiteShell>
      <JsonLd data={faqJsonLd(faqs)} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "SoftwareApplication", name: "BugSnaps Email Exposure Check", applicationCategory: "SecurityApplication", operatingSystem: "Web", url: `${SITE_URL}/email-breach-check`, description: "Check whether an email address appears in public data breaches and get a fix list for your own address.", featureList: ["Data breach lookup by email (LeakCheck)", "Exposed data types per breach", "k-anonymity password leak check", "Email domain SPF and DMARC check", "Owner-only full report with action plan"], publisher: { "@id": ORG_ID }, offers: [{ "@type": "Offer", name: "Free breach check", price: "0", priceCurrency: "INR" }, { "@type": "Offer", name: "Full report, 30-day pass", price: (EMAIL_EXPOSURE_PRICE_INR / 100).toFixed(0), priceCurrency: "INR" }] }} />
      <div className="relative isolate overflow-hidden border-b border-white/[.07] bg-[#070c0f]">
        <div aria-hidden="true" className="dot-grid pointer-events-none absolute inset-0 opacity-70" />
        <div aria-hidden="true" className="pointer-events-none absolute -top-40 right-[-8%] h-[560px] w-[680px] rounded-full bg-cyan-500/[.13] blur-[150px]" />
        <div aria-hidden="true" className="pointer-events-none absolute bottom-[-10%] left-[-12%] h-[420px] w-[520px] rounded-full bg-violet-600/[.12] blur-[130px]" />
        <div aria-hidden="true" className="pointer-events-none absolute right-[30%] top-[40%] hidden h-[260px] w-[260px] rounded-full bg-rose-500/[.07] blur-[110px] lg:block" />
        <div className="relative mx-auto max-w-6xl px-5 pt-24 pb-14 sm:px-8 sm:pt-28 sm:pb-20 lg:px-10">
          <Breadcrumbs items={[{ name: "Products", path: "/products" }, { name: "Email Breach Check", path: "/email-breach-check" }]} />
          <div className="mt-8 sm:mt-10">
            <ExposureChecker
              intro={
                <>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <p className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/[.08] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[.18em] text-cyan-300"><UserRoundSearch className="h-3.5 w-3.5" aria-hidden="true" /> Email Breach Check</p>
                    <span className="rounded-full border border-white/10 bg-white/[.035] px-3 py-1.5 text-xs text-zinc-300">Free check <span className="mx-1.5 text-zinc-600">·</span> Full report {PRICE} for 30 days</span>
                  </div>
                  <h1 className="mt-6 max-w-2xl text-[2.6rem] font-semibold leading-[1.02] tracking-[-.045em] text-zinc-50 sm:text-6xl lg:text-[4.1rem]">Has your email been <span className="ebc-shimmer-text">leaked?</span></h1>
                  <p className="mt-5 max-w-xl text-base leading-7 text-zinc-400 sm:text-lg">Scan any email against a database of known data breaches. See every breach it’s in, when it happened and what leaked. Then fix it, step by step.</p>
                  <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
                    {promises.map(({ icon: Icon, text }) => <li key={text} className="flex items-center gap-1.5 text-xs text-zinc-400"><Icon className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />{text}</li>)}
                  </ul>
                  <HeroTicker />
                </>
              }
              aside={<HeroFeed />}
            />
          </div>
        </div>
      </div>

      <AdSlot placement="afterTool" className="pt-10" />

      <Section labelledBy="tiers-title">
        <PageSummary className="mb-12">
          Type an email address to see which known breaches it is in, when they happened and what kind of data leaked. The check is free and needs no account. We send a scrambled hash to LeakCheck, never the address itself. If your email is listed, change that password first, then change it anywhere else you used it.
        </PageSummary>
        <p className="font-mono text-xs uppercase tracking-[.2em] text-cyan-400">What you get</p>
        <h2 id="tiers-title" className="mt-4 max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl">Find out what leaked. Then fix it.</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {tiers.map(({ icon: Icon, title, detail, tone }, i) => (
            <article key={title} className={`group relative overflow-hidden rounded-3xl p-6 transition-transform duration-300 hover:-translate-y-1 sm:p-7 ${i === 2 ? "ebc-ring bg-[#0b1318]" : "border border-white/[.08] bg-gradient-to-b from-white/[.045] to-white/[.015] hover:border-white/[.16]"}`}>
              <span aria-hidden="true" className="pointer-events-none absolute -right-2 -top-6 font-mono text-[7rem] font-bold leading-none text-white/[.035] transition-colors group-hover:text-white/[.06]">{i + 1}</span>
              <span className={`relative inline-flex h-11 w-11 items-center justify-center rounded-xl border ${tone}`}><Icon className="h-5 w-5" aria-hidden="true" /></span>
              <h3 className="relative mt-6 text-lg font-semibold">{title}</h3>
              <p className="relative mt-3 text-sm leading-relaxed text-zinc-400">{detail}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section labelledBy="breach-film-title" className="border-t border-white/[.07]">
        <FilmFeature film="bs3" titleId="breach-film-title" placement="email_breach_check" title="Your email address gets around.">
          <p>Shops, games, that one quiz about cheese. Some of those places got broken into. This 23-second film shows what the check tells you, and what it never shows. The results in it are made up.</p>
        </FilmFeature>
      </Section>

      <Section labelledBy="privacy-title" className="border-t border-white/[.07] bg-[#0d1115]">
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-3xl border border-emerald-400/15 bg-gradient-to-br from-emerald-400/[.07] to-transparent p-7 sm:p-9">
            <ShieldCheck className="h-6 w-6 text-emerald-300" aria-hidden="true" />
            <h2 id="privacy-title" className="mt-6 text-3xl font-semibold tracking-tight">Built to protect you, not to snoop.</h2>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400">Anyone can see which breaches an address is in, except breaches of sensitive sites such as dating or adult sites. Those, and anything more personal, like your public profile and full breach details, only opens for the email you sign in with. We never show leaked passwords, numbers or addresses to anyone, including you.</p>
          </div>
          <div className="rounded-3xl border border-violet-400/15 bg-gradient-to-br from-violet-400/[.07] to-transparent p-7 sm:p-9">
            <LockKeyhole className="h-6 w-6 text-violet-300" aria-hidden="true" />
            <h3 className="mt-6 text-2xl font-semibold tracking-tight">What we send, and where</h3>
            <ul className="mt-4 space-y-2 text-sm leading-relaxed text-zinc-400">
              <li>LeakCheck gets only a scrambled hash of the email you check, never the address. We don’t store it.</li>
              <li>Its domain goes to Cloudflare DNS to read the SPF and DMARC records.</li>
              <li>For the full report, a hash of your email goes to Gravatar.</li>
              <li>The password check sends only the first 5 characters of a hash, never the password.</li>
            </ul>
            <a href="/privacy" className="mt-5 inline-flex text-sm font-medium text-violet-300 hover:underline">Privacy policy</a>
          </div>
        </div>
      </Section>

      <AdSlot placement="inContent" className="border-t border-white/[.07] pt-10" />

      <Section labelledBy="faq-title" className="border-t border-white/[.07]">
        <h2 id="faq-title" className="text-2xl font-semibold">Questions about email breaches</h2>
        <div className="mt-6 space-y-6">
          {faqs.map(({ question, answer }) => (
            <div key={question}>
              <h3 className="font-semibold">{question}</h3>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-zinc-400">{answer}</p>
            </div>
          ))}
        </div>
      </Section>

      <RelatedResources
        eyebrow="Next steps & companion tools"
        title="Protect your email domain, links, and web apps"
        lead="Follow up an exposure check by hardening domain spoofing controls, verifying suspicious links, and reviewing breach remediation steps."
        items={[
          {
            title: "What to Do After a Breach Exposure Result",
            href: "/guides/what-to-do-after-a-breach-exposure-result",
            badge: "Remediation guide",
            description: "Prioritize password changes, MFA, session revocation, and account cleanup after a breach match.",
          },
          {
            title: "SPF & DMARC Checker",
            href: "/spf-dmarc-checker",
            badge: "Free tool",
            description: "Verify your email domain's SPF, DKIM, and DMARC records to stop domain spoofing.",
          },
          {
            title: "PhishLens Link Checker",
            href: "/phishing-detector",
            badge: "Free tool",
            description: "Inspect suspicious URLs locally in your browser without opening the destination.",
          },
          {
            title: "MyOSINT",
            href: "/myrecon",
            badge: "OSINT",
            description: "Investigate public username leads, domain WHOIS, DNS, and digital footprint exposure.",
          },
          {
            title: "All Free Cybersecurity Tools",
            href: "/free-tools",
            badge: "Hub",
            description: "Access every BugSnaps free website, header, TLS, email DNS, and breach tool in one place.",
          },
          {
            title: "MyPentest Automated Pentest",
            href: "/mypentest",
            badge: "Active DAST",
            description: "Verify domain ownership and test your web applications and APIs for exploitable vulnerabilities.",
          },
        ]}
      />
    </SiteShell>
  );
}
