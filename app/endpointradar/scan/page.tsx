import { JsonLd, SiteShell } from "@/components/site/page-parts";
import { PageSummary } from "@/components/site/page-summary";
import { FREE_CHECKS_PER_MONTH } from "@/lib/endpointradar/pc-check-limits";
import { formatToolPrice, TOOL_PRICING_PLANS } from "@/lib/plans";
import { visitorRegion } from "@/lib/region";
import { absoluteUrl, faqJsonLd, ORG_ID, pageMetadata } from "@/lib/site";
import { PcCheck } from "./pc-check";
import "@/components/home/suite.css";
import "./scan.css";

const path = "/endpointradar/scan";
const description = "Check a Windows PC for hidden commands, fake system programs and risky open ports. No install, nothing uploaded. Your first check needs no account.";
export const metadata = pageMetadata({ path, title: "Is My PC Hacked? Free Windows PC Check in Your Browser", description });

const plan = TOOL_PRICING_PLANS.endpointradar;
const prices = `${formatToolPrice(plan.inrPaise, "in")} or ${formatToolPrice(plan.usdCents, "intl")} a month`;
const passes = (plan.passes ?? []).map((pass) => `${pass.days} days for ${formatToolPrice(pass.inrPaise, "in")} or ${formatToolPrice(pass.usdCents, "intl")}`).join(", ");

const faqs = [
  {
    question: "Can a website really check my PC?",
    answer: "Not by itself, and be careful with any page that says it can. That is why you run one line on your PC and paste the result here. The page reads what you paste.",
  },
  {
    question: "What does it look for?",
    answer: "Programs running with hidden or scrambled commands, programs pretending to be part of Windows, Office documents that started script tools, risky ports other devices could reach, and unusual startup items. It also checks that your antivirus and firewall are on.",
  },
  {
    question: "Is anything about my PC sent to BugSnaps?",
    answer: "No. The result is read in this tab and is gone when you close it. To count free checks, the page sends us a random number and, if you are signed in, which account is asking. It never sends the result.",
  },
  {
    question: "If it finds nothing, is my PC clean?",
    answer: "It means nothing on our list was running at that moment. Good malware can hide, and Windows keeps some details from a normal account. If something still feels wrong, run a full scan with your antivirus. The Offline scan in Windows Security checks before Windows starts.",
  },
  {
    question: "What is free, and what do I pay for?",
    answer: `The first check needs no account. A free account gives you ${FREE_CHECKS_PER_MONTH} every month. EndpointRadar Managed has no limit and adds a workspace for several PCs: 3 days free, then ${prices} until you cancel. Or pay once, with no renewal: ${passes}. The downloadable settings check and the open-source scanner stay free.`,
  },
  {
    question: "Does it keep watching my PC?",
    answer: "No. It is one look at one moment. Run it again after you fix something, or when your PC acts strangely.",
  },
];

export default async function PcCheckPage({ searchParams }: { searchParams: Promise<{ region?: string | string[] }> }) {
  const region = await visitorRegion((await searchParams).region);
  return (
    <SiteShell className="er-page bg-[#060912]">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "EndpointRadar PC Check",
          url: absoluteUrl(path),
          description,
          applicationCategory: "SecurityApplication",
          operatingSystem: "Windows 10, Windows 11",
          publisher: { "@id": ORG_ID },
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />
      <JsonLd data={faqJsonLd(faqs)} />
      <div className="mx-auto w-[min(90%,860px)] pb-20 pt-28 sm:pt-32">
        <a href="/endpointradar" className="suite-kicker">EndpointRadar · PC check</a>
        <h1 className="mt-5 text-4xl font-semibold leading-[1.08] tracking-tight text-balance sm:text-6xl">Is something hiding on my PC?</h1>
        <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-slate-300">
          Run one line, paste the result, and see what&apos;s running, what starts with Windows and what&apos;s open to your network. No install. Works on Windows 10 and 11.
        </p>
        <div className="mt-8">
          <PcCheck region={region} />
        </div>
        <PageSummary className="mt-16">
          Run one line on your Windows PC and paste the result here. The page lists hidden commands, programs that pretend to be part of Windows, open ports and unusual startup items, and says what to do about each. Nothing about your PC is uploaded. The first check needs no account, and a free account gives you {FREE_CHECKS_PER_MONTH} a month.
        </PageSummary>
        <section aria-labelledby="pc-check-faq" className="mt-12">
          <h2 id="pc-check-faq" className="text-2xl font-semibold tracking-tight">Before you run it</h2>
          <div className="mt-5 divide-y divide-white/10 rounded-2xl border border-white/10 bg-white/[0.02]">
            {faqs.map((faq) => (
              <details key={faq.question} className="group px-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[15px] font-medium [&::-webkit-details-marker]:hidden">
                  <h3>{faq.question}</h3>
                  <span aria-hidden="true" className="text-slate-400 transition-transform group-open:rotate-45 motion-reduce:transition-none">+</span>
                </summary>
                <p className="pb-5 text-[15px] leading-relaxed text-slate-300">{faq.answer}</p>
              </details>
            ))}
          </div>
          <p className="mt-6 text-sm leading-relaxed text-slate-400">
            Someone told you to paste a command? <a href="/suspicious-command-checker" className="text-teal-200 hover:underline">Check the command first</a>. Want to check settings such as updates and drive encryption? Use the <a href="/endpointradar#check-my-pc" className="text-teal-200 hover:underline">downloadable settings check</a>. Only check PCs you own or look after.
          </p>
        </section>
      </div>
    </SiteShell>
  );
}
