/*
 * The BugSnaps product line. Navigation, the footer, /products and the
 * homepage all read this list, so adding a product is one entry here - not a
 * redesign. `href` is where the product lives: a path on this site, or its own
 * domain (`external: true`), which is how MyRecon stays independent.
 */

export type ProductStatus = "available" | "beta" | "coming-soon";

export interface Product {
  id: string;
  name: string;
  /** One line: what it is. */
  tagline: string;
  /** Two sentences at most: what it does for you. */
  summary: string;
  href: string;
  external: boolean;
  status: ProductStatus;
  cta: string;
  /** Short, factual capability list for the /products page. */
  capabilities: string[];
  category?: string;
  isCoreProduct?: boolean;
  isMainTool?: boolean;
  isFlagship?: boolean;
  openSourceHref?: "/open-source" | "/community";
}

export const products: Product[] = [
  {
    id: "mypentest",
    name: "MyPentest",
    tagline: "Flagship automated web & API penetration testing",
    summary:
      "Maps your web app's attack surface, then tests it: exposed secrets, broken access control, injection, session flaws and known vulnerabilities, with evidence, CVSS scores and fixes.",
    href: "/mypentest",
    external: false,
    status: "beta",
    cta: "Start free",
    category: "Web & API Penetration Testing",
    isCoreProduct: true,
    isMainTool: true,
    isFlagship: true,
    openSourceHref: "/community",
    capabilities: [
      "Attack-surface discovery from your domain",
      "56 checks across web, API, auth and configuration",
      "Authenticated testing with your test accounts",
      "CVSS 3.1 severity, confidence and remediation for every finding",
      "Direct downloads: PDF, HTML, Markdown, JSON, SARIF",
    ],
  },
  {
    id: "phishlens",
    name: "PhishLens",
    tagline: "Free phishing link assessment & triage",
    summary:
      "Inspect a link for common warning signs in your browser and understand what to check before opening it.",
    href: "/phishing-detector",
    external: false,
    status: "available",
    cta: "Check a link free",
    category: "Phishing Link & Triage Security",
    isCoreProduct: true,
    openSourceHref: "/community",
    capabilities: [
      "Check URL structure for common warning signs",
      "See the signals behind the assessment",
      "Links are assessed locally in your browser",
      "No account or payment required for local checks",
    ],
  },
  {
    id: "email-exposure",
    name: "Email Breach Check",
    tagline: "See if your email was leaked, then fix it",
    summary:
      "Check which data breaches include an email and what kinds of data leaked. Sign in with your own email for a full report and a step-by-step fix list.",
    href: "/email-breach-check",
    external: false,
    status: "beta",
    cta: "Check your email",
    capabilities: [
      "Breach lookup powered by LeakCheck",
      "Password leak check that never sends your password",
      "SPF and DMARC check for the email's domain",
      "Owner-only premium report with a fix list",
    ],
  },
  {
    id: "endpointradar",
    name: "EndpointRadar (EDR)",
    tagline: "Open-source Windows EDR telemetry & endpoint posture",
    summary:
      "Inspect running processes for LOLBin activity, audit listening sockets, startup persistence, and SHA-256 file integrity, and review Windows Defender, firewall, and patch posture in the free browser workspace.",
    href: "/endpointradar",
    external: false,
    status: "beta",
    cta: "Explore EndpointRadar EDR",
    category: "Windows EDR & Endpoint Posture",
    isCoreProduct: true,
    openSourceHref: "/open-source",
    capabilities: [
      "Deterministic LOLBin process rules mapped to MITRE ATT&CK",
      "Listening TCP/UDP socket-to-PID mapping and startup persistence audit",
      "SHA-256 file integrity checks and Windows Defender, firewall, and patch posture",
      "Compare up to 100 imported JSON scan records in the free browser workspace",
      "Apache-2.0 Python CLI (open-source/endpointradar-edr/) and agentless WinRM mode",
    ],
  },
  {
    id: "myrecon",
    name: "MyOSINT & MyRecon",
    tagline: "Digital footprint research on web and Android",
    summary:
      "Explore public username leads, breach exposure, WHOIS, DNS and IP context with MyOSINT on the web and MyRecon on Android.",
    href: "/myrecon",
    external: false,
    status: "available",
    cta: "Explore MyOSINT",
    category: "OSINT & Digital Footprint Research",
    isCoreProduct: true,
    openSourceHref: "/community",
    capabilities: [
      "Username search across platforms",
      "Email and breach intelligence",
      "Password-exposure checks",
      "WHOIS, DNS and IP investigation",
      "Public-source leads for authorized investigation",
    ],
  },
  {
    id: "free-ai-pentesting",
    name: "Free AI Pentesting",
    tagline: "Free automated web assessment",
    summary:
      "Start a defined automated assessment of your verified web application without a credit card. The free plan has scan limits and restricted report visibility.",
    href: "/free-ai-pentesting",
    external: false,
    status: "available",
    cta: "Start free pentest",
    capabilities: [
      "Free plan with no credit card required",
      "Ownership check with a small file or a DNS record",
      "56 checks: 32 passive and 24 safe-active",
      "Evidence, severity, confidence and remediation",
      "Direct report downloads after scan completion",
    ],
  },
  {
    id: "website-pentesting-ai",
    name: "AI Website Pentesting",
    tagline: "Automated website and API assessment",
    summary:
      "Maps accessible pages, APIs and JavaScript-referenced endpoints. Tests supplied account access and reports defined security checks with evidence and confidence.",
    href: "/website-pentesting-ai",
    external: false,
    status: "available",
    cta: "Explore web pentest AI",
    capabilities: [
      "Page, form and login-surface discovery",
      "JavaScript-referenced endpoints and exposed secrets",
      "IDOR / BOLA read-access checks with your test accounts",
      "Injection, session and configuration checks",
      "Complex business logic scoped for expert review",
    ],
  },
  {
    id: "ai-penetration-testing",
    name: "AI Pentesting Guide",
    tagline: "Compare automation by scope and evidence",
    summary:
      "Learn what to evaluate in AI penetration testing and automated security tools. Explore MyPentest checks, confidence labels, limits and expert testing options.",
    href: "/ai-penetration-testing",
    external: false,
    status: "available",
    cta: "Explore AI pentesting",
    capabilities: [
      "Defined automated checks on verified targets",
      "Observed evidence and confidence labels",
      "Passive and non-destructive safe-active modes",
      "Technical findings to support security reviews",
      "Benchmark methodology and balanced comparisons",
    ],
  },
];

export function product(id: string): Product {
  const found = products.find((p) => p.id === id);
  if (!found) throw new Error(`Unknown product ${id}`);
  return found;
}

export const CORE_PRODUCT_IDS = ["mypentest", "phishlens", "endpointradar", "myrecon"] as const;
export type CoreProductId = (typeof CORE_PRODUCT_IDS)[number];

export const coreProducts: Product[] = CORE_PRODUCT_IDS.map((id) => product(id));
