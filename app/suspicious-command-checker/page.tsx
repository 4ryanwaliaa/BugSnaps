import Link from "@/components/site/content-link";
import { JsonLd, SiteShell } from "@/components/site/page-parts";
import { FilmFeature } from "@/components/site/tool-films";
import { absoluteUrl, faqJsonLd, ORG_ID, pageMetadata } from "@/lib/site";
import { CommandChecker } from "./checker";
import "@/components/home/suite.css";
import "@/app/endpointradar/scan/scan.css";

const path = "/suspicious-command-checker";
const description =
  "A website told you to press Windows+R and paste something? Paste it here first. See in plain words what the command would do. Free, no account, never run.";
export const metadata = pageMetadata({ path, title: "Is This Command Safe? Free Suspicious Command Checker", description });

const faqs = [
  {
    question: "A page says press Windows+R and Ctrl+V to prove I'm human. Is that real?",
    answer: "No. A real “I'm not a robot” check happens inside the web page. It never needs Run, PowerShell or Terminal. The page has put a command on your clipboard, and pasting it runs it on your PC. Security companies call this trick ClickFix. Close the page.",
  },
  {
    question: "I pasted it but didn't press Enter. Am I safe?",
    answer: "In the Run box or PowerShell, a single line runs only when you press Enter. If you didn't, nothing ran: clear the box and close it. If you pasted several lines into PowerShell, some may have run already, so follow the steps for “Already ran it?”.",
  },
  {
    question: "Does this page run my command?",
    answer: "No. It reads the text and compares it with a list of patterns, in your browser. The command isn't sent to us.",
  },
  {
    question: "Can it tell me a command is safe?",
    answer: "No, and no checker honestly can. It knows many common tricks, not every one. If nothing matches, the question is still who gave you the command and why.",
  },
  {
    question: "Does it work for Mac and Linux commands?",
    answer: "It knows the most common ones, such as downloading a script and running it straight away. Its list for Windows is much longer.",
  },
];

export default function SuspiciousCommandPage() {
  return (
    <SiteShell className="er-page bg-[#060912]">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "EndpointRadar Suspicious Command Checker",
          url: absoluteUrl(path),
          description,
          applicationCategory: "SecurityApplication",
          operatingSystem: "Any",
          publisher: { "@id": ORG_ID },
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />
      <JsonLd data={faqJsonLd(faqs)} />
      <div className="mx-auto w-[min(90%,860px)] pb-20 pt-28 sm:pt-32">
        <Link href="/endpointradar" className="suite-kicker">EndpointRadar · Command checker</Link>
        <h1 className="mt-5 text-4xl font-semibold leading-[1.08] tracking-tight text-balance sm:text-6xl">Told to paste a command? Check it first</h1>
        <p className="mt-5 max-w-2xl text-[17px] leading-relaxed text-slate-300">
          Fake &ldquo;prove you&apos;re human&rdquo; pages and fake support calls ask you to paste a command. Put it here instead and see what it would do.
        </p>
        <CommandChecker />
        <FilmFeature film="er2" placement="command_checker" title="How the fake “prove you're human” trick works" className="mt-16">
          <p>A page asks you to press Windows + R, paste and press Enter. That is a command, not a test. Watch it happen in 26 seconds. The scam page in the film is a drawing.</p>
        </FilmFeature>
        <section aria-labelledby="command-faq" className="mt-16">
          <h2 id="command-faq" className="text-2xl font-semibold tracking-tight">Common questions</h2>
          <div className="mt-5 space-y-7">
            {faqs.map((faq) => (
              <div key={faq.question}>
                <h3 className="text-[17px] font-medium">{faq.question}</h3>
                <p className="mt-1.5 max-w-3xl text-[15px] leading-relaxed text-slate-300">{faq.answer}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-sm leading-relaxed text-slate-400">
            Got a strange link instead of a command? Use the <Link href="/phishing-detector" className="text-teal-200 hover:underline">PhishLens link checker</Link>. More free tools are on the <Link href="/free-tools" className="text-teal-200 hover:underline">free tools page</Link>.
          </p>
        </section>
      </div>
    </SiteShell>
  );
}
