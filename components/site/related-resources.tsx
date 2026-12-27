import Link from "@/components/site/content-link";
import { ArrowRight, ArrowUpRight, ShieldCheck } from "lucide-react";
import { needsFullPageLoad } from "@/lib/document-routes";
import { newAssessmentUrl } from "@/lib/mypentest";
import { cn } from "@/lib/utils";

export interface RelatedResourceItem {
  title: string;
  href: string;
  description?: string;
  badge?: string;
}

export interface RelatedResourcesProps {
  title?: string;
  eyebrow?: string;
  lead?: string;
  items: RelatedResourceItem[];
  id?: string;
  variant?: "section" | "embedded";
  includeMyPentestCta?: boolean;
  className?: string;
}

export interface EditorialAttributionProps {
  /** Author / team name shown after "By ", defaults to "BugSnaps Security Research". */
  author?: string;
  /** Optional label before the date, e.g. "Updated" or "Published". */
  dateLabel?: string;
  /** Valid YYYY-MM-DD calendar date (never future in IST). */
  dateTime?: string;
  /** Optional display string for dateTime; defaults to dateTime. */
  formattedDate?: string;
  /** Optional reading time in minutes (for blog posts). */
  readingMinutes?: number;
  /** Optional short methodology or review note. */
  reviewedNote?: string;
  /** Show E-E-A-T links to /about, /security-readiness, /benchmarks, and /responsible-disclosure. */
  showMethodologyLinks?: boolean;
  /** Compact inline layout suitable inside PageHeader; false renders a bordered card. */
  compact?: boolean;
  className?: string;
}

function isFullDocumentHref(href: string): boolean {
  return /^https?:\/\//i.test(href) || href === "/endpointradar/network" || needsFullPageLoad(href);
}

const TOOL_CATALOG: Record<
  | "freeCheck"
  | "headers"
  | "ssl"
  | "spf"
  | "phishing"
  | "breach"
  | "mypentest"
  | "endpointradar"
  | "pcCheck"
  | "command"
  | "wifi"
  | "myrecon",
  RelatedResourceItem
> = {
  freeCheck: {
    title: "Free Website Security Check",
    href: "/free-website-security-check",
    badge: "Free tool",
    description: "Run an instant passive check of HTTPS, security headers, cookies, and email DNS posture.",
  },
  headers: {
    title: "Security Headers Checker",
    href: "/security-headers-checker",
    badge: "Free tool",
    description: "Inspect CSP, HSTS, X-Frame-Options, Referrer-Policy, and copy-ready header fixes.",
  },
  ssl: {
    title: "SSL Certificate Checker",
    href: "/ssl-certificate-checker",
    badge: "Free tool",
    description: "Verify TLS certificate expiry, chain validity, HTTPS redirects, HSTS, and CAA records.",
  },
  spf: {
    title: "SPF & DMARC Checker",
    href: "/spf-dmarc-checker",
    badge: "Free tool",
    description: "Check domain SPF and DMARC DNS records to spot email spoofing and delivery gaps.",
  },
  phishing: {
    title: "PhishLens Link Checker",
    href: "/phishing-detector",
    badge: "Free tool",
    description: "Inspect suspicious URLs locally in your browser without opening the destination.",
  },
  breach: {
    title: "Email Breach Check",
    href: "/email-breach-check",
    badge: "Free tool",
    description: "See which known breaches an email address appears in and what to change first.",
  },
  mypentest: {
    title: "MyPentest Automated Pentest",
    href: "/mypentest",
    badge: "Flagship",
    description: "Verify your domain and run 56 non-destructive web and API checks with CVSS evidence.",
  },
  endpointradar: {
    title: "EndpointRadar (EDR)",
    href: "/endpointradar",
    badge: "Open source",
    description: "Inspect Windows processes, persistence, socket listeners, and defender posture.",
  },
  pcCheck: {
    title: "Windows PC Check",
    href: "/endpointradar/scan",
    badge: "Free tool",
    description: "See what is running on your PC, what starts with Windows and which ports are open. No install.",
  },
  command: {
    title: "Is This Command Safe?",
    href: "/suspicious-command-checker",
    badge: "Free tool",
    description: "Paste a PowerShell, Run box or Terminal command and read what it would do before you run it.",
  },
  wifi: {
    title: "Who Is on My Wi-Fi?",
    href: "/wifi-device-checker",
    badge: "Free tool",
    description: "Count the devices on your router's list and spot one that was not there last time.",
  },
  myrecon: {
    title: "MyOSINT",
    href: "/myrecon",
    badge: "OSINT",
    description: "Check usernames, WHOIS, DNS, and public-source exposure context.",
  },
};

export function getContextualToolResources(
  topicText: string,
  productId?: "endpointradar" | "phishlens" | "myrecon",
  limit = 4,
): RelatedResourceItem[] {
  const lower = topicText.toLowerCase();
  const picked: RelatedResourceItem[] = [];
  const push = (key: keyof typeof TOOL_CATALOG) => {
    const item = TOOL_CATALOG[key];
    if (!picked.some((existing) => existing.href === item.href)) {
      picked.push(item);
    }
  };

  // Word starts, so "phish" also finds "phishing" and "breach" finds "breaches".
  const mentions = (starts: string) => new RegExp(`\\b(?:${starts})`).test(lower);
  // Whole words, for short ones that begin other words ("cert" is not "certain").
  const says = (words: string) => new RegExp(`\\b(?:${words})\\b`).test(lower);

  if (mentions("wi-?fi|bluetooth|mikrotik")) {
    push("wifi");
    push("pcCheck");
  }
  if (productId === "phishlens") push("phishing");
  if (productId === "endpointradar") push("endpointradar");
  if (productId === "myrecon") push("myrecon");

  if (mentions("powershell|command[- ]line|clickfix|lolbin|script[- ]block")) {
    push("command");
    push("pcCheck");
  }
  if (mentions("phish|suspicious[- ](?:link|url|qr|attachment)|lookalike|spoof|fraud|scam") || says("qr|bec")) {
    push("phishing");
    push("command");
    push("breach");
    push("spf");
    push("pcCheck");
  }
  // "Windows" the system, not a maintenance window or a Next.js server bug.
  const aboutWindows =
    (mentions("windows|endpoint security|endpointradar|endpoint[- ]posture|defender|bitlocker|intune|malware") || says("edr")) &&
    !mentions("next\\.?js|maintenance");
  if (productId === "endpointradar" || aboutWindows) {
    push("pcCheck");
    push("endpointradar");
    push("command");
    push("phishing");
    push("breach");
  }
  // Leaked accounts. Exposed source code or API fields are a different subject.
  // Nor is building a password reset, which the developer categories cover.
  if (mentions("breach|password|hack") && !mentions("api security|web security|identity and access")) {
    push("breach");
    push("phishing");
    push("spf");
  }
  if (mentions("dmarc|dkim|email|mail") || says("spf|mx")) {
    push("spf");
    push("breach");
    push("freeCheck");
  }
  if (mentions("https|certificate") || says("ssl|tls|cert|caa")) {
    push("ssl");
    push("headers");
    push("freeCheck");
  }
  if (mentions("header|cookie|clickjack|referrer") || says("csp|hsts|cors|xss")) {
    push("headers");
    push("freeCheck");
    push("mypentest");
  }
  if (mentions("osint|reconnaissance|username|whois|footprint") || says("recon|myrecon")) {
    push("myrecon");
    push("breach");
    push("freeCheck");
  }

  push("freeCheck");
  push("headers");
  push("ssl");
  push("mypentest");

  // Always keep MyPentest among the surfaced items when room allows
  const result = picked.slice(0, Math.max(1, limit));
  if (limit >= 2 && !result.some((item) => item.href === "/mypentest")) {
    result[result.length - 1] = TOOL_CATALOG.mypentest;
  }
  return result;
}

/** One line near the top of an article, pointing at the free tool for its subject. */
export function FreeToolLine({ items, className }: { items: RelatedResourceItem[]; className?: string }) {
  const tool = items.find((item) => item.badge === "Free tool");
  if (!tool) return null;
  return (
    <p className={cn("max-w-3xl text-[15px] leading-relaxed text-muted", className)}>
      Free tool:{" "}
      <Link href={tool.href} className="font-medium text-accent hover:underline">{tool.title}</Link>
      {tool.title.endsWith("?") ? " " : ". "}
      {tool.description}
    </p>
  );
}

export function EditorialAttribution({
  author = "BugSnaps Security Research",
  dateLabel = "Updated",
  dateTime,
  formattedDate,
  readingMinutes,
  reviewedNote,
  showMethodologyLinks = true,
  compact = false,
  className,
}: EditorialAttributionProps) {
  const displayAuthor = author.startsWith("By ") ? author.slice(3) : author;
  return (
    <div
      className={cn(
        compact
          ? "space-y-2 text-[12px]"
          : "rounded-2xl border border-white/[0.08] bg-surface/60 px-5 py-4 text-[12.5px]",
        className,
      )}
    >
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-muted-2">
        <span>
          By{" "}
          <Link href="/about" className="text-foreground/90 underline-offset-4 hover:text-accent hover:underline">
            {displayAuthor}
          </Link>
        </span>
        {readingMinutes !== undefined && (
          <>
            <span aria-hidden="true">·</span>
            <span>{readingMinutes} min read</span>
          </>
        )}
        {dateTime && (
          <>
            <span aria-hidden="true">·</span>
            <span>
              {dateLabel}{" "}
              <time dateTime={dateTime}>{formattedDate ?? dateTime}</time>
            </span>
          </>
        )}
      </p>
      {reviewedNote && <p className="text-[12.5px] leading-relaxed text-muted">{reviewedNote}</p>}
      {showMethodologyLinks && (
        <nav
          aria-label="Editorial and methodology references"
          className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-muted"
        >
          <Link href="/about" className="inline-flex items-center gap-1 text-accent underline-offset-4 hover:underline">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            About BugSnaps
          </Link>
          <Link href="/security-readiness" className="text-accent underline-offset-4 hover:underline">
            Assessment methodology
          </Link>
          <Link href="/benchmarks" className="text-accent underline-offset-4 hover:underline">
            Testing protocol
          </Link>
          <Link href="/responsible-disclosure" className="text-accent underline-offset-4 hover:underline">
            Responsible disclosure
          </Link>
        </nav>
      )}
    </div>
  );
}

export function RelatedResources({
  title = "Related security tools and guides",
  eyebrow,
  lead,
  items,
  id = "related-resources-title",
  variant = "section",
  includeMyPentestCta = true,
  className,
}: RelatedResourcesProps) {
  if (!items.length && !includeMyPentestCta) return null;

  const content = (
    <>
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="font-mono text-[12px] font-medium uppercase tracking-[0.2em] text-coral">{eyebrow}</p>
        )}
        <h2
          id={id}
          className={cn(
            "font-semibold tracking-tight text-foreground",
            variant === "section" ? "text-2xl sm:text-3xl" : "text-xl",
            eyebrow && "mt-2",
          )}
        >
          {title}
        </h2>
        {lead && <p className="mt-2.5 text-sm leading-relaxed text-muted">{lead}</p>}
      </div>

      {items.length > 0 && (
        <ul
          className={cn(
            "mt-6 grid gap-4 sm:grid-cols-2",
            variant === "section" ? "lg:grid-cols-3" : "lg:grid-cols-2",
          )}
        >
          {items.map((item) => {
            const fullDoc = isFullDocumentHref(item.href);
            const inner = (
              <>
                {item.badge && (
                  <span className="inline-block font-mono text-[11px] uppercase tracking-[0.16em] text-coral">
                    {item.badge}
                  </span>
                )}
                <h3 className={cn("text-[15px] font-semibold text-foreground group-hover:text-accent", item.badge && "mt-1.5")}>
                  {item.title}
                </h3>
                {item.description && (
                  <p className="mt-2 text-sm leading-relaxed text-muted">{item.description}</p>
                )}
                <span className="mt-3 inline-flex items-center gap-1 font-mono text-[12px] text-accent">
                  Open resource
                  {fullDoc ? (
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </span>
              </>
            );

            return (
              <li key={item.href}>
                {fullDoc ? (
                  <a
                    href={item.href}
                    className="group block h-full rounded-2xl border border-white/[0.08] bg-surface/60 p-5 transition-colors hover:border-accent/40 hover:bg-surface"
                  >
                    {inner}
                  </a>
                ) : (
                  <Link
                    href={item.href}
                    className="group block h-full rounded-2xl border border-white/[0.08] bg-surface/60 p-5 transition-colors hover:border-accent/40 hover:bg-surface"
                  >
                    {inner}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {includeMyPentestCta && (
        <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-accent/25 bg-accent/[0.05] p-5 sm:flex-row sm:items-center">
          <div className="max-w-xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">MyPentest · Automated Web & API Pentesting</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">
              Verify domain ownership and run 56 non-destructive checks with CVSS-scored evidence and remediation guidance.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <a
              href={newAssessmentUrl()}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent"
            >
              Start free scan
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <Link
              href="/mypentest"
              className="inline-flex min-h-11 items-center rounded-full border border-white/15 px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-white/30"
            >
              How MyPentest works
            </Link>
          </div>
        </div>
      )}
    </>
  );

  if (variant === "embedded") {
    return (
      <section aria-labelledby={id} className={cn("mt-12 max-w-3xl border-t border-white/[0.06] pt-8", className)}>
        {content}
      </section>
    );
  }

  return (
    <section aria-labelledby={id} className={cn("border-t border-white/[0.05] py-16 sm:py-20", className)}>
      <div className="mx-auto w-full max-w-6xl px-6 lg:px-8">{content}</div>
    </section>
  );
}
