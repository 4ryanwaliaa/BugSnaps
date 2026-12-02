import type { PromoPage } from "@/lib/promo-clusters/types";

export const MYRECON_PROMO_PAGES: PromoPage[] = [
  {
    slug: "brand-protection-osint-myrecon",
    productId: "myrecon",
    category: "Industries",
    breadcrumbLabel: "Brand Protection OSINT",
    title: "Brand Impersonation & Footprint OSINT: MyRecon",
    description:
      "Investigate lookalike domains, WHOIS timelines, DNS records, and public username leads with MyRecon web, Android, and open-source CLI.",
    eyebrow: "MyRecon · Brand Protection",
    h1: "Investigating Brand Impersonation and Lookalike Domains with MyRecon",
    lead: "Verify WHOIS registration histories, DNS mail posture, and public username footprints across brand-protection investigations.",
    updated: "2026-12-01",
    overview: {
      heading: "Gathering Public Domain and Handle Leads Without Overclaiming Attribution",
      summary:
        "Brand-protection teams routinely investigate suspicious domains, social handles, and spoofed support accounts claiming affiliation with their company. Confirming when a domain was registered, how its DNS and mail routing are wired, and whether handles overlap publicly speeds up triage.",
      context:
        "MyRecon brings together WHOIS, DNS/MX/SPF lookups, passive IP context, and username searches across `myrecon.xyz` and Android—while emphasizing that public matches are investigation leads rather than proof of legal identity. Brand-protection teams gather registrar abuse contacts and timestamped evidence cleanly before filing complaints.",
    },
    keyChecks: [
      {
        title: "WHOIS Registration & Registrar Timelines",
        detail:
          "Inspects creation dates, registrar changes, and status flags on suspect brand-impersonation domains.",
        signal: "Recent registration timelines inconsistent with official company history",
      },
      {
        title: "DNS, MX, TXT & SPF Posture",
        detail:
          "Reviews whether lookalike domains carry active MX/SPF mail records configured to send impersonation emails.",
        signal: "Active mail infrastructure on newly spotted brand domains",
      },
      {
        title: "Cross-Platform Username Leads",
        detail:
          "Checks public handle presence across supported platforms to spot unauthorized brand impersonation accounts.",
        signal: "Public profile leads requiring analyst corroboration",
      },
    ],
    workflowSteps: [
      {
        title: "Check Suspicious Domain WHOIS & DNS in MyRecon",
        detail:
          "Query creation dates, nameservers, and MX/SPF records on suspected lookalikes.",
      },
      {
        title: "Inspect TLS Certs & Headers With Community CLI",
        detail:
          "Use `open-source/community-tools/myrecon-cli` locally to inspect X.509 SANs and passive security headers cleanly.",
      },
      {
        title: "Corroborate Before Initiating Takedowns",
        detail:
          "Verify public leads independently and pair suspicious link triage with PhishLens.",
      },
    ],
    remediationAndLimits: {
      heading: "Evidence Standards in Brand Investigations",
      remediation:
        "Publish `DMARC p=reject` across official and defensive brand domains, monitor registrar expiration locks, and document registrar abuse contacts for verified impersonation infrastructure.",
      scopeLimit:
        "Username matches, shared CDN IPs, and redacted WHOIS privacy records are investigative leads rather than definitive legal proof of identity or domain ownership.",
    },
    faqs: [
      {
        question: "Does a matching username across platforms prove the same person owns both?",
        answer:
          "No. Matching handles are public-source leads only—common names collide constantly and require independent corroboration.",
      },
      {
        question: "Can MyRecon help check whether a suspicious domain can send email?",
        answer:
          "Yes, inspecting MX, TXT, and SPF DNS records reveals whether mail routing is configured.",
      },
      {
        question: "Is MyRecon available on mobile as well as web?",
        answer:
          "Yes, MyRecon runs on the web (`myrecon.xyz`) and Android 11+.",
      },
    ],
    relatedSlugs: ["lookalike-domain-myrecon", "whois-timeline-myrecon", "dns-mx-spf-myrecon"],
  },
  {
    slug: "threat-intel-osint-myrecon",
    productId: "myrecon",
    category: "Industries",
    breadcrumbLabel: "Threat Intel Enrichment",
    title: "Threat Intel Domain & IP Context via MyRecon",
    description:
      "Enrich suspicious domains, passive IP context, TLS certificate SANs, and WHOIS records using MyRecon and the Apache-2.0 Community CLI.",
    eyebrow: "MyRecon · Threat Intelligence",
    h1: "Domain, DNS, and TLS Infrastructure Enrichment with MyRecon",
    lead: "Pivot from indicator hostnames to WHOIS dates, DNS records, X.509 SAN lists, and passive HTTP header profiles cleanly.",
    updated: "2026-11-30",
    overview: {
      heading: "Fast Passive Infrastructure Context Without Noisy Active Scans",
      summary:
        "Threat intelligence analysts need rapid context on newly observed hostnames and IPs—creation age, nameserver clusters, certificate Subject Alternative Names, and passive header stacks—before deciding how to classify unfamiliar external infrastructure.",
      context:
        "MyRecon pairs web/Android OSINT workflows with `myrecon-cli`, a zero-dependency Python 3.9+ tool providing strict domain allowlists, private-IP blocking, X.509 certificate inspection, and passive HTTP header grading without active scanning. Threat analysts distinguish freshly minted disposable infrastructure from established hosting clusters cleanly.",
    },
    keyChecks: [
      {
        title: "Passive DNS & MX/TXT Pivots",
        detail:
          "Examines DNS record sets and optional Cloudflare DNS-over-HTTPS JSON responses to map host resolution.",
        signal: "Nameserver, mail, and TXT verification clues",
      },
      {
        title: "X.509 Certificate & SAN Inspection",
        detail:
          "Uses MyRecon Community CLI to read TLS protocol versions, certificate expiry, and Subject Alternative Names cleanly.",
        signal: "Shared hosting SANs or short-lived automated certificates",
      },
      {
        title: "Passive IP & WHOIS Correlation",
        detail:
          "Combines ASN/IP context with domain registration timelines to distinguish long-standing infrastructure from disposable setups.",
        signal: "Corroborated domain age and hosting context",
      },
    ],
    workflowSteps: [
      {
        title: "Normalize & Scope Target Domain",
        detail:
          "Ensure targets match authorized investigation allowlists using `myrecon_community check-scope`.",
      },
      {
        title: "Inspect WHOIS, DNS & IP Context",
        detail:
          "Review creation dates, nameserver clusters, and mail records in MyRecon.",
      },
      {
        title: "Inspect TLS & Headers Locally via CLI",
        detail:
          "Capture X.509 expiry/SAN metadata and HTTP header grading for threat notes.",
      },
    ],
    remediationAndLimits: {
      heading: "Separating Infrastructure Clues From Attribution",
      remediation:
        "Cross-reference multiple independent technical indicators (WHOIS dates, DNS/MX records, and TLS certificate SANs) before attributing shared-hosting infrastructure to a single actor or campaign.",
      scopeLimit:
        "MyRecon Community CLI runs scoped passive configuration, DNS, and TLS handshake checks rather than querying full historical passive-DNS databases or active vulnerability probes.",
    },
    faqs: [
      {
        question: "Does MyRecon Community CLI protect against accidental scans of private RFC 1918 IPs?",
        answer:
          "Yes, it blocks private and loopback IP addresses by default and enforces explicit domain/CIDR allowlists.",
      },
      {
        question: "Can threat intel teams export MyRecon research?",
        answer:
          "Yes, structured JSON/CSV exports support repeatable research documentation and sharing.",
      },
      {
        question: "Does MyRecon feed targets directly into MyPentest scans?",
        answer:
          "No. MyRecon is an independent OSINT research product; MyPentest requires separate domain ownership verification via DNS TXT.",
      },
    ],
    relatedSlugs: ["tls-x509-cli-myrecon", "whois-timeline-myrecon", "scope-cidr-guard-myrecon"],
  },
  {
    slug: "due-diligence-osint-myrecon",
    productId: "myrecon",
    category: "Industries",
    breadcrumbLabel: "M&A & Due Diligence",
    title: "M&A Public Footprint & TLS Checks via MyRecon",
    description:
      "Assess external domain posture, breach exposure, DNS/SPF records, and TLS hygiene non-intrusively during M&A due diligence with MyRecon.",
    eyebrow: "MyRecon · M&A & Investment Due Diligence",
    h1: "Non-Intrusive External Footprint Reviews for M&A Due Diligence",
    lead: "Inspect public WHOIS ownership, email authentication (SPF/DMARC), TLS expiry, and breach exposure leads before closing.",
    updated: "2026-11-28",
    overview: {
      heading: "Checking Public Security Hygiene Without Touching Private Systems",
      summary:
        "Early-stage investment and acquisition diligence often happens before technical teams gain staging credentials or written authorization for active penetration testing. Public-source hygiene already reveals substantial evidence about operational security maturity.",
      context:
        "MyRecon and `myrecon-cli` let diligence teams review domain registration hygiene, email SPF/DMARC posture, TLS certificate health, HTTP security headers, and supported breach exposure publicly without touching internal targets.",
    },
    keyChecks: [
      {
        title: "Domain Registration & Ownership Hygiene",
        detail:
          "Checks WHOIS registrar details, expiry dates, and domain lock indicators on key corporate assets.",
        signal: "Lapsed renewals or fragmented domain governance",
      },
      {
        title: "Email Breach & Credential Exposure Leads",
        detail:
          "Checks corporate email domains against supported breach exposure records to flag legacy credential reuse risks.",
        signal: "Historical breach exposure requiring MFA/password verification",
      },
      {
        title: "TLS Expiry & HTTP Header Grading",
        detail:
          "Inspects public TLS handshake protocols, X.509 expiry, HSTS, and CSP headers via `myrecon-cli`.",
        signal: "Expiring certs or missing baseline browser security headers",
      },
    ],
    workflowSteps: [
      {
        title: "Inventory Target Public Domains",
        detail:
          "List main corporate and product domains scoped for non-intrusive external review.",
      },
      {
        title: "Review DNS, WHOIS & Breach Exposure",
        detail:
          "Run passive lookups in MyRecon web or Android app cleanly.",
      },
      {
        title: "Transition to Authorized Pentest Post-LOI",
        detail:
          "Once written consent and staging DNS control exist, scope separate web testing with MyPentest or BugSnaps experts.",
      },
    ],
    remediationAndLimits: {
      heading: "Strict Legal Separation Between Passive OSINT and Active Pentesting",
      remediation:
        "Highlight missing DMARC policies, expiring TLS certificates, or historical employee breach exposures as clean post-close remediation items in diligence memos.",
      scopeLimit:
        "Passive public OSINT never evaluates internal application authorization or backend code; always obtain written consent and DNS TXT control before active web testing.",
    },
    faqs: [
      {
        question: "Is passive MyRecon review legal during early diligence before an active pentest agreement?",
        answer:
          "Public WHOIS, DNS, TLS handshake, and breach-exposure lookups inspect publicly visible records; always respect target terms and scope active testing separately.",
      },
      {
        question: "Does a MyRecon footprint review replace a pre-acquisition penetration test?",
        answer:
          "No. Passive OSINT surfaces external hygiene and public leads, while application security requires authorized MyPentest or expert testing.",
      },
      {
        question: "Can we inspect TLS certificates and CSP headers without active fuzzing?",
        answer:
          "Yes, `open-source/community-tools/myrecon-cli` inspects TLS certificates and passive HTTP response headers cleanly.",
      },
    ],
    relatedSlugs: ["tprm-vendor-risk-myrecon", "http-header-csp-myrecon", "authorized-scope-myrecon"],
  },
  {
    slug: "journalism-osint-myrecon",
    productId: "myrecon",
    category: "Industries",
    breadcrumbLabel: "Investigative Journalism",
    title: "Journalist Public-Source OSINT Tools: MyRecon",
    description:
      "Research public domain timelines, DNS links, and username leads with MyRecon on web and Android 11+ while respecting attribution limits.",
    eyebrow: "MyRecon · Journalism & Research",
    h1: "Structured Public-Source OSINT Workflows for Journalists and Researchers",
    lead: "Verify domain creation timelines, nameserver overlaps, and public profile leads responsibly with clear corroboration discipline.",
    updated: "2026-11-26",
    overview: {
      heading: "Verifying Digital Footprints With Rigorous Evidence Standards",
      summary:
        "Investigative journalists verifying suspicious disinformation sites, shell vendor portals, or public social footprints need reliable access to WHOIS creation dates, DNS/IP clues, and cross-platform username lookups—both on desktop and in the field.",
      context:
        "MyRecon provides unified OSINT lookups on web (`myrecon.xyz`) and Android 11+, emphasizing that automated public matches are investigative leads that still require multi-source human corroboration before editorial publication. Field reporters trace WHOIS registration timelines and nameserver clusters without mistaking shared CDN IPs for single ownership.",
    },
    keyChecks: [
      {
        title: "Domain Creation & Registrar Timeline",
        detail:
          "Verifies whether a purported 'long-standing news or civic site' was actually registered weeks ago.",
        signal: "WHOIS creation date discrepancies contradicting site claims",
      },
      {
        title: "DNS, MX & Hosting Context",
        detail:
          "Maps nameservers, mail records, and IP context to spot shared infrastructure across related domains.",
        signal: "Technical infrastructure overlaps worthy of deeper reporting",
      },
      {
        title: "Cross-Platform Username Correlation",
        detail:
          "Checks public profile availability across supported platforms to trace public handle reuse.",
        signal: "Candidate profile leads needing secondary editorial verification",
      },
    ],
    workflowSteps: [
      {
        title: "Start With Domain & Handle Baselines",
        detail:
          "Query suspect domains and public usernames in MyRecon web or Android app.",
      },
      {
        title: "Export Structured Findings With Timestamps",
        detail:
          "Save JSON/CSV exports so investigative notes capture exact lookup dates.",
      },
      {
        title: "Corroborate Through Independent Sources",
        detail:
          "Never treat a single username match or shared IP on cloud hosting as sole proof of attribution.",
      },
    ],
    remediationAndLimits: {
      heading: "Responsible Public-Source Attribution",
      remediation:
        "Archive dated screenshots, TLS certificate details, DNS records, and WHOIS outputs alongside secondary documentary verification so editorial claims remain verifiable even if pages go offline.",
      scopeLimit:
        "Shared CDN and cloud IPs, registrar WHOIS privacy proxies, and common handles frequently overlap between completely unrelated entities and websites.",
    },
    faqs: [
      {
        question: "Does a shared IP address in MyRecon prove two websites share an owner?",
        answer:
          "No. Modern CDNs, cloud providers, and shared hosts place thousands of unrelated sites behind identical IP addresses.",
      },
      {
        question: "Can journalists use MyRecon on Android phones in the field?",
        answer:
          "Yes, the MyRecon Android app supports Android 11+ alongside the `myrecon.xyz` web interface.",
      },
      {
        question: "Does MyRecon Pro have a 7-day free trial?",
        answer:
          "Yes, MyRecon Free Web & Android is free, and MyRecon Pro (₹299/mo or US$3.99/mo) includes a 7-day trial preview.",
      },
    ],
    relatedSlugs: ["public-attribution-limits-myrecon", "whois-timeline-myrecon", "android-mobile-osint-myrecon"],
  },
  {
    slug: "corporate-security-osint-myrecon",
    productId: "myrecon",
    category: "Industries",
    breadcrumbLabel: "Corporate Exposure Audits",
    title: "Corporate Public Exposure Audits via MyRecon",
    description:
      "Audit corporate email breach exposure, forgotten subdomains, DNS/SPF posture, and TLS expiry across company domains with MyRecon.",
    eyebrow: "MyRecon · Corporate Attack Surface",
    h1: "Corporate Digital Footprint and Exposure Audits with MyRecon",
    lead: "Discover exposed employee breach records, expiring TLS certificates, weak SPF/DMARC records, and legacy subdomains proactively.",
    updated: "2026-11-29",
    overview: {
      heading: "Seeing Your Organization's Public Footprint Before Adversaries Do",
      summary:
        "Marketing microsites, forgotten regional domains, expiring SSL certs, and corporate email addresses appearing in third-party data breaches accumulate quietly as organizations scale across teams and agencies.",
      context:
        "MyRecon helps corporate security teams monitor public domain DNS/WHOIS records, supported email breach exposures, and TLS/HTTP header posture across web, Android, and local Apache-2.0 CLI workflows cleanly. IT leads retire forgotten campaign sites, enforce DMARC on parked domains, and prompt password rotation after historical leaks.",
    },
    keyChecks: [
      {
        title: "Employee Email Breach Exposure Checks",
        detail:
          "Identifies corporate email addresses appearing in supported public breach corpuses so IT prompts password/MFA hygiene.",
        signal: "Exposed accounts requiring credential rotation",
      },
      {
        title: "DNS, SPF & MX Configuration Review",
        detail:
          "Audits domain TXT/SPF/MX posture across primary and auxiliary company domains.",
        signal: "Missing SPF/DMARC protections on secondary brand domains",
      },
      {
        title: "TLS Expiry & Passive Header Grading",
        detail:
          "Uses `myrecon-cli` to check X.509 expiry windows and HSTS/CSP posture across authorized corporate hostnames.",
        signal: "Expiring certificates or missing edge security headers",
      },
    ],
    workflowSteps: [
      {
        title: "Inventory Corporate Domains & Executive Addresses",
        detail:
          "List owned primary, regional, and campaign domains inside an authorized scope allowlist.",
      },
      {
        title: "Run Footprint & Breach Checks in MyRecon",
        detail:
          "Check domain DNS, WHOIS, subdomains, and supported breach exposures.",
      },
      {
        title: "Verify Active Web Vulnerabilities Separately",
        detail:
          "If a forgotten subdomain needs active security testing, verify DNS TXT ownership separately inside MyPentest.",
      },
    ],
    remediationAndLimits: {
      heading: "From Public Discovery to Concrete Hardening",
      remediation:
        "Decommission unused campaign subdomains promptly, enforce `DMARC p=reject` across parked domains, renew expiring TLS certificates, and enforce hardware MFA where historical breaches appear.",
      scopeLimit:
        "MyRecon operates purely on public OSINT and passive header/TLS checks; active vulnerability probing belongs separately in MyPentest on DNS-verified domains.",
    },
    faqs: [
      {
        question: "Does MyRecon automatically launch active pentest scans on discovered subdomains?",
        answer:
          "No. MyRecon and MyPentest are separate products; MyPentest only runs active checks on domains you explicitly verify via DNS TXT.",
      },
      {
        question: "Can employees check their own personal exposure too?",
        answer:
          "Yes, MyRecon Free Web & Android lets individuals check username and email exposure responsibly.",
      },
      {
        question: "What does MyRecon Pro cost?",
        answer:
          "MyRecon Pro is ₹299/month (INR) or US$3.99/month (USD) with a 7-day free trial, or included in the All-Tools Bundle.",
      },
    ],
    relatedSlugs: ["email-breach-triage-myrecon", "subdomain-passive-ip-myrecon", "executive-exposure-myrecon"],
  },
  {
    slug: "pentest-prep-osint-myrecon",
    productId: "myrecon",
    category: "Industries",
    breadcrumbLabel: "Red-Team Pre-Engagement",
    title: "Pre-Engagement OSINT Discovery via MyRecon",
    description:
      "Map authorized client WHOIS, DNS, subdomains, TLS SANs, and passive HTTP headers cleanly with MyRecon before manual red-team testing.",
    eyebrow: "MyRecon · Pre-Engagement OSINT",
    h1: "Structured Pre-Engagement OSINT Discovery with MyRecon",
    lead: "Gather public WHOIS, DNS, TLS SAN, and passive IP context cleanly inside strict domain/CIDR scope boundaries.",
    updated: "2026-12-01",
    overview: {
      heading: "Disciplined Passive Reconnaissance Before Active Testing Begins",
      summary:
        "Every structured penetration test or red-team engagement starts with passive OSINT—confirming which domains, nameservers, mail servers, and TLS Subject Alternative Names actually belong to the authorized client before sending a single active probe.",
      context:
        "MyRecon provides web and Android OSINT lookups while `open-source/community-tools/myrecon-cli` enforces explicit domain allowlists and private/loopback IP blocking while inspecting TLS certificates and passive HTTP headers cleanly. Engagement leads document external DNS and SAN discoveries accurately before separately verifying authorized web targets.",
    },
    keyChecks: [
      {
        title: "Strict Scope & CIDR Boundary Guard",
        detail:
          "`myrecon_community check-scope` validates target URLs against approved domain allowlists and blocks RFC 1918/loopback IPs.",
        signal: "Guardrail preventing accidental out-of-scope recon",
      },
      {
        title: "TLS Certificate SAN Asset Leads",
        detail:
          "Extracts Subject Alternative Names from public X.509 handshakes to spot related authorized hostnames.",
        signal: "Sanctioned hostname leads for scope confirmation",
      },
      {
        title: "WHOIS & Passive Header Baseline",
        detail:
          "Documents domain ownership records, DNS posture, and baseline CSP/HSTS headers in clean JSON/CSV exports.",
        signal: "Reproducible passive workpapers prior to active testing",
      },
    ],
    workflowSteps: [
      {
        title: "Lock Client Allowlist in `myrecon-cli`",
        detail:
          "Configure authorized domains and CIDRs before running automated queries.",
      },
      {
        title: "Collect Passive DNS, WHOIS & TLS Context",
        detail:
          "Gather public footprint leads via MyRecon and confirm every discovered asset sits inside written client scope.",
      },
      {
        title: "Authorize Active Web Tests Separately",
        detail:
          "Confirm DNS TXT verification or written client scope separately before running MyPentest or manual testing.",
      },
    ],
    remediationAndLimits: {
      heading: "Clean Separation of Passive OSINT and Active Scanning",
      remediation:
        "Always confirm discovered TLS SAN hostnames or passive subdomains belong legally to the client organization before adding them to any active testing scope.",
      scopeLimit:
        "MyRecon operates independently from MyPentest and does not automatically pipe or push discovered targets into active penetration tests; each target requires separate explicit verification.",
    },
    faqs: [
      {
        question: "Does MyRecon automatically feed discovered subdomains into MyPentest?",
        answer:
          "No. MyRecon and MyPentest are independent tools; any domain tested in MyPentest must be verified separately via DNS TXT.",
      },
      {
        question: "How does `myrecon-cli` prevent hitting internal localhost or RFC 1918 targets?",
        answer:
          "The Community CLI resolves targets and blocks private and loopback IP ranges by default.",
      },
      {
        question: "Is `myrecon-cli` open source?",
        answer:
          "Yes, under Apache-2.0 at `open-source/community-tools/myrecon-cli`.",
      },
    ],
    relatedSlugs: ["authorized-scope-myrecon", "scope-cidr-guard-myrecon", "red-team-prep-myrecon"],
  },
  {
    slug: "username-correlation-myrecon",
    productId: "myrecon",
    category: "Workflows & Threats",
    breadcrumbLabel: "Username Footprint Leads",
    title: "Cross-Platform Username OSINT in MyRecon",
    description:
      "Search public username footprints across platforms with MyRecon on web and Android—designed for leads with clear attribution boundaries.",
    eyebrow: "MyRecon · Identity & Handle Leads",
    h1: "Cross-Platform Username Footprint Searches with MyRecon",
    lead: "Explore where a public handle appears across supported platforms while treating matches accurately as investigative leads.",
    updated: "2026-11-30",
    overview: {
      heading: "Fast Handle Discovery Paired With Responsible Interpretation",
      summary:
        "Investigators reviewing brand impersonation, fraud accounts, or personal digital exposure often start with a single handle. Manually checking dozens of social and developer platforms is slow, inconsistent, and error-prone.",
      context:
        "MyRecon automates public username searches across supported platforms on `myrecon.xyz` and Android 11+, returning structured profile leads while reminding analysts that identical usernames frequently belong to unrelated people. Individuals and fraud reviewers inspect profile metadata carefully before linking handles or closing old accounts.",
    },
    keyChecks: [
      {
        title: "Multi-Platform Public Handle Lookup",
        detail:
          "Queries supported public profile endpoints across social, developer, and community platforms in one workflow.",
        signal: "Consolidated list of public profile URLs matching the handle",
      },
      {
        title: "False-Positive & Collision Awareness",
        detail:
          "Highlights that common handles (`alex`, `dev99`) match unrelated individuals unless corroborated by bio, avatar, or links.",
        signal: "Evidence-first lead framing without fabricated certainty",
      },
      {
        title: "Personal Footprint Self-Audit",
        detail:
          "Lets individuals locate forgotten legacy accounts tied to their own handles for cleanup or deletion.",
        signal: "Actionable list of old public profiles to close",
      },
    ],
    workflowSteps: [
      {
        title: "Enter Target Handle in MyRecon",
        detail:
          "Run a lookup on `myrecon.xyz` or the Android app.",
      },
      {
        title: "Inspect Matching Profiles Manually",
        detail:
          "Compare bios, linked websites, timestamps, and unique identifiers to filter coincidental collisions.",
      },
      {
        title: "Pair With Email & Domain Checks",
        detail:
          "Check linked domains or public emails separately when corroborating brand impersonation.",
      },
    ],
    remediationAndLimits: {
      heading: "Leads, Not Proof of Identity",
      remediation:
        "Audit your own personal handles once a year, tighten profile privacy settings, and delete dormant social, developer, or forum accounts you no longer actively maintain.",
      scopeLimit:
        "Platform rate limits, anti-bot gates, and user privacy controls affect lookup visibility; coverage varies by platform and never constitutes proof of identity on its own.",
    },
    faqs: [
      {
        question: "If MyRecon finds the same username on two sites, is it definitely the same person?",
        answer:
          "No. Matches are investigative leads only; common handles frequently belong to completely different people.",
      },
      {
        question: "Can I use MyRecon to clean up my own online footprint?",
        answer:
          "Yes—finding old public profiles tied to your username is a great first step alongside BugSnaps Personal guidance.",
      },
      {
        question: "Is username search included in the free MyRecon plan?",
        answer:
          "Yes, MyRecon Free Web & Android provides public-source lookups at no cost.",
      },
    ],
    relatedSlugs: ["digital-footprint-cleanup-myrecon", "public-attribution-limits-myrecon", "journalism-osint-myrecon"],
  },
  {
    slug: "email-breach-triage-myrecon",
    productId: "myrecon",
    category: "Workflows & Threats",
    breadcrumbLabel: "Email Breach Exposure",
    title: "Email & Password Breach Exposure Check: MyRecon",
    description:
      "Check supported email breach and password-exposure records using MyRecon on web and Android to prioritize credential rotation and MFA.",
    eyebrow: "MyRecon · Exposure Intelligence",
    h1: "Triaging Email Breach and Password Exposure Leads with MyRecon",
    lead: "Identify whether corporate or personal addresses appear in supported breach datasets so teams rotate reused passwords immediately.",
    updated: "2026-12-01",
    overview: {
      heading: "Finding Legacy Credential Leaks Before Credential Stuffing Strikes",
      summary:
        "Employees frequently register on third-party newsletters, developer forums, or conference portals with corporate emails—and reuse passwords elsewhere. When a third party suffers a breach years later, automated credential stuffing hits corporate logins.",
      context:
        "MyRecon checks supported email breach and password-exposure indicators across web (`myrecon.xyz`) and Android 11+, giving individuals and security teams clear, factual triggers for credential rotation and MFA verification. Security responders prioritize privileged admin and executive mailboxes first so reused legacy passwords are retired rapidly.",
    },
    keyChecks: [
      {
        title: "Supported Email Breach Lookup",
        detail:
          "Queries supported breach intelligence sources to surface historical third-party incidents tied to an email address.",
        signal: "List of exposed breach sources and data classes where available",
      },
      {
        title: "Password-Exposure Verification",
        detail:
          "Checks password-exposure indicators safely so users know when a legacy password must be retired everywhere.",
        signal: "Clear exposure flag prompting unique password manager updates",
      },
      {
        title: "Domain-Wide Executive Hygiene",
        detail:
          "Helps security leads check leadership and admin mailboxes proactively during risk reviews.",
        signal: "Prioritized list of high-privilege accounts needing MFA confirmation",
      },
    ],
    workflowSteps: [
      {
        title: "Check Work or Personal Email in MyRecon",
        detail:
          "Run supported exposure lookups on `myrecon.xyz` or Android 11+.",
      },
      {
        title: "Rotate Any Reused Passwords Immediately",
        detail:
          "Replace exposed or similar passwords with unique manager-generated credentials.",
      },
      {
        title: "Verify Hardware or App MFA",
        detail:
          "Confirm phishing-resistant MFA is active on email, cloud, and banking accounts.",
      },
    ],
    remediationAndLimits: {
      heading: "Turning Breach Awareness Into Immediate Action",
      remediation:
        "Never reuse passwords across work and third-party SaaS apps, audit active OAuth session grants on any exposed mailbox, and enable hardware or app MFA everywhere supported.",
      scopeLimit:
        "Breach visibility depends on supported public and indexed datasets; an empty lookup result never guarantees an address or password hasn't been exposed privately.",
    },
    faqs: [
      {
        question: "If MyRecon shows no breach hits for my email, can I safely reuse my password?",
        answer:
          "Never reuse passwords. Unindexed or private credential leaks exist outside public datasets, so always use unique passwords and MFA.",
      },
      {
        question: "Does MyRecon check password exposure safely?",
        answer:
          "Yes, password-exposure checks are designed to evaluate exposure without publishing plaintext passwords.",
      },
      {
        question: "Can organizations use MyRecon alongside PhishLens for employee protection?",
        answer:
          "Yes—both tools (plus MyPentest and EndpointRadar EDR) are available together in the All-Tools Bundle.",
      },
    ],
    relatedSlugs: ["executive-exposure-myrecon", "corporate-security-osint-myrecon", "digital-footprint-cleanup-myrecon"],
  },
  {
    slug: "whois-timeline-myrecon",
    productId: "myrecon",
    category: "Workflows & Threats",
    breadcrumbLabel: "WHOIS Registration Timeline",
    title: "WHOIS Domain Timeline & Age Audits: MyRecon",
    description:
      "Inspect WHOIS creation dates, expiry, registrars, and update timestamps in MyRecon to spot newly spun-up phishing and scam domains.",
    eyebrow: "MyRecon · Domain Forensics",
    h1: "Investigating Domain Age and WHOIS Timelines with MyRecon",
    lead: "Spot freshly registered lookalike domains, registrar anomalies, and upcoming domain expirations in seconds.",
    updated: "2026-11-28",
    overview: {
      heading: "Why Creation Dates Often Expose Impersonation Instantly",
      summary:
        "A domain claiming to represent a ten-year-old supplier, law firm, or financial institution—yet registered 72 hours ago via a privacy proxy—is one of the fastest indicators in brand protection and vendor risk triage.",
      context:
        "MyRecon surfaces WHOIS registration dates, update timestamps, expiration windows, and registrar records cleanly on web and Android alongside DNS and passive IP context without noisy scraping. Fraud and security teams distinguish freshly minted impersonation domains from established partners even when registrant contacts are redacted.",
    },
    keyChecks: [
      {
        title: "Creation & Last-Updated Timestamps",
        detail:
          "Displays domain birth date and recent modification timestamps to spot freshly spun-up or recently hijacked domains.",
        signal: "Very young domain age or sudden nameserver transfer timestamps",
      },
      {
        title: "Registrar & Status Flags",
        detail:
          "Identifies sponsoring registrar, abuse contacts, and EPP lock statuses (`clientTransferProhibited`).",
        signal: "Registrar details needed for brand abuse reporting",
      },
      {
        title: "Expiration Monitoring on Owned Domains",
        detail:
          "Helps companies double-check renewal dates on secondary or campaign domains before hijackers snatch them.",
        signal: "Approaching expiry dates on portfolio domains",
      },
    ],
    workflowSteps: [
      {
        title: "Query Suspect or Owned Domain WHOIS",
        detail:
          "Enter the domain in MyRecon to retrieve registration dates and registrar contacts.",
      },
      {
        title: "Cross-Check Against DNS & TLS Age",
        detail:
          "Pair WHOIS creation dates with DNS records and `myrecon-cli` TLS certificate start dates.",
      },
      {
        title: "Verify Brand Links Separately in PhishLens",
        detail:
          "Inspect suspicious URLs from newly registered domains safely inside PhishLens.",
      },
    ],
    remediationAndLimits: {
      heading: "Understanding RDAP/WHOIS Privacy Redaction",
      remediation:
        "Enable registrar transfer locks (`clientTransferProhibited`), two-factor registrar access, and auto-renewal on all corporate domains, including defensive brand lookalikes.",
      scopeLimit:
        "GDPR and registrar privacy rules routinely redact personal registrant contact names; rely on registration dates, sponsoring registrars, and technical DNS/TLS signals instead.",
    },
    faqs: [
      {
        question: "Why do most WHOIS lookups today hide the owner's personal name?",
        answer:
          "Registrar privacy services and GDPR regulations redact personal contact details, though creation dates, registrars, and nameservers remain visible.",
      },
      {
        question: "Are all newly registered domains malicious?",
        answer:
          "No—startups launch new domains daily. Treat young domain age as context alongside brand similarity and email/link behavior.",
      },
      {
        question: "Can MyRecon help find a registrar's abuse email for takedowns?",
        answer:
          "Yes, WHOIS registrar records typically identify the sponsoring registrar handling abuse reports.",
      },
    ],
    relatedSlugs: ["brand-protection-osint-myrecon", "lookalike-domain-myrecon", "dns-mx-spf-myrecon"],
  },
  {
    slug: "dns-mx-spf-myrecon",
    productId: "myrecon",
    category: "Workflows & Threats",
    breadcrumbLabel: "DNS, MX & SPF Posture",
    title: "DNS, MX, TXT & SPF Posture OSINT: MyRecon",
    description:
      "Inspect A, AAAA, MX, NS, and TXT/SPF records using MyRecon and Community CLI to audit mail spoofing exposure and infrastructure links.",
    eyebrow: "MyRecon · DNS & Mail Posture",
    h1: "Auditing DNS, MX, TXT, and SPF Posture with MyRecon",
    lead: "Verify mail-routing records, spot missing SPF/DMARC protections on parked domains, and map external DNS dependencies cleanly.",
    updated: "2026-11-29",
    overview: {
      heading: "DNS Records Reveal Both Infrastructure Maps and Spoofing Gaps",
      summary:
        "Missing SPF or DMARC records on secondary and parked corporate domains allow attackers to spoof your brand effortlessly—while inspecting TXT records (verification tokens for SaaS tools) reveals third-party service footprints and stale cloud links.",
      context:
        "MyRecon inspects DNS A, AAAA, MX, NS, and TXT records alongside optional Cloudflare DNS-over-HTTPS JSON parsing in `myrecon-cli` so teams catch missing mail protections quickly. Auditors verify whether secondary and parked corporate domains advertise strict `v=spf1 -all` and `p=reject` DMARC records against spoofing.",
    },
    keyChecks: [
      {
        title: "SPF & DMARC TXT Inspection",
        detail:
          "Checks TXT records for `v=spf1` and `_dmarc` policies across primary and secondary company domains.",
        signal: "Permissive `+all` / `?all` SPF or missing DMARC policies",
      },
      {
        title: "MX & Nameserver Architecture",
        detail:
          "Identifies mail providers (Google Workspace, Microsoft 365, custom relays) and authoritative DNS hosts.",
        signal: "Dangling MX records or unexpected third-party mail relays",
      },
      {
        title: "Cloudflare DoH JSON Support in CLI",
        detail:
          "`myrecon-cli` pairs local socket resolution with optional Cloudflare DNS-over-HTTPS parsing cleanly.",
        signal: "Portable DNS inspection for automated research scripts",
      },
    ],
    workflowSteps: [
      {
        title: "Query Company & Lookalike Domains",
        detail:
          "Inspect A, MX, NS, and TXT records in MyRecon web or `myrecon-cli`.",
      },
      {
        title: "Lock Down Parked Domains",
        detail:
          "Publish `v=spf1 -all` and `v=DMARC1; p=reject;` on defensive/parked domains that should never send mail.",
      },
      {
        title: "Clean Up Stale Verification TXT Records",
        detail:
          "Audit old third-party SaaS verification tokens and stale DNS records pointing to decommissioned hosts.",
      },
    ],
    remediationAndLimits: {
      heading: "Closing Easy Email Spoofing Vectors",
      remediation:
        "Ensure every domain your organization owns—even parked defensive domains with zero websites—publishes restrictive SPF (`v=spf1 -all`) and DMARC (`p=reject`) TXT records.",
      scopeLimit:
        "DNS inspection reveals public records cleanly across primary and auxiliary hosts; verifying private DKIM selector keys requires knowing each active selector string.",
    },
    faqs: [
      {
        question: "Why put SPF and DMARC records on a parked domain with no email?",
        answer:
          "Without explicit `v=spf1 -all` and `p=reject` records, spammers can forge emails using your parked domain name.",
      },
      {
        question: "Does MyRecon support DNS-over-HTTPS lookups?",
        answer:
          "Yes, `myrecon-cli` includes optional Cloudflare DNS-over-HTTPS JSON parsing alongside local resolution.",
      },
      {
        question: "How does this relate to PhishLens `.eml` checks?",
        answer:
          "MyRecon checks public domain DNS/SPF posture, whereas PhishLens CLI inspects Authentication-Results inside received `.eml` emails.",
      },
    ],
    relatedSlugs: ["brand-protection-osint-myrecon", "corporate-security-osint-myrecon", "cloudflare-doh-myrecon"],
  },
  {
    slug: "subdomain-passive-ip-myrecon",
    productId: "myrecon",
    category: "Workflows & Threats",
    breadcrumbLabel: "Subdomains & Passive IP",
    title: "Subdomain & Passive IP Context via MyRecon",
    description:
      "Explore public subdomains, IP ownership, ASN context, and TLS SAN leads with MyRecon while keeping active pentest scopes separate.",
    eyebrow: "MyRecon · Attack Surface Context",
    h1: "Exploring Subdomains and Passive IP Context with MyRecon",
    lead: "Surface forgotten subdomains, cloud-hosting IPs, and certificate SAN overlaps passively without noisy brute-force DNS floods.",
    updated: "2026-11-27",
    overview: {
      heading: "Mapping Public Subdomain Clues Responsibly",
      summary:
        "Forgotten dev portals, legacy staging subdomains, and orphaned CNAME records create quiet exposure gaps for corporate security teams. Passive OSINT reveals what public TLS certificates, nameservers, and DNS records already advertise globally.",
      context:
        "MyRecon aggregates passive IP, DNS, and domain context alongside `myrecon-cli` X.509 SAN inspection—helping researchers map public attack surfaces cleanly before deciding which owned subdomains warrant separate verified active testing. Infrastructure teams spot dangling third-party CNAMEs and legacy staging endpoints quickly.",
    },
    keyChecks: [
      {
        title: "Passive IP & Hosting Provider Context",
        detail:
          "Resolves public IP addresses and checks hosting/ASN context to distinguish cloud CDNs from dedicated origin servers.",
        signal: "Origin vs. proxy hosting separation",
      },
      {
        title: "X.509 Certificate SAN Discovery",
        detail:
          "`myrecon-cli` reads Subject Alternative Names exposed in public TLS certificates cleanly.",
        signal: "Related hostnames sharing TLS certificates",
      },
      {
        title: "Dangling CNAME Review Cues",
        detail:
          "Highlights subdomains pointing to third-party cloud platforms so owners verify no unclaimed SaaS targets remain.",
        signal: "Candidate dangling-DNS review items",
      },
    ],
    workflowSteps: [
      {
        title: "Define Approved Domain Scope First",
        detail:
          "Lock target domain allowlists in `myrecon-cli` before running automated checks.",
      },
      {
        title: "Gather Passive DNS, IP & SAN Leads",
        detail:
          "Review public records in MyRecon and export JSON/CSV inventories.",
      },
      {
        title: "Decommission Unused Subdomains or Verify Separately",
        detail:
          "Remove stale DNS records, and verify active owned subdomains separately via DNS TXT if testing in MyPentest.",
      },
    ],
    remediationAndLimits: {
      heading: "Decommissioning Beats Monitoring Forgotten Hosts",
      remediation:
        "Delete dangling DNS CNAME and A records pointing to decommissioned cloud apps or expired SaaS trials immediately to eliminate subdomain takeover exposure, and prune unused legacy hostnames quarterly.",
      scopeLimit:
        "MyRecon discovers public infrastructure leads passively through DNS, WHOIS, and TLS SAN records and never automatically launches active MyPentest scans against discovered subdomains without independent verification.",
    },
    faqs: [
      {
        question: "Does MyRecon run aggressive DNS brute-force wordlists?",
        answer:
          "No, MyRecon focuses on passive OSINT context and bounded checks without noisy subdomain brute-forcing.",
      },
      {
        question: "If MyRecon finds an old staging subdomain, can MyPentest scan it right away?",
        answer:
          "Only after you separately verify ownership of that hostname via DNS TXT inside your MyPentest account.",
      },
      {
        question: "Does `myrecon-cli` block internal IP targets like `10.0.0.0/8`?",
        answer:
          "Yes, private and loopback IP addresses are blocked by default.",
      },
    ],
    relatedSlugs: ["tls-x509-cli-myrecon", "corporate-security-osint-myrecon", "pre-pentest-discovery-myrecon"],
  },
  {
    slug: "executive-exposure-myrecon",
    productId: "myrecon",
    category: "Workflows & Threats",
    breadcrumbLabel: "Executive Exposure Audits",
    title: "Executive Digital Footprint Audit: MyRecon",
    description:
      "Audit public username traces, personal domain WHOIS clues, and email breach exposure for founders and executives using MyRecon.",
    eyebrow: "MyRecon · Executive Protection",
    h1: "Executive Digital Footprint and Breach Exposure Audits with MyRecon",
    lead: "Identify leaked historical credentials, public handle reuse, and exposed personal metadata that spear-phishers exploit.",
    updated: "2026-11-28",
    overview: {
      heading: "Seeing What Spear-Phishers Research Before Targeting Leadership",
      summary:
        "Attackers targeting founders, CFOs, and board members spend time collecting old forum usernames, breached personal emails, and forgotten personal domains to craft convincing spear-phishing pretexts, hijack weak accounts, or attempt credential stuffing.",
      context:
        "MyRecon helps security teams audit leadership's public exposure responsibly—checking username leads, supported email breach exposure, and domain WHOIS privacy posture across web (`myrecon.xyz`) and Android 11+. Executive protection leads remove dormant public profiles, enable registrar WHOIS privacy, and prioritize FIDO2 passkey enrollment.",
    },
    keyChecks: [
      {
        title: "Work & Personal Email Breach Checks",
        detail:
          "Reviews executive aliases against supported breach datasets so legacy reused passwords get rotated immediately.",
        signal: "Historical exposure triggers for MFA/password audits",
      },
      {
        title: "Legacy Handle & Profile Discovery",
        detail:
          "Finds forgotten public developer, forum, or social profiles reusing executive handles.",
        signal: "Old accounts ready for privacy tightening or deletion",
      },
      {
        title: "Personal Domain WHOIS Privacy Check",
        detail:
          "Verifies whether executive personal sites or family domains accidentally expose registrant details in WHOIS.",
        signal: "Unredacted WHOIS fields needing registrar privacy enablement",
      },
    ],
    workflowSteps: [
      {
        title: "Run Consent-Based Executive Audit",
        detail:
          "Confirm executive consent and list work/personal aliases and handles.",
      },
      {
        title: "Check Breach & Handle Leads in MyRecon",
        detail:
          "Document exposed third-party breaches and legacy public profiles.",
      },
      {
        title: "Harden MFA & Pair With PhishLens",
        detail:
          "Enroll leadership in hardware passkeys and train EAs to check suspicious links in PhishLens.",
      },
    ],
    remediationAndLimits: {
      heading: "Proactive Executive Hygiene Without Surveillance",
      remediation:
        "Delete unused legacy profiles, enforce password managers with unique credentials across all accounts, enable hardware passkeys, turn on registrar WHOIS privacy on personal domains, and audit executive aliases annually.",
      scopeLimit:
        "MyRecon inspects public-source data only—such as supported breach records, WHOIS privacy status, and handle trails—and requires independent multi-source corroboration before attributing common handles to specific individuals.",
    },
    faqs: [
      {
        question: "Can executives run MyRecon checks themselves on mobile?",
        answer:
          "Yes, via the MyRecon web app or Android 11+ app.",
      },
      {
        question: "Does BugSnaps publish guidance on personal footprint cleanup?",
        answer:
          "Yes, see our BugSnaps Personal page for practical cleanup steps.",
      },
      {
        question: "What should we do if an executive email appears in an older breach?",
        answer:
          "Verify that exact password isn't used anywhere today, rotate shared/similar passwords, and enforce phishing-resistant MFA.",
      },
    ],
    relatedSlugs: ["email-breach-triage-myrecon", "digital-footprint-cleanup-myrecon", "username-correlation-myrecon"],
  },
  {
    slug: "lookalike-domain-myrecon",
    productId: "myrecon",
    category: "Workflows & Threats",
    breadcrumbLabel: "Lookalike Domain Research",
    title: "Lookalike Domain Infrastructure Checks: MyRecon",
    description:
      "Investigate suspected brand typosquats and lookalike domains with MyRecon WHOIS, DNS/MX, TLS SANs, and passive IP lookups.",
    eyebrow: "MyRecon · Domain Investigation",
    h1: "Investigating Suspected Lookalike Domains with MyRecon",
    lead: "Inspect registrar timelines, mail records, and TLS certificates on suspicious lookalike domains before blocking or reporting abuse.",
    updated: "2026-11-30",
    overview: {
      heading: "Separating Coincidental Names From Active Spoofing Infrastructure",
      summary:
        "Not every similar-sounding domain is a malicious clone—some are parked specs, unrelated businesses in another industry, or defensive registrations. Security and brand teams need fast infrastructure evidence before escalating registrar takedowns.",
      context:
        "MyRecon pairs WHOIS creation age, DNS/MX mail records, and passive IP context with `myrecon-cli` TLS certificate and HTTP header checks so investigators build verifiable, dated abuse packets. Brand teams separate harmless coincidental registrations from active lookalike infrastructure configured for spoofed mail or credential capture.",
    },
    keyChecks: [
      {
        title: "WHOIS Age & Registrar Verification",
        detail:
          "Checks whether the suspect domain appeared recently and identifies the registrar handling abuse notices.",
        signal: "Recent creation timestamps aligned with campaign timing",
      },
      {
        title: "Active Mail (MX/SPF) & Web Resolution",
        detail:
          "Confirms whether the domain holds live A/AAAA records or MX records capable of sending spoofed mail.",
        signal: "Live mail or web infrastructure vs. dormant parked DNS",
      },
      {
        title: "TLS Certificate & Header Fingerprint",
        detail:
          "Uses `myrecon-cli` to inspect certificate issuance dates, SANs, and passive response headers.",
        signal: "Freshly minted certs matching impersonation timelines",
      },
    ],
    workflowSteps: [
      {
        title: "Inspect Link Safely in PhishLens First",
        detail:
          "If the domain arrived inside a URL, unpack its lexical signals in PhishLens without visiting it.",
      },
      {
        title: "Profile Infrastructure in MyRecon",
        detail:
          "Pull WHOIS creation date, MX/SPF records, and passive IP context.",
      },
      {
        title: "Compile Registrar Abuse Packet",
        detail:
          "Export JSON/CSV findings cleanly for legal or registrar takedown submission.",
      },
    ],
    remediationAndLimits: {
      heading: "Evidence-First Brand Enforcement",
      remediation:
        "Block verified high-risk lookalike domains in corporate mail gateways and DNS proxies while preserving dated WHOIS, DNS, and TLS evidence for registrar complaints.",
      scopeLimit:
        "Public infrastructure clues support abuse reviews cleanly; trademark validity and formal legal takedown outcomes rest with registrars and legal counsel.",
    },
    faqs: [
      {
        question: "How do PhishLens and MyRecon work together on lookalike domains?",
        answer:
          "PhishLens checks suspicious URLs locally without loading them, while MyRecon investigates domain WHOIS timelines, DNS/MX records, and TLS metadata.",
      },
      {
        question: "Can `myrecon-cli` inspect TLS certificates on a suspicious domain without rendering HTML?",
        answer:
          "Yes, it reads X.509 handshake metadata (expiry, SANs, protocol) directly over TLS.",
      },
      {
        question: "Is lookalike investigation available in MyRecon Pro?",
        answer:
          "Yes, MyRecon Free supports core lookups and MyRecon Pro (₹299/mo or US$3.99/mo) unlocks pro research limits with a 7-day trial.",
      },
    ],
    relatedSlugs: ["brand-protection-osint-myrecon", "whois-timeline-myrecon", "tls-x509-cli-myrecon"],
  },
  {
    slug: "public-attribution-limits-myrecon",
    productId: "myrecon",
    category: "Workflows & Threats",
    breadcrumbLabel: "Public Attribution Limits",
    title: "OSINT Attribution Limits & Corroboration: MyRecon",
    description:
      "Learn why MyRecon treats username hits, shared hosting IPs, and WHOIS clues as leads—never unproven identity guarantees.",
    eyebrow: "MyRecon · Analytical Discipline",
    h1: "Understanding Public-Source Attribution Limits in MyRecon OSINT",
    lead: "Avoid false accusations from handle collisions, CDN shared IPs, or redacted WHOIS records through multi-source corroboration.",
    updated: "2026-11-27",
    overview: {
      heading: "Why Honest OSINT Tools Refuse to Overstate Confidence",
      summary:
        "Overconfident OSINT dashboards turn a coincidence—two people picking the same handle or two startups using the same Cloudflare IP—into false 'confirmed identity' claims. Bad attribution wastes investigation hours and creates legal liability.",
      context:
        "MyRecon is intentionally designed around analytical honesty: matches are presented explicitly as public-source leads that depend on platform availability and require multi-source human corroboration before attribution. Analysts weigh shared hosting context, WHOIS redaction, and independent technical signals instead of overclaiming identity proof.",
    },
    keyChecks: [
      {
        title: "Handle Collision Awareness",
        detail:
          "Reminds investigators that short or common usernames frequently collide across independent users worldwide, so single handle hits never prove shared identity.",
        signal: "Lead status requiring secondary corroboration",
      },
      {
        title: "Shared Cloud & CDN IP Context",
        detail:
          "Highlights hosting provider and CDN context so investigators never mistake shared infrastructure for single ownership.",
        signal: "ASN/hosting context preventing false IP-link assumptions",
      },
      {
        title: "Coverage & Platform Variance Disclosure",
        detail:
          "Notes openly when external platforms block, rate-limit, or alter public profile endpoints.",
        signal: "Transparent coverage boundaries without silent assumptions",
      },
    ],
    workflowSteps: [
      {
        title: "Collect Candidate Leads in MyRecon",
        detail:
          "Gather username, breach, WHOIS, and DNS clues across `myrecon.xyz` or Android.",
      },
      {
        title: "Apply the Two-Independent-Signals Rule",
        detail:
          "Require at least two independent corroborating artifacts (unique email, linked domain, consistent key/bio) before linking accounts.",
      },
      {
        title: "Document Uncertainty Explicitly",
        detail:
          "Include alternative explanations (shared CDN, common handle) in exported research notes.",
      },
    ],
    remediationAndLimits: {
      heading: "High-Integrity Open-Source Intelligence",
      remediation:
        "Maintain auditable timestamps, DNS records, and raw lead notes in exported CSV/JSON files so independent peer reviewers verify exactly how analytical conclusions were reached.",
      scopeLimit:
        "No public OSINT tool provides guaranteed identity proof from usernames, shared hosting IPs, or passive DNS alone without independent secondary corroboration.",
    },
    faqs: [
      {
        question: "Why does BugSnaps state that MyRecon matches are leads, not proof of identity?",
        answer:
          "Because identical usernames, recycled email domains, and shared cloud IPs routinely belong to unrelated people—claiming certainty without corroboration is inaccurate.",
      },
      {
        question: "Does MyRecon scrape private password-protected social accounts?",
        answer:
          "No. MyRecon focuses on public-source leads and supported exposure/domain lookups.",
      },
      {
        question: "Can we verify scope rules locally before running automated CLI checks?",
        answer:
          "Yes, `myrecon-cli` validates domain allowlists and blocks private/loopback IPs automatically.",
      },
    ],
    relatedSlugs: ["username-correlation-myrecon", "journalism-osint-myrecon", "multi-source-corroboration-myrecon"],
  },
  {
    slug: "web-toolkit-myrecon",
    productId: "myrecon",
    category: "Tech Stacks",
    breadcrumbLabel: "MyRecon Web Toolkit",
    title: "MyRecon Web OSINT Toolkit (myrecon.xyz)",
    description:
      "Use MyRecon on the web (myrecon.xyz) for username lookups, email breach checks, WHOIS, DNS, and IP research with free and Pro plans.",
    eyebrow: "MyRecon · Web Platform",
    h1: "Digital Footprint and Domain Research on the MyRecon Web Platform",
    lead: "Run username, breach-exposure, WHOIS, DNS, and IP lookups from one browser workspace at `myrecon.xyz`—free tier or 7-day Pro trial.",
    updated: "2026-12-01",
    overview: {
      heading: "Unified Browser OSINT Without Juggling Ten Broken Websites",
      summary:
        "Investigators normally bounce between separate browser tabs for WHOIS lookups, DNS record viewers, breach exposure checks, and username scripts—losing context, formatting, and history every time.",
      context:
        "MyRecon (`myrecon.xyz`) consolidates these public-source research checks into a clean browser platform paired directly with the MyRecon Android 11+ app and Apache-2.0 Community Python CLI. Analysts run domain WHOIS, DNS, breach, and username checks together in one workspace without losing context across tabs.",
    },
    keyChecks: [
      {
        title: "All-in-One Browser OSINT Modules",
        detail:
          "Combines username searches, email breach checks, password-exposure checks, WHOIS, DNS, and IP context in one UI.",
        signal: "Faster research pivots without tab sprawl",
      },
      {
        title: "Free Access + Pro Expansion",
        detail:
          "Start immediately on MyRecon Free Web & Android, or preview MyRecon Pro (₹299/mo or US$3.99/mo) with a 7-day trial.",
        signal: "Predictable individual and team pricing",
      },
      {
        title: "Independent Canonical Domain (`myrecon.xyz`)",
        detail:
          "Operates cleanly on its own dedicated platform linked directly from BugSnaps product pages.",
        signal: "Purpose-built OSINT experience",
      },
    ],
    workflowSteps: [
      {
        title: "Open MyRecon Web (`myrecon.xyz`)",
        detail:
          "Launch browser-based OSINT lookups with zero local installation.",
      },
      {
        title: "Pivot Between Domains, Emails & Handles",
        detail:
          "Follow public WHOIS, DNS, IP, and breach leads in a single investigation session.",
      },
      {
        title: "Pair With `myrecon-cli` for TLS & CSP Checks",
        detail:
          "Use the local Python Community CLI when you also want scripted X.509 cert or security-header grading.",
      },
    ],
    remediationAndLimits: {
      heading: "Respecting Platform Terms and Authorized Research",
      remediation:
        "Use MyRecon strictly for defensive security, fraud triage, personal digital exposure cleanup, or authorized domain investigations under clear governance.",
      scopeLimit:
        "MyRecon is a public-source OSINT research toolkit rather than an active web vulnerability scanner; use MyPentest separately on verified targets.",
    },
    faqs: [
      {
        question: "Is `myrecon.xyz` an official BugSnaps product?",
        answer:
          "Yes, MyRecon is one of BugSnaps' four core products alongside MyPentest (main flagship), PhishLens, and EndpointRadar (EDR).",
      },
      {
        question: "Do I need a paid plan to try MyRecon?",
        answer:
          "No, MyRecon offers a free web and Android tier plus a 7-day free trial preview on MyRecon Pro.",
      },
      {
        question: "Can I bundle MyRecon Pro with MyPentest, PhishLens, and EndpointRadar?",
        answer:
          "Yes, all four pro tools are included in the All-Tools Bundle on `/pricing`.",
      },
    ],
    relatedSlugs: ["android-mobile-osint-myrecon", "scope-cidr-guard-myrecon", "json-csv-exports-myrecon"],
  },
  {
    slug: "android-mobile-osint-myrecon",
    productId: "myrecon",
    category: "Tech Stacks",
    breadcrumbLabel: "Android 11+ OSINT App",
    title: "MyRecon Android 11+ OSINT & Footprint App",
    description:
      "Run WHOIS, DNS, IP, breach exposure, and username lookups from your phone with the MyRecon Android 11+ app alongside web access.",
    eyebrow: "MyRecon · Mobile App",
    h1: "Mobile OSINT and Digital Footprint Checks on MyRecon for Android",
    lead: "Investigate suspicious domains, sender infrastructure, and public exposure leads directly on Android 11+ devices.",
    updated: "2026-11-29",
    overview: {
      heading: "Portable Public-Source Research When You're Away From Your Desk",
      summary:
        "On-call SOC analysts, field journalists, and independent researchers frequently need to inspect a suspicious domain's WHOIS creation age, DNS records, or breach exposure directly from a phone without waiting to boot a laptop or configure CLI tools.",
      context:
        "MyRecon supports Android 11+ via Google Play alongside `myrecon.xyz` on desktop browsers, giving mobile responders fast access to core OSINT checks while keeping Pro upgrades affordable. On-call analysts verify registrar creation dates, MX mail records, and email exposure directly from a phone.",
    },
    keyChecks: [
      {
        title: "Mobile Domain & WHOIS Lookups",
        detail:
          "Inspects creation dates, registrars, DNS records, and IP context cleanly on Android screens.",
        signal: "On-the-go infrastructure triage",
      },
      {
        title: "Username & Email Exposure Checks",
        detail:
          "Runs public username leads and supported email breach exposure queries directly in the mobile app.",
        signal: "Portable footprint and exposure research",
      },
      {
        title: "Consistent Free & Pro Access",
        detail:
          "Starts free on Android 11+ with optional MyRecon Pro capabilities.",
        signal: "Accessible mobile research without enterprise gates",
      },
    ],
    workflowSteps: [
      {
        title: "Install MyRecon on Android 11+",
        detail:
          "Download the official app linked from `/myrecon`.",
      },
      {
        title: "Run Quick Domain or Exposure Lookups",
        detail:
          "Verify suspicious domains or check email breach leads wherever alerts find you.",
      },
      {
        title: "Hand Off Deep Audits to Desktop Tools",
        detail:
          "Switch to `myrecon-cli` or PhishLens when deeper scripted header/TLS checks are needed.",
      },
    ],
    remediationAndLimits: {
      heading: "Mobile Convenience With Desktop Precision",
      remediation:
        "Pair mobile domain and WHOIS checks in MyRecon Android with PhishLens mobile browser URL inspection before opening unfamiliar links on mobile devices, and escalate complex cases to desktop exports.",
      scopeLimit:
        "MyRecon Mobile requires Android 11+ and active network connectivity; local scripted domain allowlists, private-IP blocking, and TLS/CSP CLI grading run on desktop Python 3.9+ via `myrecon-cli`.",
    },
    faqs: [
      {
        question: "Which Android version does the MyRecon mobile app require?",
        answer:
          "Android 11+ (available via the official Google Play link on `/myrecon`).",
      },
      {
        question: "Is there an iOS app or should iPhone users use `myrecon.xyz`?",
        answer:
          "iOS and desktop users can use the MyRecon web platform at `myrecon.xyz` directly in their browser.",
      },
      {
        question: "Does the Android app stay free to try?",
        answer:
          "Yes, MyRecon Free covers Web & Android access.",
      },
    ],
    relatedSlugs: ["web-toolkit-myrecon", "journalism-osint-myrecon", "apac-india-domain-myrecon"],
  },
  {
    slug: "scope-cidr-guard-myrecon",
    productId: "myrecon",
    category: "Tech Stacks",
    breadcrumbLabel: "Community CLI Scope Guard",
    title: "Domain & CIDR Scope Guard CLI: MyRecon",
    description:
      "Enforce domain allowlists, CIDR checks, and private/loopback IP blocking locally using the open-source MyRecon Community Python CLI.",
    eyebrow: "MyRecon · Community CLI",
    h1: "Enforcing Authorized Domain and CIDR Scope in MyRecon Community CLI",
    lead: "Keep automated TLS, DNS, and HTTP header scripts strictly within approved domain allowlists while blocking private, RFC 1918, and loopback IPs by default.",
    updated: "2026-12-01",
    overview: {
      heading: "Preventing Accidental Out-of-Scope Queries in Recon Scripts",
      summary:
        "Hand-rolled Python recon scripts routinely follow redirects into internal `127.0.0.1`, loopback, or `169.254.169.254` addresses or drift onto unrelated third-party CDN and partner domains completely outside written client authorization boundaries.",
      context:
        "`open-source/community-tools/myrecon-cli` provides an Apache-2.0 Python 3.9+ `check-scope` guardrail validating domain allowlists, CIDR constraints, and private/loopback IP blocking before passive TLS or HTTP checks execute. Operators audit target resolution upfront so misconfigured redirects or typos never touch internal RFC 1918 networks or unrelated domains.",
    },
    keyChecks: [
      {
        title: "Explicit Domain Allowlist Validation",
        detail:
          "Matches target hostnames strictly against approved domain suffixes (`--allow example.com`) before opening any network sockets or DNS checks.",
        signal: "Deterministic scope pass/fail verdict",
      },
      {
        title: "Default Private & Loopback IP Blocking",
        detail:
          "Blocks RFC 1918, loopback (`127.0.0.0/8`, `::1`), and link-local addresses unless explicitly permitted in controlled labs.",
        signal: "Built-in SSRF/internal-pivot safeguard",
      },
      {
        title: "CIDR Range Enforcement",
        detail:
          "Validates resolved IPs against authorized CIDR blocks cleanly using Python's built-in `ipaddress` stdlib module.",
        signal: "Zero third-party dependency scope checks",
      },
    ],
    workflowSteps: [
      {
        title: "Test Built-In Scope Unit Tests",
        detail:
          "Run `python -m unittest discover -s open-source/community-tools/myrecon-cli/tests -v`.",
      },
      {
        title: "Validate Targets With `check-scope`",
        detail:
          "Run `python open-source/community-tools/myrecon-cli/src/myrecon_community check-scope --target https://app.example.com --allow example.com`.",
      },
      {
        title: "Run Passive TLS & Header Checks Safely",
        detail:
          "Execute certificate and HTTP header grading strictly on scope-approved hosts.",
      },
    ],
    remediationAndLimits: {
      heading: "Scope Safety Built Into Open-Source Code",
      remediation:
        "Wrap any internal passive check workflow with explicit `--allow` domain and CIDR allowlist checks plus default private-IP blocking so typos or wildcards never touch unauthorized third-party hosts.",
      scopeLimit:
        "Designed specifically for passive TLS/header configuration and strict domain/CIDR scope validation on authorized targets rather than acting as a full external OSINT aggregator or active vulnerability scanner.",
    },
    faqs: [
      {
        question: "Why block private and loopback IPs in a reconnaissance CLI?",
        answer:
          "If a public DNS record unexpectedly resolves to `127.0.0.1` or `169.254.169.254` (DNS rebinding), blocking private IPs prevents probing local or cloud metadata hosts.",
      },
      {
        question: "What license covers `myrecon-cli`?",
        answer:
          "Apache-2.0 (`LICENSE` in `open-source/community-tools/`), built using Python 3.9+ standard library only.",
      },
      {
        question: "Where is `myrecon-cli` documented on the site?",
        answer:
          "See `/community` and `/open-source` for exact commands and capabilities.",
      },
    ],
    relatedSlugs: ["authorized-scope-myrecon", "private-ip-blocking-myrecon", "tls-x509-cli-myrecon"],
  },
  {
    slug: "tls-x509-cli-myrecon",
    productId: "myrecon",
    category: "Tech Stacks",
    breadcrumbLabel: "TLS & X.509 Cert Inspection",
    title: "TLS Certificate & X.509 SAN CLI: MyRecon",
    description:
      "Inspect TLS handshake versions, X.509 certificate expiry dates, and SAN hostnames locally using the Apache-2.0 MyRecon Community CLI.",
    eyebrow: "MyRecon · TLS & Certificate Checks",
    h1: "Inspecting TLS Handshakes and X.509 Certificate SANs with MyRecon CLI",
    lead: "Catch soon-to-expire certificates, legacy TLS protocols, and unexpected SAN hostnames locally using Python 3.9+ stdlib.",
    updated: "2026-11-30",
    overview: {
      heading: "Fast Certificate Hygiene Without Heavy Scanning Suites",
      summary:
        "Expired TLS certificates cause silent API outages, while Subject Alternative Name (SAN) lists often reveal companion staging, regional, or partner subdomains sharing the same ingress certificate across load balancers and edge proxies.",
      context:
        "The Apache-2.0 MyRecon Community CLI (`open-source/community-tools/myrecon-cli`) performs clean TLS handshakes using Python standard library to extract negotiated protocol versions, X.509 issuer/subject fields, expiry countdowns, and SAN lists. DevSecOps and OSINT teams monitor upcoming expirations and discover companion hostnames without sending HTTP payloads.",
    },
    keyChecks: [
      {
        title: "X.509 Validity & Expiry Countdown",
        detail:
          "Reads `notBefore` and `notAfter` timestamps directly from server certificates to flag expired or soon-expiring certificates cleanly before outages happen.",
        signal: "Days-remaining expiry status per hostname",
      },
      {
        title: "Subject Alternative Name (SAN) Extraction",
        detail:
          "Lists all DNS SAN entries advertised by the server certificate for passive asset inventory.",
        signal: "Discovered companion hostnames in JSON output",
      },
      {
        title: "Negotiated TLS Protocol Inspection",
        detail:
          "Records the TLS protocol version negotiated during handshake to catch legacy TLS 1.0/1.1 servers.",
        signal: "TLS version posture indicator",
      },
    ],
    workflowSteps: [
      {
        title: "Confirm Target Scope via `check-scope`",
        detail:
          "Validate authorized domains and ensure private/loopback IPs remain blocked.",
      },
      {
        title: "Run TLS Inspection Command",
        detail:
          "Inspect X.509 expiry, issuer, and SANs across target HTTPS endpoints.",
      },
      {
        title: "Schedule Renewals & Audit Discovered SANs",
        detail:
          "Renew expiring certs and verify any unfamiliar SAN hostnames belong to your org.",
      },
    ],
    remediationAndLimits: {
      heading: "Lightweight Passive TLS Telemetry",
      remediation:
        "Automate ACME certificate renewals well before 30-day expiry windows, monitor unexpected SAN additions across owned edges, and disable legacy TLS 1.0 and 1.1 across all ingress load balancers.",
      scopeLimit:
        "Standard-library TLS inspection reads negotiated TLS protocol versions and X.509 certificate metadata cleanly rather than enumerating every weak server cipher suite or testing active downgrade attacks.",
    },
    faqs: [
      {
        question: "Does `myrecon-cli` need OpenSSL command-line tools installed separately?",
        answer:
          "No, it uses Python's standard `ssl` and `socket` modules out of the box.",
      },
      {
        question: "Why check Subject Alternative Names (SANs) during asset inventory?",
        answer:
          "Multi-domain certificates often list related regional or staging subdomains your central spreadsheet forgot.",
      },
      {
        question: "Does it send HTTP payloads when inspecting TLS certificates?",
        answer:
          "No, TLS certificate inspection completes during the TLS handshake without sending application HTTP requests.",
      },
    ],
    relatedSlugs: ["http-header-csp-myrecon", "subdomain-passive-ip-myrecon", "threat-intel-osint-myrecon"],
  },
  {
    slug: "http-header-csp-myrecon",
    productId: "myrecon",
    category: "Tech Stacks",
    breadcrumbLabel: "Passive Header & CSP Grader",
    title: "Passive HTTP Header & CSP Grader: MyRecon CLI",
    description:
      "Grade HSTS, Content-Security-Policy directives, X-Frame-Options, nosniff, and cookie flags locally using MyRecon Community Python CLI.",
    eyebrow: "MyRecon · Passive Header Grading",
    h1: "Passive HTTP Security Header and CSP Grading with MyRecon CLI",
    lead: "Evaluate HSTS, Content-Security-Policy directives, framing protections, nosniff headers, and cookie attributes passively on authorized web endpoints without active vulnerability fuzzing.",
    updated: "2026-11-29",
    overview: {
      heading: "Quick Passive Header Baseline Before Running Any Active Assessment",
      summary:
        "Checking whether a public endpoint ships `Strict-Transport-Security`, a sound `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options`, `Referrer-Policy`, and safe `Set-Cookie` flags requires only a single passive HTTP response—not an invasive multi-request vulnerability scan.",
      context:
        "MyRecon Community CLI (`open-source/community-tools/myrecon-cli`) inspects HTTP response headers passively using Python 3.9+ standard library, grading CSP directives and cookie security flags locally with deterministic JSON output. Teams quickly verify HSTS, framing protections, `nosniff`, and `Set-Cookie` posture before scheduling full active testing.",
    },
    keyChecks: [
      {
        title: "HSTS, XFO & XCTO Presence",
        detail:
          "Verifies `Strict-Transport-Security`, `X-Frame-Options`, `X-Content-Type-Options`, and `Referrer-Policy` headers on target endpoints.",
        signal: "Deterministic header pass/missing report",
      },
      {
        title: "Content-Security-Policy Directive Audit",
        detail:
          "Parses CSP directives to spotlight missing `default-src`/`frame-ancestors` or risky `unsafe-inline` / wildcard tokens.",
        signal: "Granular CSP directive observations",
      },
      {
        title: "Cookie Security Flag Review",
        detail:
          "Inspects observed `Set-Cookie` headers for `Secure`, `HttpOnly`, and `SameSite` posture.",
        signal: "Cookie flag warnings on passive responses",
      },
    ],
    workflowSteps: [
      {
        title: "Validate Domain Allowlist First",
        detail:
          "Keep passive header requests strictly scoped to authorized hostnames.",
      },
      {
        title: "Run Passive Header Grader",
        detail:
          "Inspect JSON output for missing HSTS, permissive CSP, or weak cookies.",
      },
      {
        title: "Use MyPentest Separately for Full Crawl Testing",
        detail:
          "When you need multi-page authenticated crawling and 56 active/passive web checks, verify your domain in MyPentest.",
      },
    ],
    remediationAndLimits: {
      heading: "Passive Single-Request Boundaries",
      remediation:
        "Tighten Content-Security-Policy directives to remove `unsafe-inline` where possible, add explicit `frame-ancestors`, enable `Strict-Transport-Security`, set `nosniff`, and standardize defensive security headers at your CDN or edge proxy.",
      scopeLimit:
        "Passive single-request header grading evaluates initial HTTP responses cleanly for HSTS, CSP, framing, and cookie posture, and does not test reflected XSS, SQL injection, or authenticated authorization boundaries.",
    },
    faqs: [
      {
        question: "How is `myrecon-cli` header grading different from MyPentest?",
        answer:
          "`myrecon-cli` performs a lightweight local passive header/CSP/TLS check on a URL, whereas MyPentest crawls verified apps across 56 passive and safe-active web/API security checks.",
      },
      {
        question: "Does `myrecon-cli` require Node.js or external Python packages?",
        answer:
          "No, it runs on Python 3.9+ standard library only.",
      },
      {
        question: "Can it check cookies returned on initial landing responses?",
        answer:
          "Yes, any `Set-Cookie` header observed in the response is inspected for `Secure`, `HttpOnly`, and `SameSite`.",
      },
    ],
    relatedSlugs: ["tls-x509-cli-myrecon", "scope-cidr-guard-myrecon", "due-diligence-osint-myrecon"],
  },
  {
    slug: "json-csv-exports-myrecon",
    productId: "myrecon",
    category: "Tech Stacks",
    breadcrumbLabel: "JSON & CSV Exports",
    title: "Structured OSINT JSON & CSV Exports: MyRecon",
    description:
      "Export clean JSON and CSV domain, WHOIS, DNS, and TLS research artifacts from MyRecon workflows for reproducible security reviews.",
    eyebrow: "MyRecon · Portable Research Data",
    h1: "Exporting Reproducible JSON and CSV OSINT Findings from MyRecon",
    lead: "Keep investigation timestamps, DNS records, WHOIS registration timelines, and CLI TLS checks cleanly structured in JSON and CSV for reproducible case files.",
    updated: "2026-11-26",
    overview: {
      heading: "Making OSINT Notes Auditable Weeks After an Investigation",
      summary:
        "WHOIS details, DNS IP pointers, and TLS certificates change constantly. Saving only informal browser screenshots makes it hard to prove what an asset looked like on the exact day an incident or vendor audit occurred.",
      context:
        "MyRecon and `myrecon-cli` emphasize structured JSON and CSV outputs so OSINT investigators, TPRM reviewers, and SOC analysts archive crisp timestamped artifacts for repeatable audits and case comparisons. Preserving raw SAN lists, headers, and registration timestamps avoids brittle screenshot-only documentation.",
    },
    keyChecks: [
      {
        title: "Machine-Readable CLI JSON Output",
        detail:
          "`myrecon-cli` emits clean JSON structures for scope checks, TLS certs, DNS lookups, and header grading.",
        signal: "Deterministic schema ready for tickets and pipelines",
      },
      {
        title: "Spreadsheet-Ready CSV Context",
        detail:
          "Organizes domain, registrar, DNS, and exposure leads cleanly into portable tabular records.",
        signal: "Fast filtering for TPRM and brand-protection lists",
      },
      {
        title: "Timestamped Evidence Preservation",
        detail:
          "Captures lookup metadata so teams compare DNS or TLS state changes over time.",
        signal: "Traceable historical OSINT baseline",
      },
    ],
    workflowSteps: [
      {
        title: "Run Scoped Lookups in MyRecon or CLI",
        detail:
          "Collect WHOIS, DNS, TLS, and passive header observations.",
      },
      {
        title: "Save JSON/CSV Artifacts With Date Labels",
        detail:
          "Archive exports inside your case or vendor-review folder.",
      },
      {
        title: "Compare Future Changes Cleanly",
        detail:
          "Re-run lookups later to spot nameserver flips, cert swaps, or newly added MX records.",
      },
    ],
    remediationAndLimits: {
      heading: "Evidence Discipline in Digital Investigations",
      remediation:
        "Store raw timestamped JSON outputs alongside clear human analyst conclusions inside case tickets so independent reviewers can always separate observed public records from analytical interpretation.",
      scopeLimit:
        "Static exports capture public DNS, WHOIS, and TLS certificate state strictly at query time; dynamic sites may update nameservers, certificates, headers, or page content minutes later.",
    },
    faqs: [
      {
        question: "Why prefer JSON exports over screenshots for DNS and TLS OSINT?",
        answer:
          "JSON preserves full SAN lists, exact timestamps, and header strings cleanly for diffing and search.",
      },
      {
        question: "Does `myrecon-cli` output valid JSON directly to stdout or files?",
        answer:
          "Yes, `myrecon-cli` supports structured JSON output suitable for local tooling and archiving.",
      },
      {
        question: "Can MyRecon Pro support larger research workflows?",
        answer:
          "Yes, MyRecon Pro (₹299/mo or US$3.99/mo, 7-day trial) expands research usage beyond the free tier.",
      },
    ],
    relatedSlugs: ["web-toolkit-myrecon", "threat-intel-osint-myrecon", "tprm-vendor-risk-myrecon"],
  },
  {
    slug: "osint-investigator-myrecon",
    productId: "myrecon",
    category: "Team Roles",
    breadcrumbLabel: "OSINT Investigators",
    title: "OSINT Investigator Workflow Using MyRecon",
    description:
      "Streamline username pivoting, WHOIS/DNS correlation, breach exposure checks, and TLS inspection in one workflow with MyRecon.",
    eyebrow: "MyRecon · OSINT Analysts",
    h1: "End-to-End Public-Source Investigation Workflows for OSINT Analysts",
    lead: "Pivot cleanly across usernames, email breach leads, domains, WHOIS timelines, and TLS certificates while enforcing strict multi-source attribution guardrails.",
    updated: "2026-11-30",
    overview: {
      heading: "A Disciplined Pivot Loop From Single Clues to Corroborated Context",
      summary:
        "Experienced OSINT investigators work in tight pivot loops: a suspicious email leads to a domain, the domain WHOIS points to a registrar window and nameserver, TLS SANs reveal companion hosts, and handles trace public footprint overlap across platforms.",
      context:
        "MyRecon brings those foundational public-source pivots together on `myrecon.xyz` and Android 11+, backed by `myrecon-cli` for local TLS certificate inspection, CSP grading, and strict scope enforcement. Analysts trace leads systematically across registrars, mail routing, certificates, and public handles without inflating confidence.",
    },
    keyChecks: [
      {
        title: "Username-to-Domain-to-IP Pivoting",
        detail:
          "Connects public handles, domain WHOIS/DNS records, and passive IP hosting context cleanly.",
        signal: "Coherent multi-signal research trail",
      },
      {
        title: "Email Breach & Exposure Context",
        detail:
          "Checks supported breach records when scoping historical account exposure safely.",
        signal: "Additional corroboration context on public leads",
      },
      {
        title: "Local TLS SAN & Header Verification",
        detail:
          "Inspects live certificate SANs and passive HTTP security headers via `myrecon-cli`.",
        signal: "Technical validation without invasive probing",
      },
    ],
    workflowSteps: [
      {
        title: "Start With One Seed Clue (Handle, Email, or Domain)",
        detail:
          "Run initial public lookups inside MyRecon web or Android.",
      },
      {
        title: "Verify Domain Scope Before Technical Probes",
        detail:
          "Pass candidate domains through `myrecon_community check-scope` before running TLS/header CLI checks.",
      },
      {
        title: "Corroborate & Export Structured Case Notes",
        detail:
          "Apply multi-source confirmation rules before writing final investigative conclusions.",
      },
    ],
    remediationAndLimits: {
      heading: "Analytical Rigor Over Quick Assumptions",
      remediation:
        "Always record negative findings, redacted WHOIS fields, and ambiguous handle overlaps alongside positive matches so peer reviewers see complete analytical context and alternative hypotheses transparently.",
      scopeLimit:
        "MyRecon surfaces public-source leads and passive technical telemetry only; it never bypasses login walls, accesses private social accounts, or guarantees identity attribution from handle overlap.",
    },
    faqs: [
      {
        question: "Can OSINT investigators run MyRecon on both desktop and Android?",
        answer:
          "Yes, via `myrecon.xyz` on desktop browsers, the Android 11+ app, and `myrecon-cli` locally.",
      },
      {
        question: "How does MyRecon handle private corporate IP safety during automated scripts?",
        answer:
          "`myrecon-cli` blocks private and loopback IPs by default and enforces allowlists.",
      },
      {
        question: "Is there a bundle combining MyRecon with PhishLens and EndpointRadar?",
        answer:
          "Yes, the All-Tools Bundle covers MyPentest, PhishLens, EndpointRadar (EDR), and MyRecon in one discounted monthly plan.",
      },
    ],
    relatedSlugs: ["multi-source-corroboration-myrecon", "public-attribution-limits-myrecon", "threat-intel-osint-myrecon"],
  },
  {
    slug: "soc-enrichment-myrecon",
    productId: "myrecon",
    category: "Team Roles",
    breadcrumbLabel: "SOC Alert Enrichment",
    title: "SOC Domain & IP Enrichment Using MyRecon",
    description:
      "Enrich suspicious alert domains, DNS/MX records, WHOIS age, and TLS certificates rapidly in SOC workflows using MyRecon and CLI.",
    eyebrow: "MyRecon · SOC Enrichment",
    h1: "Fast Domain, DNS, and TLS Alert Enrichment for SOC Analysts",
    lead: "Turn unfamiliar alert hostnames into actionable WHOIS age, hosting context, and certificate metadata during incident triage.",
    updated: "2026-11-29",
    overview: {
      heading: "Separating Noise From Real Threats Inside SIEM Alerts",
      summary:
        "SOC analysts investigating unusual outbound DNS alerts or proxy logs constantly encounter unfamiliar hostnames. Knowing whether a domain was registered yesterday versus ten years ago immediately prioritizes incident response triage.",
      context:
        "MyRecon gives SOC teams rapid WHOIS, DNS/MX, and passive IP lookups alongside `myrecon-cli` X.509 certificate inspection—complementing PhishLens URL lexical checks cleanly without active scanning. Shift analysts separate freshly spun-up phishing domains from legitimate cloud providers before pivoting to EndpointRadar (EDR).",
    },
    keyChecks: [
      {
        title: "Instant WHOIS Age & Registrar Lookup",
        detail:
          "Flags newly registered domains frequently associated with phishing or C2 staging.",
        signal: "Domain age context in seconds",
      },
      {
        title: "DNS & Optional DoH Resolution Context",
        detail:
          "Inspects A/AAAA/MX/TXT records and optional Cloudflare DoH responses without altering enterprise DNS caches.",
        signal: "Clear resolution and mail infrastructure mapping",
      },
      {
        title: "TLS Certificate SAN & Expiry Check",
        detail:
          "Uses `myrecon-cli` to inspect cert issuer, validity period, and SAN hostnames.",
        signal: "Certificate context helping classify unknown endpoints",
      },
    ],
    workflowSteps: [
      {
        title: "Triage Alert URL in PhishLens First",
        detail:
          "If the alert involves a full URL, check lexical traps in PhishLens without visiting the page.",
      },
      {
        title: "Enrich Hostname in MyRecon",
        detail:
          "Check WHOIS registration timeline, DNS records, and passive IP ownership.",
      },
      {
        title: "Pivot to Host Telemetry If Accessed",
        detail:
          "If an endpoint connected to a high-risk domain, inspect the Windows host with EndpointRadar (EDR).",
      },
    ],
    remediationAndLimits: {
      heading: "Clean Tool Boundaries Across BugSnaps",
      remediation:
        "Block verified newly registered lookalike domains at corporate DNS resolvers and preserve dated WHOIS, DNS, and TLS JSON enrichment snapshots directly inside SOC incident response tickets.",
      scopeLimit:
        "Passive domain and WHOIS enrichment never replaces endpoint EDR inspection with EndpointRadar (EDR) when a workstation actually communicated with an unknown external host.",
    },
    faqs: [
      {
        question: "How does SOC enrichment differ between PhishLens and MyRecon?",
        answer:
          "PhishLens dissects suspicious URL strings (redirects, `@` traps, Punycode) locally, while MyRecon enriches underlying domains, WHOIS age, DNS, IP, and TLS metadata.",
      },
      {
        question: "Can SOC analysts script MyRecon domain/TLS checks locally?",
        answer:
          "Yes, via the zero-dependency Apache-2.0 `myrecon-cli` Python package.",
      },
      {
        question: "Does MyRecon Pro have team-friendly pricing?",
        answer:
          "MyRecon Pro is ₹299/mo or US$3.99/mo (with a 7-day trial), or included inside the All-Tools Bundle.",
      },
    ],
    relatedSlugs: ["threat-intel-osint-myrecon", "whois-timeline-myrecon", "cloudflare-doh-myrecon"],
  },
  {
    slug: "red-team-prep-myrecon",
    productId: "myrecon",
    category: "Team Roles",
    breadcrumbLabel: "Red-Team Scoping",
    title: "Red-Team Passive Reconnaissance With MyRecon",
    description:
      "Gather authorized external footprint intelligence—WHOIS, DNS, TLS SANs, and breach exposure—using MyRecon with strict scope guards.",
    eyebrow: "MyRecon · Offensive Scoping",
    h1: "Disciplined Passive Footprint Gathering for Red-Team Exercises",
    lead: "Build accurate external target maps from public DNS, WHOIS, TLS certificates, and email exposure before active engagement windows open.",
    updated: "2026-11-28",
    overview: {
      heading: "Maximizing Engagement Preparation Before Firing Active Traffic",
      summary:
        "Effective red-team engagements start with quiet passive understanding: which mail gateways guard the org, which employee addresses appeared in public breaches, what TLS SANs reveal peripheral hosts, and how edge CSP/HSTS headers behave across customer-facing domains.",
      context:
        "MyRecon provides web and Android OSINT queries alongside `myrecon-cli`'s domain/CIDR allowlist checks, ensuring operators stay strictly inside client-authorized boundaries before active phases start. Teams inventory public MX gateways, legacy email exposure, and X.509 SAN lists while preserving verifiable scope evidence.",
    },
    keyChecks: [
      {
        title: "Strict Allowlist & CIDR Pre-Checks",
        detail:
          "`myrecon-cli check-scope` confirms target hostnames sit inside client-approved domains before passive probes run.",
        signal: "Verifiable scope adherence logs",
      },
      {
        title: "TLS SAN & Edge Header Profiling",
        detail:
          "Collects X.509 SAN lists and grades edge CSP/HSTS headers to understand perimeter hardening.",
        signal: "Quiet baseline of external web posture",
      },
      {
        title: "Public Breach & DNS Exposure Context",
        detail:
          "Identifies public email breach indicators and SPF/DMARC gaps informing authorized phishing/social scope discussions.",
        signal: "Actionable risk context for rules-of-engagement alignment",
      },
    ],
    workflowSteps: [
      {
        title: "Confirm Written Rules of Engagement",
        detail:
          "Lock authorized domains and CIDRs into your local scope configuration.",
      },
      {
        title: "Run Passive MyRecon & CLI Footprint Audit",
        detail:
          "Collect WHOIS, DNS/SPF, breach exposure, and TLS certificate metadata quietly.",
      },
      {
        title: "Verify Active Targets Separately",
        detail:
          "Never assume a discovered domain is in active scope without written sign-off (or DNS TXT verification in MyPentest).",
      },
    ],
    remediationAndLimits: {
      heading: "Clear Boundaries Between Passive OSINT and Active Attacks",
      remediation:
        "Archive timestamped passive recon outputs alongside written scope approvals as part of structured engagement rules-of-engagement evidence before launching any authorized active assessment window.",
      scopeLimit:
        "MyRecon operates independently from MyPentest and does not automatically feed, pipe, or pass discovered hosts into active penetration tests.",
    },
    faqs: [
      {
        question: "Does MyRecon feed targets straight into MyPentest automated scans?",
        answer:
          "No. MyPentest requires independent DNS TXT verification on every target domain and operates separately from MyRecon.",
      },
      {
        question: "Why use `myrecon-cli` if we already have larger recon suites?",
        answer:
          "It is lightweight, Apache-2.0, dependency-free Python with built-in allowlist/private-IP guards for clean TLS and header checks.",
      },
      {
        question: "Does MyRecon test active exploitation?",
        answer:
          "No—MyRecon handles public OSINT and passive configuration checks only.",
      },
    ],
    relatedSlugs: ["pentest-prep-osint-myrecon", "authorized-scope-myrecon", "scope-cidr-guard-myrecon"],
  },
  {
    slug: "tprm-vendor-risk-myrecon",
    productId: "myrecon",
    category: "Team Roles",
    breadcrumbLabel: "Vendor & TPRM Reviews",
    title: "Third-Party Vendor Risk OSINT Using MyRecon",
    description:
      "Assess prospective vendors' public DNS/SPF/DMARC, TLS cert health, HTTP headers, and WHOIS posture non-intrusively with MyRecon.",
    eyebrow: "MyRecon · Third-Party Risk Management",
    h1: "Non-Intrusive Vendor Security Screening for TPRM Teams with MyRecon",
    lead: "Verify vendor domain age, email anti-spoofing (SPF/DMARC), TLS hygiene, and passive security headers before onboarding suppliers.",
    updated: "2026-11-30",
    overview: {
      heading: "Objective Public Signals Alongside Vendor Questionnaires",
      summary:
        "Third-party risk management (TPRM) teams receive glowing self-attested security questionnaires from vendors whose public domains still lack DMARC, run expired TLS certificates, or expose missing HSTS headers.",
      context:
        "MyRecon and `myrecon-cli` give TPRM analysts quick, non-intrusive checks on public vendor infrastructure—verifying domain registration hygiene, mail authentication, and portal TLS posture objectively before signing contracts. Risk reviewers corroborate self-attested vendor questionnaires against real DNS SPF/DMARC records and upcoming certificate expiry dates cleanly.",
    },
    keyChecks: [
      {
        title: "Vendor Domain Age & Ownership Hygiene",
        detail:
          "Checks WHOIS registration dates and registrar stability on newly onboarded suppliers.",
        signal: "Mismatches between claimed company history and domain age",
      },
      {
        title: "Email Spoofing Protection (SPF / DMARC)",
        detail:
          "Inspects vendor MX and TXT records to confirm whether suppliers protect against domain impersonation.",
        signal: "Weak or missing SPF/DMARC policies on vendor mail domains",
      },
      {
        title: "TLS Expiry & Security Header Grading",
        detail:
          "Uses `myrecon-cli` passively to review vendor portal TLS protocols, cert validity, HSTS, and CSP headers.",
        signal: "Objective public portal hygiene score",
      },
    ],
    workflowSteps: [
      {
        title: "Collect Vendor Primary & Portal Domains",
        detail:
          "Include supplier web portals and billing domains in your review list.",
      },
      {
        title: "Run Public DNS, WHOIS & Passive Header Checks",
        detail:
          "Document objective external hygiene alongside the vendor's questionnaire responses.",
      },
      {
        title: "Follow Up on Missing Mail or TLS Hygiene",
        detail:
          "Ask suppliers to remediate missing SPF/DMARC or weak TLS before handling sensitive data.",
      },
    ],
    remediationAndLimits: {
      heading: "Fair Public Screening Boundaries",
      remediation:
        "Require suppliers processing customer, health, or financial data to enforce strict DMARC policies and maintain current, valid TLS certificates.",
      scopeLimit:
        "Passive TPRM checks evaluate public DNS, WHOIS, TLS, and HTTP header hygiene only—never run active MyPentest scans against third-party vendor domains you don't own.",
    },
    faqs: [
      {
        question: "Can TPRM teams run active MyPentest scans on a vendor's website?",
        answer:
          "No. Active scanning requires domain ownership (DNS TXT verification) or explicit written consent. Use passive MyRecon public checks during vendor screening.",
      },
      {
        question: "Why check a vendor's SPF and DMARC posture during TPRM?",
        answer:
          "Vendors without DMARC are far easier for attackers to spoof in fake invoice emails targeting your accounts payable team.",
      },
      {
        question: "Can we also verify vendor onboarding portal links in PhishLens?",
        answer:
          "Yes, PhishLens checks onboarding URLs locally before staff open unfamiliar portals.",
      },
    ],
    relatedSlugs: ["due-diligence-osint-myrecon", "dns-mx-spf-myrecon", "http-header-csp-myrecon"],
  },
  {
    slug: "trust-safety-osint-myrecon",
    productId: "myrecon",
    category: "Team Roles",
    breadcrumbLabel: "Trust & Safety Teams",
    title: "Trust & Safety Abuse Triage Using MyRecon",
    description:
      "Investigate scam accounts, lookalike domains, WHOIS timelines, and public username footprints cleanly in Trust & Safety queues via MyRecon.",
    eyebrow: "MyRecon · Trust & Safety",
    h1: "Trust and Safety Infrastructure Triage with MyRecon",
    lead: "Review reported scam domains, check public handle overlap leads, and inspect DNS/WHOIS infrastructure across Trust & Safety abuse queues.",
    updated: "2026-11-27",
    overview: {
      heading: "Giving Abuse Analysts Structured Context Fast",
      summary:
        "Marketplace and SaaS Trust & Safety teams evaluate hundreds of user-reported scam profiles, spoofed support accounts, and off-platform phishing domains weekly, needing objective technical clues and registrar timelines without breaking privacy or attribution rules.",
      context:
        "MyRecon unifies WHOIS registration timelines, DNS/MX mail posture, passive IP hosting context, and cross-platform handle leads in web and Android interfaces so moderators document consistent evidence. Trust & Safety reviewers combine off-platform infrastructure clues with internal behavioral signals rather than trusting raw handle matches alone.",
    },
    keyChecks: [
      {
        title: "Reported Off-Platform Domain Checks",
        detail:
          "Inspects creation dates, sponsoring registrars, and MX/SPF mail setup on domains promoted by suspected scam accounts in abuse reports.",
        signal: "Freshly registered scam infrastructure clues",
      },
      {
        title: "Cross-Platform Handle Leads",
        detail:
          "Searches public username reuse across platforms while clearly marking hits as investigative leads.",
        signal: "Candidate handle overlap across platforms",
      },
      {
        title: "Clean Case Export Records",
        detail:
          "Produces structured JSON/CSV evidence snapshots suitable for abuse escalation queues.",
        signal: "Consistent technical evidence across reviewers",
      },
    ],
    workflowSteps: [
      {
        title: "Inspect Reported Scam Links in PhishLens",
        detail:
          "Check URL structure and nested redirects safely in PhishLens without visiting unknown pages.",
      },
      {
        title: "Enrich Domain & Handles in MyRecon",
        detail:
          "Check WHOIS age, DNS resolution, and public handle leads.",
      },
      {
        title: "Apply Policy Thresholds With Corroboration",
        detail:
          "Combine MyRecon technical leads with on-platform behavioral telemetry before taking account actions.",
      },
    ],
    remediationAndLimits: {
      heading: "Defensible Abuse Enforcement",
      remediation:
        "Pair technical OSINT leads from MyRecon and PhishLens with internal account telemetry so legitimate marketplace users sharing common handles aren't unfairly penalized without corroboration.",
      scopeLimit:
        "Public OSINT leads support human moderation, fraud triage, and risk decisions cleanly rather than replacing internal behavioral abuse telemetry, device signals, or automated account verification controls.",
    },
    faqs: [
      {
        question: "Can Trust & Safety analysts use MyRecon without command-line setup?",
        answer:
          "Yes, `myrecon.xyz` and the Android 11+ app run directly without CLI setup.",
      },
      {
        question: "Does MyRecon prove two marketplace accounts share an operator from a username match?",
        answer:
          "No—handle matches are leads only and must be corroborated with internal behavioral or technical evidence.",
      },
      {
        question: "Does MyRecon Pro help scale abuse investigation volume?",
        answer:
          "Yes, MyRecon Pro (₹299/mo or US$3.99/mo) expands capabilities with a 7-day trial.",
      },
    ],
    relatedSlugs: ["brand-protection-osint-myrecon", "public-attribution-limits-myrecon", "lookalike-domain-myrecon"],
  },
  {
    slug: "independent-researcher-myrecon",
    productId: "myrecon",
    category: "Team Roles",
    breadcrumbLabel: "Independent Researchers",
    title: "Independent Security Researcher OSINT: MyRecon",
    description:
      "Use MyRecon free web, Android 11+, and Apache-2.0 Community CLI for authorized domain, WHOIS, DNS, TLS, and breach research.",
    eyebrow: "MyRecon · Independent Researchers",
    h1: "Lightweight OSINT Tooling for Independent Security Researchers",
    lead: "Combine MyRecon's free web and Android lookups with the Apache-2.0 open-source Python CLI for fast, strictly scoped public-source research.",
    updated: "2026-11-29",
    overview: {
      heading: "Accessible OSINT Without Enterprise Subscription Barriers",
      summary:
        "Independent security researchers, university students, and bug-bounty learners often face steep enterprise paywalls blocking basic WHOIS, DNS, breach exposure, scope guardrails, and passive TLS inspection workflows during authorized learning.",
      context:
        "MyRecon offers a free web (`myrecon.xyz`) and Android 11+ tier alongside the Apache-2.0 `myrecon-cli` Python package—plus an affordable ₹299/mo (US$3.99/mo) Pro plan with a 7-day trial when workflows scale. Independent analysts study real allowlist scoping, TLS SAN discovery, and header grading without expensive enterprise gates.",
    },
    keyChecks: [
      {
        title: "Free Web & Android OSINT Access",
        detail:
          "Covers public username leads, supported email breach exposure checks, WHOIS registration timelines, DNS records, and passive IP context free.",
        signal: "Zero-cost entry for learners and independent analysts",
      },
      {
        title: "Open-Source Python Scope & TLS CLI",
        detail:
          "`open-source/community-tools/myrecon-cli` lets researchers audit scope rules, inspect TLS SANs, and grade HTTP headers locally.",
        signal: "Transparent Python stdlib utility under Apache-2.0",
      },
      {
        title: "Built-In Scope Safety Habits",
        detail:
          "Reinforces allowlist validation and private-IP blocking from day one.",
        signal: "Safe research hygiene built into tooling",
      },
    ],
    workflowSteps: [
      {
        title: "Confirm Program Scope First",
        detail:
          "Only investigate domains explicitly listed in an authorized program or personal property.",
      },
      {
        title: "Run Passive Domain & Handle Checks",
        detail:
          "Use MyRecon web/Android and `myrecon-cli` to map DNS, WHOIS, TLS SANs, and headers.",
      },
      {
        title: "Report Valid Issues Responsibly",
        detail:
          "Follow responsible disclosure policies—never access private user data or disrupt services.",
      },
    ],
    remediationAndLimits: {
      heading: "Ethical Research Boundaries",
      remediation:
        "Always archive program scope definitions, enforce allowlist rules with `check-scope`, and test strictly within authorized domains and explicit disclosure rules before submitting vulnerability reports.",
      scopeLimit:
        "Public-source OSINT research never authorizes active vulnerability scanning, automated credential brute-forcing, or unauthorized data access on third-party websites without explicit written owner permission.",
    },
    faqs: [
      {
        question: "Is MyRecon free for students and independent researchers?",
        answer:
          "Yes, MyRecon Free Web & Android is free, and `myrecon-cli` is open source under Apache-2.0.",
      },
      {
        question: "Can researchers run `myrecon-cli` unit tests to study how scope guards work?",
        answer:
          "Yes, run `python -m unittest discover -s open-source/community-tools/myrecon-cli/tests -v` locally.",
      },
      {
        question: "How much is MyRecon Pro if I want extra research capacity?",
        answer:
          "MyRecon Pro is ₹299/mo (INR) or US$3.99/mo (USD) with a 7-day free trial.",
      },
    ],
    relatedSlugs: ["web-toolkit-myrecon", "scope-cidr-guard-myrecon", "authorized-scope-myrecon"],
    guideLinks: [
      { label: "Community & open-source tools", href: "/community" },
    ],
  },
  {
    slug: "authorized-scope-myrecon",
    productId: "myrecon",
    category: "Deployment & Regional",
    breadcrumbLabel: "Authorized Scope Boundaries",
    title: "Authorized OSINT Scope Discipline via MyRecon",
    description:
      "Enforce authorized domain allowlists and responsible public-source research boundaries using MyRecon and the Community CLI scope guard.",
    eyebrow: "MyRecon · Scope Governance",
    h1: "Maintaining Authorized Scope Boundaries in MyRecon Research",
    lead: "Keep automated domain, TLS, and HTTP header reconnaissance scripts confined strictly to approved hostnames, allowlists, and authorized CIDR ranges.",
    updated: "2026-11-30",
    overview: {
      heading: "Why Scope Discipline Applies Even to Passive Reconnaissance",
      summary:
        "Automated recon pipelines easily snowball when a script chases every linked third-party SaaS host, CDN edge, or shared IP neighbor—quickly drifting far outside the authorized client domain portfolio, IP ranges, or target organization.",
      context:
        "MyRecon Community CLI builds explicit `check-scope` allowlist validation and CIDR boundary enforcement directly into its workflow so teams prove targets belong to approved domains before running TLS or header inspections. Automated recon scripts fail closed whenever redirects, DNS overrides, or wildcards attempt to drift toward out-of-scope third-party infrastructure.",
    },
    keyChecks: [
      {
        title: "Explicit `--allow` Domain Matching",
        detail:
          "Ensures candidate URLs match approved domain boundaries strictly using suffix validation before any network socket opens.",
        signal: "Deterministic scope rejection for out-of-scope third-party hosts",
      },
      {
        title: "CIDR Boundary Verification",
        detail:
          "Checks target IP addresses against permitted CIDR prefixes via Python's built-in `ipaddress` library before passive queries proceed.",
        signal: "Clear block when DNS points outside authorized ranges",
      },
      {
        title: "Loopback & Internal IP Guard",
        detail:
          "Blocks private RFC 1918 and loopback addresses automatically.",
        signal: "Protection against unintended internal probing",
      },
    ],
    workflowSteps: [
      {
        title: "List Approved Domains From Scope Document",
        detail:
          "Extract exact permitted root domains and CIDR blocks from your written authorization.",
      },
      {
        title: "Gate Automated Runs Through `check-scope`",
        detail:
          "Validate every URL before passive TLS or HTTP header checks run.",
      },
      {
        title: "Keep Active Scanning Separate",
        detail:
          "Use DNS TXT domain verification inside MyPentest separately for authorized active testing.",
      },
    ],
    remediationAndLimits: {
      heading: "Preventing Scope Creep Before It Starts",
      remediation:
        "Never pass unvalidated HTTP redirect targets or external third-party partner links straight into automated CLI inspection loops without allowlist filtering, CIDR checks, and private-IP validation first.",
      scopeLimit:
        "Technical scope guards enforce rules you configure explicitly via CLI flags—maintaining accurate authorized domain allowlists, CIDR boundaries, and written customer permissions always remains the operator's responsibility.",
    },
    faqs: [
      {
        question: "Why validate scope if `myrecon-cli` only checks TLS certs and HTTP headers?",
        answer:
          "Even passive HTTP and TLS connections hit external servers; enforcing allowlists prevents touching unrelated third-party infrastructure.",
      },
      {
        question: "Where is the scope validator implemented?",
        answer:
          "In `open-source/community-tools/myrecon-cli/src/myrecon_community` under Apache-2.0.",
      },
      {
        question: "Can we read more about scoping penetration tests safely?",
        answer:
          "Yes, see BugSnaps' Pentest Scope & Authorization guide.",
      },
    ],
    relatedSlugs: ["scope-cidr-guard-myrecon", "private-ip-blocking-myrecon", "pentest-prep-osint-myrecon"],
    guideLinks: [
      { label: "Pentest scope & authorization", href: "/guides/pentest-scope-authorization" },
    ],
  },
  {
    slug: "private-ip-blocking-myrecon",
    productId: "myrecon",
    category: "Deployment & Regional",
    breadcrumbLabel: "Private & Loopback IP Guard",
    title: "Private & Loopback IP Blocking: MyRecon CLI",
    description:
      "Prevent SSRF-style internal resolution accidents in recon scripts with MyRecon Community CLI default private and loopback IP blocking.",
    eyebrow: "MyRecon · SSRF-Safe Recon",
    h1: "Default Private and Loopback IP Blocking in MyRecon Community CLI",
    lead: "Stop untrusted domain lookups from accidentally connecting to `127.0.0.1` loopback, RFC 1918 private subnets, or `169.254.169.254` cloud metadata endpoints.",
    updated: "2026-11-28",
    overview: {
      heading: "Defending Recon Workstations and Runners Against Malicious DNS",
      summary:
        "Investigating untrusted domains exposes a subtle hazard: an adversary can point a subdomain A record at `127.0.0.1` or `169.254.169.254`, tricking naive recon scripts into probing internal services on the analyst's machine, private network, or cloud CI runner.",
      context:
        "MyRecon Community CLI mitigates this SSRF-style recon risk by resolving hostnames and rejecting private, loopback, link-local, and reserved IPv4/IPv6 ranges before initiating TLS handshakes or HTTP checks. Both `127.0.0.0/8` loopback listeners and cloud `169.254.169.254` metadata endpoints stay shielded from crafted external DNS records.",
    },
    keyChecks: [
      {
        title: "Loopback & Link-Local Rejection",
        detail:
          "Blocks `127.0.0.0/8`, IPv6 `::1`, and `169.254.0.0/16` cloud metadata ranges automatically before opening outbound sockets.",
        signal: "Explicit rejection error before socket creation",
      },
      {
        title: "RFC 1918 Private Subnet Guard",
        detail:
          "Rejects `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, and IPv6 ULA ranges by default.",
        signal: "Protection against internal network probing via crafted DNS",
      },
      {
        title: "Unit-Tested Guardrail Logic",
        detail:
          "Verified locally by Python `unittest` cases inside `open-source/community-tools/myrecon-cli/tests`.",
        signal: "Auditable open-source safety guarantee",
      },
    ],
    workflowSteps: [
      {
        title: "Run `myrecon-cli` Unit Tests",
        detail:
          "Verify private-IP rejection tests pass cleanly in Python 3.9+.",
      },
      {
        title: "Combine With Domain Allowlists",
        detail:
          "Pass `--allow` rules alongside default private-IP blocking on every automated check.",
      },
      {
        title: "Apply Similar Egress Guards in Your Apps",
        detail:
          "Pair internal app SSRF defense with MyPentest staging assessments.",
      },
    ],
    remediationAndLimits: {
      heading: "Safer Recon Hygiene Against Untrusted Public DNS Records",
      remediation:
        "Always validate resolved IP addresses immediately prior to socket connection inside any internal fetch, webhook, or recon automation utility so DNS rebinding cannot reach loopback or cloud metadata services.",
      scopeLimit:
        "Standard CLI private-IP safety guards protect local passive HTTP and TLS checks against malicious DNS rebinding cleanly; always pair them with strict OS egress firewall rules on dedicated recon hosts.",
    },
    faqs: [
      {
        question: "Why would a public domain resolve to `127.0.0.1`?",
        answer:
          "Misconfigurations or intentional DNS tricks by malicious hosts can point public DNS records at loopback or cloud metadata IPs.",
      },
      {
        question: "Does `myrecon-cli` block IPv6 loopback (`::1`) too?",
        answer:
          "Yes, Python's `ipaddress` checks cover both IPv4 and IPv6 private, loopback, and link-local ranges.",
      },
      {
        question: "Is this available under Apache-2.0?",
        answer:
          "Yes, inspect and run it directly in `open-source/community-tools/myrecon-cli`.",
      },
    ],
    relatedSlugs: ["scope-cidr-guard-myrecon", "authorized-scope-myrecon", "cloudflare-doh-myrecon"],
  },
  {
    slug: "pre-pentest-discovery-myrecon",
    productId: "myrecon",
    category: "Deployment & Regional",
    breadcrumbLabel: "Pre-Pentest Asset Inventory",
    title: "Pre-Pentest Asset Inventory Using MyRecon",
    description:
      "Build an accurate list of public domains, mail servers, and TLS SANs with MyRecon before verifying targets separately in MyPentest.",
    eyebrow: "MyRecon · Asset Inventory",
    h1: "Building a Pre-Pentest Asset Inventory with MyRecon",
    lead: "Catalog your organization's domains, DNS records, and certificate hostnames in MyRecon, then choose which owned hosts to test in MyPentest.",
    updated: "2026-12-01",
    overview: {
      heading: "Two Distinct Tools Working Cleanly Without Hidden Coupling",
      summary:
        "Before running an application penetration test, teams first have to remember every public domain, marketing portal, and regional endpoint they own. Relying on memory leaves older web assets untested.",
      context:
        "MyRecon helps security leads inventory public WHOIS records, DNS entries, and TLS SAN hostnames cleanly—while MyPentest remains a completely separate tool that only tests domains after explicit DNS TXT verification. Teams prune dead CNAMEs and stale DNS pointers upfront before verifying active targets.",
    },
    keyChecks: [
      {
        title: "Public Domain & DNS Footprint Map",
        detail:
          "Documents authoritative nameservers, MX relays, and public A/AAAA endpoints across your owned domains.",
        signal: "Structured asset inventory list",
      },
      {
        title: "TLS SAN Companion Host Leads",
        detail:
          "Extracts related hostnames from X.509 certificates via `myrecon-cli` to catch forgotten subdomains.",
        signal: "Candidate web surfaces for owner review",
      },
      {
        title: "Explicit Verification Separation",
        detail:
          "Maintains strict separation: MyRecon discovers public context, and teams separately verify authorized domains in MyPentest.",
        signal: "Zero accidental or unverified scanning",
      },
    ],
    workflowSteps: [
      {
        title: "Inventory Owned Assets in MyRecon",
        detail:
          "Review public DNS, WHOIS, and TLS SANs across your primary company domains.",
      },
      {
        title: "Prune Dead DNS & Unused Subdomains",
        detail:
          "Decommission obsolete records before spending testing cycles on retired apps.",
      },
      {
        title: "Verify Active Targets Separately in MyPentest",
        detail:
          "Add DNS TXT verification records inside MyPentest for the staging or production apps you choose to scan.",
      },
    ],
    remediationAndLimits: {
      heading: "No Automatic Cross-Tool Triggering",
      remediation:
        "Keep a living corporate domain inventory tied directly to DNS ownership records, prune unused records, and review TLS SAN expansions quarterly.",
      scopeLimit:
        "MyRecon operates separately from MyPentest and never feeds, pipes, or pushes discovered domains into MyPentest automatically; every scan requires independent DNS verification.",
    },
    faqs: [
      {
        question: "Does MyRecon automatically send discovered domains into MyPentest for scanning?",
        answer:
          "No. MyRecon and MyPentest operate separately; engineers review their inventory and verify authorized targets independently via DNS TXT in MyPentest.",
      },
      {
        question: "Can we get both MyRecon Pro and MyPentest Plus in one subscription?",
        answer:
          "Yes, the All-Tools Bundle on `/pricing` includes MyPentest, PhishLens, EndpointRadar (EDR), and MyRecon with a 7-day free trial.",
      },
      {
        question: "Where can teams read an attack surface inventory checklist?",
        answer:
          "See BugSnaps' Attack Surface Inventory guide for structured scoping templates.",
      },
    ],
    relatedSlugs: ["subdomain-passive-ip-myrecon", "corporate-security-osint-myrecon", "pentest-prep-osint-myrecon"],
    guideLinks: [
      { label: "Attack surface inventory guide", href: "/guides/attack-surface-inventory" },
    ],
  },
  {
    slug: "digital-footprint-cleanup-myrecon",
    productId: "myrecon",
    category: "Deployment & Regional",
    breadcrumbLabel: "Digital Footprint Cleanup",
    title: "Personal Digital Footprint Cleanup: MyRecon",
    description:
      "Find old public usernames, breached emails, and forgotten profiles with MyRecon so you can delete unused accounts and tighten privacy.",
    eyebrow: "MyRecon · Personal Privacy",
    h1: "Auditing and Cleaning Up Your Digital Footprint with MyRecon",
    lead: "Locate legacy public accounts, check historical email breach exposures, and prioritize password and privacy cleanup.",
    updated: "2026-11-27",
    overview: {
      heading: "Reducing Old Accounts That Collect Dust—and Breaches",
      summary:
        "Most people accumulate dozens of forgotten forum, developer, gaming, and shopping accounts over a decade. Even if you never log into them again, third-party breaches on those dormant sites still leak your email and old passwords.",
      context:
        "MyRecon Free Web & Android makes it simple for individuals to inspect public username trails and supported email breach exposure, complementing BugSnaps Personal digital cleanup checklists cleanly. Annual self-audits reveal forgotten social or developer logins, unredacted personal WHOIS details, and legacy leaked passwords needing rotation.",
    },
    keyChecks: [
      {
        title: "Forgotten Public Username Discovery",
        detail:
          "Checks where your usual handles still resolve publicly across supported platforms.",
        signal: "Checklist of dormant accounts to review or close",
      },
      {
        title: "Email & Password Exposure Review",
        detail:
          "Surfaces historical breach exposures on personal email addresses so compromised passwords get replaced everywhere.",
        signal: "Clear priority list for password-manager updates",
      },
      {
        title: "Personal Domain WHOIS Privacy Check",
        detail:
          "Verifies personal websites don't accidentally publish home addresses or phone numbers in public WHOIS.",
        signal: "Actionable registrar privacy check",
      },
    ],
    workflowSteps: [
      {
        title: "Search Your Primary Handles & Emails in MyRecon",
        detail:
          "Use `myrecon.xyz` or the Android app to map public exposure leads.",
      },
      {
        title: "Close Unused Accounts & Rotate Reused Passwords",
        detail:
          "Delete dormant profiles and assign unique password-manager credentials to accounts you keep.",
      },
      {
        title: "Enable App or Hardware MFA",
        detail:
          "Secure primary email, financial, and cloud accounts against credential stuffing.",
      },
    ],
    remediationAndLimits: {
      heading: "Ongoing Personal Hygiene",
      remediation:
        "Use distinct email aliases for untrusted online sign-ups, store unique credentials in a password manager, enable hardware MFA, and audit your public footprint once or twice a year.",
      scopeLimit:
        "Public username matches may include unrelated people using the same handle; verify profile ownership carefully before submitting account deletion requests.",
    },
    faqs: [
      {
        question: "Is MyRecon free for personal digital footprint cleanup?",
        answer:
          "Yes, MyRecon Free Web & Android covers personal public-source lookups at no cost.",
      },
      {
        question: "Does BugSnaps offer a personal security checklist too?",
        answer:
          "Yes, check `/personal` for practical digital footprint cleanup guidance.",
      },
      {
        question: "Can MyRecon delete old accounts automatically?",
        answer:
          "No, MyRecon helps you discover where public profiles and breach exposures appear so you can close or secure accounts directly.",
      },
    ],
    relatedSlugs: ["username-correlation-myrecon", "email-breach-triage-myrecon", "executive-exposure-myrecon"],
  },
  {
    slug: "apac-india-domain-myrecon",
    productId: "myrecon",
    category: "Deployment & Regional",
    breadcrumbLabel: "APAC & India Domains",
    title: "APAC & India Domain OSINT Checks via MyRecon",
    description:
      "Inspect .in, .co.in, and APAC domain WHOIS, DNS/SPF posture, TLS certs, and breach leads with MyRecon in INR or USD pricing.",
    eyebrow: "MyRecon · APAC & India",
    h1: "APAC and `.in` Domain Telemetry and OSINT Checks with MyRecon",
    lead: "Audit regional domain registrations, mail authentication, and passive TLS/header posture with INR (₹299/mo) or USD (US$3.99/mo) plans.",
    updated: "2026-11-29",
    overview: {
      heading: "Supporting Regional Brand Protection and Security Teams",
      summary:
        "Businesses operating across India and APAC face heavy `.in`, `.co.in`, and regional TLD typosquatting alongside partner domains missing basic SPF or DMARC email authentication protections and expiring certificates.",
      context:
        "MyRecon supports global and regional domain research on web (`myrecon.xyz`), Android 11+, and `myrecon-cli`—with transparent ₹299/mo INR and US$3.99/mo USD pricing, a 7-day free trial, and bundle savings. Security teams across India and APAC verify `.in` and `.co.in` registrar timelines, mail spoofing posture, and portal certificates cleanly.",
    },
    keyChecks: [
      {
        title: "Regional WHOIS & Nameserver Audits",
        detail:
          "Inspects creation dates, registrars, and nameservers across `.in`, `.co.in`, `.sg`, and global TLDs.",
        signal: "Clear registrar and timeline evidence on regional lookalikes",
      },
      {
        title: "Regional Mail Authentication (SPF / DMARC)",
        detail:
          "Checks TXT records across APAC corporate domains to catch missing anti-spoofing policies.",
        signal: "Gap alerts before vendor/invoice spoofing hits",
      },
      {
        title: "TLS Expiry & Header Grading via CLI",
        detail:
          "Inspects regional portal certificates and HTTP headers locally using `myrecon-cli`.",
        signal: "Fast certificate and HSTS/CSP verification",
      },
    ],
    workflowSteps: [
      {
        title: "Check Primary & Defensive `.in` Domains",
        detail:
          "Verify WHOIS lock status, expiry, and SPF/DMARC records in MyRecon.",
      },
      {
        title: "Audit Portal TLS & Headers Locally",
        detail:
          "Run `myrecon-cli` against authorized regional endpoints.",
      },
      {
        title: "Choose INR or USD Plan When Scaling",
        detail:
          "Start free or activate MyRecon Pro (₹299/mo / US$3.99/mo) or the All-Tools Bundle.",
      },
    ],
    remediationAndLimits: {
      heading: "Regional Domain Discipline",
      remediation:
        "Register defensive `.in`, `.co.in`, or regional TLD variations of core domains where warranted and enforce `p=reject` DMARC and strict SPF records on parked domains.",
      scopeLimit:
        "Registry WHOIS redaction policies vary across APAC ccTLDs; rely on authoritative DNS, TLS certificate SANs, and registrar metadata when contact fields are masked.",
    },
    faqs: [
      {
        question: "Does MyRecon Pro support INR billing for teams in India?",
        answer:
          "Yes, MyRecon Pro is priced at ₹299/month in India or US$3.99/month internationally, with a 7-day free trial.",
      },
      {
        question: "Can we inspect `.in` and `.co.in` DNS/SPF records in `myrecon-cli`?",
        answer:
          "Yes, DNS resolution, optional DoH, TLS inspection, and header grading work across any standard public TLD.",
      },
      {
        question: "Is the MyRecon Android app available globally?",
        answer:
          "Yes, via Google Play for Android 11+ alongside `myrecon.xyz` on the web.",
      },
    ],
    relatedSlugs: ["android-mobile-osint-myrecon", "dns-mx-spf-myrecon", "brand-protection-osint-myrecon"],
  },
  {
    slug: "multi-source-corroboration-myrecon",
    productId: "myrecon",
    category: "Deployment & Regional",
    breadcrumbLabel: "Multi-Source Corroboration",
    title: "Multi-Source OSINT Corroboration: MyRecon",
    description:
      "Combine WHOIS timelines, DNS/MX posture, TLS SANs, and breach/username leads in MyRecon for rigorous multi-source OSINT verification.",
    eyebrow: "MyRecon · Verification Methodology",
    h1: "Multi-Source OSINT Corroboration Workflows Using MyRecon",
    lead: "Cross-check domain, DNS, certificate, and handle clues together so investigations rest on corroborated patterns rather than single hits.",
    updated: "2026-12-01",
    overview: {
      heading: "Why Strong Investigations Stack Independent Technical Signals",
      summary:
        "Any single OSINT artifact can mislead: WHOIS privacy hides registrant names, CDNs share IPs across thousands of sites, and common handles collide globally. Reliable analysts layer independent signals—WHOIS age + DNS/MX + TLS SANs + handle context—before drawing conclusions.",
      context:
        "MyRecon web, Android 11+, and `myrecon-cli` provide modular building blocks so analysts combine technical domain, DNS, and TLS checks with identity and breach leads cleanly. Documenting corroborating evidence alongside explicit uncertainty guards investigations against false attribution from shared CDNs or common handles.",
    },
    keyChecks: [
      {
        title: "WHOIS + DNS + TLS Triangulation",
        detail:
          "Compares domain registration dates against certificate validity windows and active MX/SPF records.",
        signal: "Corroborated infrastructure timeline",
      },
      {
        title: "Handle + Email Exposure Cross-Checks",
        detail:
          "Reviews username hits alongside supported email exposure leads and linked domains carefully.",
        signal: "Distinguishes coincidental handles from corroborated links",
      },
      {
        title: "Exportable JSON/CSV Audit Trail",
        detail:
          "Captures each independent observation cleanly so peer reviewers validate every step.",
        signal: "Reproducible investigative evidence",
      },
    ],
    workflowSteps: [
      {
        title: "Gather Technical Infrastructure Signals First",
        detail:
          "Pull WHOIS age, DNS/MX, and `myrecon-cli` TLS SAN/header outputs.",
      },
      {
        title: "Add Public Handle & Breach Context Carefully",
        detail:
          "Cross-check public username and supported email leads without assuming identity automatically.",
      },
      {
        title: "Pair With PhishLens for Suspicious URLs",
        detail:
          "Inspect links tied to investigated domains locally in PhishLens before escalation.",
      },
    ],
    remediationAndLimits: {
      heading: "Honest Evidence Grading",
      remediation:
        "Label every analytical conclusion with the exact independent signals supporting it and note conflicting, stale, or redacted evidence transparently inside exported research notes and peer review summaries.",
      scopeLimit:
        "Even multi-source public OSINT remains probabilistic investigative leads rather than legal proof unless confirmed independently through authoritative registrar records or direct out-of-band owner verification.",
    },
    faqs: [
      {
        question: "Why combine `myrecon-cli` TLS checks with MyRecon WHOIS lookups?",
        answer:
          "Comparing WHOIS registration timestamps with X.509 certificate issuance dates and SANs quickly exposes newly stood-up clone sites.",
      },
      {
        question: "Does MyRecon support optional Cloudflare DNS-over-HTTPS in the CLI?",
        answer:
          "Yes, `myrecon-cli` includes optional Cloudflare DoH JSON parsing alongside local socket lookups.",
      },
      {
        question: "Can teams try all BugSnaps security tools together?",
        answer:
          "Yes, the All-Tools Bundle gives access to MyPentest, PhishLens, EndpointRadar (EDR), and MyRecon with a 7-day free trial.",
      },
    ],
    relatedSlugs: ["public-attribution-limits-myrecon", "osint-investigator-myrecon", "tls-x509-cli-myrecon"],
  },
  {
    slug: "cloudflare-doh-myrecon",
    productId: "myrecon",
    category: "Tech Stacks",
    breadcrumbLabel: "Cloudflare DoH & Local DNS",
    title: "Local DNS & Cloudflare DoH Parsing: MyRecon",
    description:
      "Compare local socket resolution and optional Cloudflare DNS-over-HTTPS JSON parsing inside the open-source MyRecon Community CLI.",
    eyebrow: "MyRecon · DNS Tooling",
    h1: "Local Resolution and Optional Cloudflare DoH in MyRecon Community CLI",
    lead: "Inspect DNS records locally or query structured Cloudflare DNS-over-HTTPS JSON cleanly while enforcing domain allowlists.",
    updated: "2026-11-27",
    overview: {
      heading: "Clean DNS Visibility Across Restricted and Standard Networks",
      summary:
        "Corporate split-horizon DNS often returns internal office records rather than what external users see—while raw `dig` output takes extra boilerplate parsing inside automated Python security scripts when checking TXT, SPF, and MX records.",
      context:
        "`open-source/community-tools/myrecon-cli` supports both local socket resolution (guarded by default private-IP blocking) and optional Cloudflare DNS-over-HTTPS JSON parsing for clean public external DNS views. Comparing split-horizon internal records against public DoH answers exposes missing SPF, DMARC, or dangling CNAME configurations rapidly.",
    },
    keyChecks: [
      {
        title: "External View via Cloudflare DoH",
        detail:
          "Queries public DNS records over HTTPS JSON cleanly when comparing external resolution against internal split-DNS.",
        signal: "Structured JSON RRsets free of local resolver caching quirks",
      },
      {
        title: "Local Resolution With Private-IP Guard",
        detail:
          "Resolves hostnames via Python `socket` and blocks private/loopback IPs by default before passive checks run.",
        signal: "Safe local DNS resolution without SSRF exposure",
      },
      {
        title: "TXT, MX & SPF Verification",
        detail:
          "Inspects TXT and MX records cleanly to verify SPF, DMARC, and mail-routing changes after DNS updates.",
        signal: "Immediate confirmation of DNS propagation",
      },
    ],
    workflowSteps: [
      {
        title: "Validate Domain Scope First",
        detail:
          "Ensure target domains sit inside your `--allow` list before querying.",
      },
      {
        title: "Compare Local vs. External DoH Resolution",
        detail:
          "Spot split-DNS mismatches or stale internal overrides quickly.",
      },
      {
        title: "Verify Mail & Header Hygiene Together",
        detail:
          "Combine DNS checks with `myrecon-cli` passive TLS and HTTP header grading.",
      },
    ],
    remediationAndLimits: {
      heading: "Transparent DNS Lookup Privacy",
      remediation:
        "Use local socket resolution inside private testbeds and reserve external Cloudflare DNS-over-HTTPS queries strictly for public external domain verification, MX/SPF validation, and propagation checks.",
      scopeLimit:
        "External DoH queries resolve public domain names through external Cloudflare resolvers; avoid sending unreleased confidential internal corporate hostnames or staging secrets to external DNS endpoints.",
    },
    faqs: [
      {
        question: "Why compare local DNS resolution against Cloudflare DoH?",
        answer:
          "Split-horizon office DNS can mask public misconfigurations—checking external DoH shows what external attackers and mail gateways actually see.",
      },
      {
        question: "Does `myrecon-cli` require third-party `dnspython` packages?",
        answer:
          "No, it uses Python 3.9+ standard library (`urllib` + `socket`) only.",
      },
      {
        question: "Can we verify DNS TXT propagation for MyPentest verification too?",
        answer:
          "Yes, checking public TXT records via DoH confirms propagation quickly before triggering MyPentest verification.",
      },
    ],
    relatedSlugs: ["dns-mx-spf-myrecon", "scope-cidr-guard-myrecon", "soc-enrichment-myrecon"],
  },
];
