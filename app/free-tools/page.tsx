import Link from "@/components/site/content-link";
import { ArrowRight, Fingerprint, Globe, Laptop, Link2, LockKeyhole, MailCheck, ShieldCheck } from "lucide-react";
import { JsonLd, PageHeader, Section, SiteShell } from "@/components/site/page-parts";
import { absoluteUrl, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Free Security Tools for Websites, Links & Devices",
  description: "Run a free website security check, review a suspicious link, inspect endpoint inventory, or look up public digital footprint information with BugSnaps tools.",
  path: "/free-tools",
});

const tools = [
  { icon: Globe, name: "Website security check", href: "/free-website-security-check", description: "Review public HTTPS, headers, DNS, and site configuration before deciding whether you need a deeper assessment.", access: "No account for the instant check" },
  { icon: Link2, name: "PhishLens link checker", href: "/phishing-detector", description: "Inspect the destination and warning signs in a suspicious URL without opening it.", access: "No account for link inspection" },
  { icon: Laptop, name: "EndpointRadar Community", href: "/endpointradar", description: "Review Windows endpoint posture or open the community network console to inspect inventory data from your own network.", access: "Community tools run locally or in your browser" },
  { icon: Fingerprint, name: "MyRecon", href: "/myrecon", description: "Look up public username leads and domain records on the web or Android.", access: "Access and sign-in vary by tool" },
  { icon: ShieldCheck, name: "Security headers checker", href: "/security-headers-checker", description: "Inspect the HTTP response headers that protect browser sessions and content.", access: "No account required" },
  { icon: MailCheck, name: "SPF and DMARC checker", href: "/spf-dmarc-checker", description: "Find the public DNS records that define who may send mail for a domain and how failures are handled.", access: "No account required" },
  { icon: LockKeyhole, name: "SSL certificate checker", href: "/ssl-certificate-checker", description: "Check the certificate presented by a public site and review its hostname and expiry.", access: "No account required" },
];

export default function FreeToolsPage() {
  return (
    <SiteShell>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: "BugSnaps free security tools",
        url: absoluteUrl("/free-tools"),
        mainEntity: {
          "@type": "ItemList",
          name: "Free security tools directory",
          itemListElement: tools.map(({ href, name }, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name,
            url: absoluteUrl(href),
          })),
        },
      }} />
      <PageHeader
        crumbs={[{ name: "Free Tools", path: "/free-tools" }]}
        title="Free security tools"
        lead="Check a website, review a suspicious link, or inspect device and public footprint information. Choose a tool by the question you need to answer."
      />
      <Section>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map(({ icon: Icon, name, href, description, access }) => (
            <li key={href}>
              <Link href={href} className="group flex h-full flex-col rounded-xl border border-white/10 bg-surface p-5 transition-colors hover:border-accent/50 focus-visible:outline-2 focus-visible:outline-accent">
                <Icon className="size-5 text-accent" aria-hidden="true" />
                <h2 className="mt-4 text-lg font-semibold">{name}</h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{description}</p>
                <span className="mt-5 flex items-center justify-between gap-3 text-sm font-medium text-foreground">
                  {access}
                  <ArrowRight className="size-4 shrink-0 text-accent transition-transform motion-safe:group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-8 rounded-xl border border-white/10 bg-surface p-5 sm:p-6">
          <h2 className="text-lg font-semibold">Need to test a website you own?</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
            MyPentest starts with a free assessment after sign-in and domain verification. It provides a report for supported web and API checks.
          </p>
          <Link href="/mypentest" className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline">
            Explore MyPentest <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </Section>
    </SiteShell>
  );
}
