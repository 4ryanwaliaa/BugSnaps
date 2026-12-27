import Link from "@/components/site/content-link";
import { JsonLd, SiteShell } from "@/components/site/page-parts";
import { collectionPageJsonLd, pageMetadata } from "@/lib/site";
import "@/components/home/suite.css";
import { Planner } from "./planner";

const path = "/small-business-cybersecurity-tools";
const title = "Small Business Cybersecurity Tools & US Cost Calculator";
const description =
  "Plan a small business security review. Compare free website, phishing, Windows and Wi-Fi checks and estimate monthly BugSnaps subscription costs in USD.";
export const metadata = pageMetadata({ title, description, path });
const steps = [
  {
    name: "Check your public website",
    path: "/free-website-security-check",
    copy: "Start with the domain your customers visit. Give your web developer the results for HTTPS, headers and cookies. Record the date and repeat the check after a change.",
    link: "Check a website",
  },
  {
    name: "Review suspicious links",
    path: "/phishing-detector",
    copy: "If a supplier emails new payment instructions, inspect the link without opening it. Have the person who pays invoices confirm the request through a contact method already on file.",
    link: "Open PhishLens",
  },
  {
    name: "Reconcile office Wi-Fi devices",
    path: "/wifi-device-checker",
    copy: "Save a router client list after onboarding a laptop. Compare the next list with it and confirm unfamiliar entries against your equipment records. Review guest Wi-Fi separately.",
    link: "Compare Wi-Fi lists",
  },
  {
    name: "Review Windows PCs",
    path: "/endpointradar",
    copy: "Have your IT owner collect a dated EndpointRadar report on each company PC. Review firewall and update findings, assign a fix and collect a second report to verify it.",
    link: "Explore Windows EDR",
  },
  {
    name: "Check email authentication",
    path: "/spf-dmarc-checker",
    copy: "Give your email administrator a list of the systems that send customer receipts and newsletters. Compare their configuration with your domain’s SPF and DMARC results before changing mail settings.",
    link: "Check email DNS",
  },
  {
    name: "Audit the company’s public footprint",
    path: "/myrecon",
    copy: "Review public profiles that use your business name. Confirm ownership through your own account records. A similar username can belong to someone else.",
    link: "Explore MyOSINT and MyRecon",
  },
];
export default function SmallBusiness() {
  return (
    <SiteShell>
      <JsonLd data={collectionPageJsonLd({ name: title, description, path, items: steps })} />
      <div className="wifi-main pb-24 pt-32">
        <div className="suite-width">
          <p className="suite-kicker">US small business · USD pricing</p>
          <h1 className="max-w-4xl">
            Small business
            <br />
            <span>cybersecurity tools</span>
          </h1>
          <p data-ai-summary="lead" className="suite-sub max-w-2xl">
            Start with six free checks. Select the extra features your team needs to estimate your monthly software
            budget in US dollars.
          </p>
          <Planner />
          <p className="mt-5 max-w-3xl text-sm leading-relaxed text-slate-400">
            Estimates exclude annual billing, separately sold MyOSINT plans, email report passes and manual
            services. BugSnaps operates from India and serves US customers online.{" "}
            <Link className="text-blue-300" href="/pricing?region=intl">
              See full USD pricing
            </Link>{" "}
            or{" "}
            <Link className="text-blue-300" href="/pricing?region=in">
              view India pricing
            </Link>
            .
          </p>
          <h2 id="free-checklist" className="mt-20 text-3xl font-semibold tracking-tight">
            Free security checklist for your team
          </h2>
          <p className="mt-3 text-slate-400">
            Use only systems and networks you’re authorized to review. Assign each check to a person who can verify
            the result.
          </p>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {steps.map((s, i) => (
              <article key={s.name} className="rounded-2xl border border-white/10 bg-white/[.025] p-6">
                <h3 className="text-lg font-semibold">
                  <span className="mr-2 font-mono text-sm text-blue-300">0{i + 1}</span> {s.name}
                </h3>
                <p className="mt-3 leading-relaxed text-slate-400">{s.copy}</p>
                <Link href={s.path} className="mt-4 inline-block text-sm font-medium text-blue-300">
                  {s.link} →
                </Link>
              </article>
            ))}
          </div>
          <h2 className="mt-16 text-2xl font-semibold">When is a paid plan useful?</h2>
          <p className="mt-4 max-w-3xl leading-relaxed text-slate-300">
            A solo shop checking links and comparing office Wi-Fi lists can keep both tasks free. A small agency
            that shares a phishing inbox can add PhishLens Team alone. If a customer needs a human assessment, ask
            for a{" "}
            <Link className="text-blue-300" href="/services">
              scoped manual review
            </Link>{" "}
            and confirm the required evidence before buying software.
          </p>
        </div>
      </div>
    </SiteShell>
  );
}
