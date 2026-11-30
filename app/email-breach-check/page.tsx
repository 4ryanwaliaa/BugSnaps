import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { Fingerprint, KeyRound, LockKeyhole, Mail, ShieldCheck, UserRoundSearch } from "lucide-react";
import { SketchUnderline } from "@/components/ui/sketch-underline";
import { Breadcrumbs, JsonLd, Section, SiteShell } from "@/components/site/page-parts";
import { ORG_ID, SITE_URL, faqJsonLd, pageMetadata } from "@/lib/site";
import { EMAIL_EXPOSURE_PERIOD_DAYS, EMAIL_EXPOSURE_PRICE_INR, formatPrice } from "@/lib/plans";

const PRICE = formatPrice(EMAIL_EXPOSURE_PRICE_INR, "INR");

const ExposureChecker = dynamic(
  () => import("@/components/email-exposure/checker").then((m) => m.ExposureChecker),
  { loading: () => <div className="min-h-[220px] rounded-3xl border border-white/10 bg-[#0d1419]/80 p-6 text-sm text-zinc-400">Loading the email checker…</div> },
);

export const metadata: Metadata = pageMetadata({
  title: "Email Breach Check: Has My Email Been Leaked?",
  description: "Check if your email appeared in a data breach, see what kinds of data leaked, test your passwords safely, and get a step-by-step fix list for your own email.",
  path: "/email-breach-check",
});

const faqs = [
  { question: "How do I check if my email was in a data breach?", answer: "Type the address into the checker. It searches LeakCheck’s database of known breaches and lists each breach, when it happened and which kinds of data were exposed with the address, such as passwords or phone numbers." },
  { question: "Can I see my leaked password or phone number?", answer: "No, and nobody else can either. BugSnaps doesn’t hold breach data and never shows leaked values. You don’t need the old password to fix the problem: change it on the breached service and anywhere you reused it. You can check a password you use now with the password check, which never sends the password itself." },
  { question: "Why do I have to sign in for the full report?", answer: "The full report links your email to more detail, including your public profile. To stop strangers from profiling someone, it is only built for the email you sign in with, after Google sign-in or email verification proves the address is yours." },
  { question: "My email isn’t in any breach. Am I safe?", answer: "A clean result means no breach in LeakCheck’s database lists the address. Some breaches are never made public. Keep two-step verification on for your email and use a different password for each site." },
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
      <JsonLd data={{ "@context": "https://schema.org", "@type": "SoftwareApplication", name: "BugSnaps Email Exposure Check", applicationCategory: "SecurityApplication", operatingSystem: "Web", url: `${SITE_URL}/email-breach-check`, description: "Check whether an email address appears in public data breaches and get a fix list for your own address.", featureList: ["Data breach lookup by email (Have I Been Pwned)", "Exposed data types per breach", "k-anonymity password leak check", "Email domain SPF and DMARC check", "Owner-only full report with action plan"], publisher: { "@id": ORG_ID }, offers: [{ "@type": "Offer", name: "Free breach check", price: "0", priceCurrency: "INR" }, { "@type": "Offer", name: "Full report, 30-day pass", price: (EMAIL_EXPOSURE_PRICE_INR / 100).toFixed(0), priceCurrency: "INR" }] }} />
      <div className="relative isolate overflow-hidden border-b border-white/[.07] bg-[#080e11]">
        <div aria-hidden="true" className="dot-grid pointer-events-none absolute inset-0 opacity-60" />
        <div aria-hidden="true" className="pointer-events-none absolute -top-32 right-[-10%] h-[520px] w-[620px] rounded-full bg-cyan-500/[.10] blur-[140px]" />
        <div aria-hidden="true" className="pointer-events-none absolute bottom-0 left-[-10%] h-[340px] w-[450px] rounded-full bg-violet-500/[.08] blur-[120px]" />
        <div className="relative mx-auto max-w-5xl px-5 pt-24 pb-12 sm:px-8 sm:pt-28 sm:pb-16 lg:px-10">
          <Breadcrumbs items={[{ name: "Products", path: "/products" }, { name: "Email Breach Check", path: "/email-breach-check" }]} />
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 sm:mt-10">
            <p className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/[.07] px-3 py-2 font-mono text-[10px] uppercase tracking-[.18em] text-cyan-300"><UserRoundSearch className="h-4 w-4" aria-hidden="true" /> Email Exposure Check · by BugSnaps</p>
            <span className="rounded-full border border-white/10 bg-white/[.035] px-3 py-2 text-xs text-zinc-300">Free check <span className="mx-1.5 text-zinc-600">·</span> Full report {PRICE} for 30 days</span>
          </div>
          <div className="pb-8 pt-7 sm:pb-10 sm:pt-8">
            <h1 className="max-w-3xl text-[2.3rem] font-semibold leading-[1.06] tracking-[-.04em] text-zinc-50 sm:text-5xl lg:text-[3.4rem]">Has your email been <span className="text-cyan-300">leaked?</span></h1>
            <SketchUnderline className="mt-3 h-8 w-48" />
            <p className="mt-5 max-w-2xl text-base leading-7 text-zinc-400 sm:text-lg">See which data breaches include your email and what leaked with it. Then fix it, step by step.</p>
          </div>
          <ExposureChecker />
        </div>
      </div>

      <Section labelledBy="tiers-title">
        <p className="font-mono text-xs uppercase tracking-[.2em] text-cyan-400">What you get</p>
        <h2 id="tiers-title" className="mt-4 max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl">Find out what leaked. Then fix it.</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {tiers.map(({ icon: Icon, title, detail, tone }) => (
            <article key={title} className="rounded-2xl border border-white/[.08] bg-gradient-to-b from-white/[.045] to-white/[.015] p-6">
              <span className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${tone}`}><Icon className="h-5 w-5" aria-hidden="true" /></span>
              <h3 className="mt-6 text-lg font-semibold">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">{detail}</p>
            </article>
          ))}
        </div>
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
    </SiteShell>
  );
}
