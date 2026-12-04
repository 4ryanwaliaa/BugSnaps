import type { PromoPage } from "@/lib/promo-clusters/types";

export const PHISHLENS_PROMO_PAGES: PromoPage[] = [
  {
    slug: "healthcare-phishing-triage-phishlens",
    productId: "phishlens",
    category: "Industries",
    breadcrumbLabel: "Healthcare Phishing Triage",
    title: "Healthcare Phishing Link Checks: PhishLens",
    description:
      "Inspect suspicious EHR, lab, and payroll links locally in PhishLens without visiting unknown hosts. Protect clinic staff from credential traps.",
    eyebrow: "PhishLens · Healthcare Security",
    h1: "Local Phishing Link Triage for Healthcare and Clinic Teams",
    lead: "Review suspicious EHR reset links, fake lab notices, and supplier portal URLs in your browser before clinical staff click.",
    updated: "2026-11-29",
    overview: {
      heading: "Checking Urgent Clinical and Payroll Lures Without Visiting Them",
      summary:
        "Healthcare staff receive constant password-reset, credentialing, and vendor portal emails under time pressure. Opening a link in a browser—even to inspect it—exposes clinic endpoints and confirms recipient engagement to attackers.",
      context:
        "PhishLens parses suspicious URLs locally in your browser without connecting to the destination website, highlighting deceptive hostnames, lookalike domains, and nested redirects in plain language.",
    },
    keyChecks: [
      {
        title: "Destination Hostname Isolation",
        detail:
          "Extracts and displays the true registrable domain locally so staff see whether `portal-ehr-verify.example` matches their real provider.",
        signal: "Exact hostname breakdown without firing an HTTP GET request",
      },
      {
        title: "EHR & SSO Brand Lookalike Signals",
        detail:
          "Checks host labels for homoglyphs, punycode labels, and digit substitutions impersonating clinical or SSO login pages.",
        signal: "Cross-script characters or typosquatting patterns in host labels",
      },
      {
        title: "Redacted Evidence Export for Clinic IT",
        detail:
          "Generates redacted CSV or JSON summaries so nurses or clinic coordinators can escalate suspicious URLs safely.",
        signal: "Structured triage note ready for IT helpdesk review",
      },
    ],
    workflowSteps: [
      {
        title: "Paste Defanged or Raw Link Into PhishLens",
        detail:
          "Copy the suspicious link from email preview without clicking it and paste directly into `/phishing-detector`.",
      },
      {
        title: "Review Local Lexical Signals First",
        detail:
          "Inspect the true destination hostname, userinfo `@` traps, and redirect parameters with zero network contact.",
      },
      {
        title: "Run Optional DoH or `.eml` Header CLI Check",
        detail:
          "Use optional Cloudflare DNS-over-HTTPS when needed, or inspect full `.eml` headers offline with the PhishLens Python CLI.",
      },
    ],
    remediationAndLimits: {
      heading: "Helping Healthcare Staff Pause Before Login",
      remediation:
        "Train staff to paste unknown login links into PhishLens first and combine URL review with SPF/DKIM/DMARC verification on `.eml` attachments.",
      scopeLimit:
        "Lexical URL checks do not crawl destination pages or replace endpoint EDR and email gateway controls; optional DoH queries share only the hostname with Cloudflare.",
    },
    faqs: [
      {
        question: "Does pasting a clinic phishing link into PhishLens open the malicious webpage?",
        answer:
          "No. PhishLens analyzes URL structure locally inside your browser without loading the destination website.",
      },
      {
        question: "Can PhishLens inspect patient-portal email headers offline?",
        answer:
          "Yes, the open-source PhishLens Community Python CLI (`open-source/community-tools/phishlens-cli`) parses `.eml` headers offline for SPF, DKIM, and DMARC alignment.",
      },
      {
        question: "Does PhishLens catch every phishing email targeting clinics?",
        answer:
          "No single URL checker guarantees 100% phishing detection; use PhishLens signals alongside IT escalation and MFA.",
      },
    ],
    relatedSlugs: ["finance-ap-phishing-phishlens", "punycode-homoglyph-phishlens", "offline-eml-cli-phishlens"],
    guideLinks: [
      { label: "Phishing link checker benchmark", href: "/benchmarks/phishing-link-checker" },
    ],
  },
  {
    slug: "finance-ap-phishing-phishlens",
    productId: "phishlens",
    category: "Industries",
    breadcrumbLabel: "Finance & AP Triage",
    title: "Accounts Payable Link Triage via PhishLens",
    description:
      "Verify vendor invoice links, bank-change requests, and doc-share URLs locally with PhishLens before finance teams approve wire transfers.",
    eyebrow: "PhishLens · Finance & Treasury",
    h1: "Phishing Link Inspection for Finance and Accounts Payable Teams",
    lead: "Spot lookalike vendor domains, nested redirects, and `@` credential traps in invoice and remittance-change emails.",
    updated: "2026-12-01",
    overview: {
      heading: "Slowing Down Urgent Invoice and Remittance Traps",
      summary:
        "Accounts payable teams are prime targets for vendor-impersonation emails carrying fake PDF invoice links or cloud-storage login lures. Attackers frequently hide phishing hosts behind legitimate-looking open redirects or lookalike vendor domains.",
      context:
        "PhishLens unpacks nested redirect parameters, reveals deceptive `@` userinfo prefixes, and checks Punycode labels locally before finance staff open an invoice link.",
    },
    keyChecks: [
      {
        title: "Nested Open Redirect Unpacking",
        detail:
          "Detects `url=`, `next=`, or `redirect=` query strings wrapping an unrelated third-party domain inside a trusted host prefix.",
        signal: "Hidden secondary destination URL inside query parameters",
      },
      {
        title: "Vendor Domain Lookalike Checks",
        detail:
          "Flags homoglyphs, hyphen padding, and subtle character swaps mimicking known SaaS billing or supplier portals.",
        signal: "Lexical similarity or cross-script anomaly against legitimate domains",
      },
      {
        title: "Offline `.eml` Reply-To Mismatch Check",
        detail:
          "Pairs browser URL review with PhishLens Community CLI to detect `From` vs. `Reply-To` or `Return-Path` spoofing in `.eml` files.",
        signal: "Header alignment anomalies in vendor payment-change messages",
      },
    ],
    workflowSteps: [
      {
        title: "Inspect Invoice Link Locally",
        detail:
          "Copy the link address from the vendor message and inspect it in PhishLens without visiting the target.",
      },
      {
        title: "Cross-Check Reply-To & Sender Headers",
        detail:
          "For suspicious bank-change notices, run the `.eml` file through the offline PhishLens Community CLI.",
      },
      {
        title: "Verify Wire Changes Out-of-Band",
        detail:
          "Confirm any vendor bank-account update via a previously verified phone number before releasing payment.",
      },
    ],
    remediationAndLimits: {
      heading: "Pairing Link Triage With Payment Controls",
      remediation:
        "Require out-of-band phone verification for all vendor remittance updates and batch-triage suspicious links in PhishLens Team Pro.",
      scopeLimit:
        "A clean URL verdict never verifies a supplier's real-world identity or authorizes a wire transfer; always validate banking changes out-of-band.",
    },
    faqs: [
      {
        question: "Why do attackers use open redirects in invoice phishing?",
        answer:
          "Wrapping a malicious target inside a known marketing or cloud redirect URL tricks quick visual inspection into trusting the outer domain.",
      },
      {
        question: "Can finance teams inspect 100 suspicious vendor links at once?",
        answer:
          "Yes, PhishLens Team supports batch triage of up to 100 URLs and redacted CSV/JSON exports.",
      },
      {
        question: "Does PhishLens send our confidential invoice URLs to external servers?",
        answer:
          "Local lexical inspection stays in your browser; only optional DNS lookups query Cloudflare DNS-over-HTTPS with the hostname.",
      },
    ],
    relatedSlugs: ["invoice-payment-phish-phishlens", "nested-redirect-phishlens", "userinfo-trap-phishlens"],
  },
  {
    slug: "legal-ma-phishing-phishlens",
    productId: "phishlens",
    category: "Industries",
    breadcrumbLabel: "Legal & M&A Link Checks",
    title: "Legal & M&A Data Room URL Review in PhishLens",
    description:
      "Check e-signature and virtual data room links locally with PhishLens. Catch lookalike portals and redirect traps without exposing deal URLs.",
    eyebrow: "PhishLens · Legal & Deal Teams",
    h1: "Private Phishing URL Review for Legal and M&A Deal Teams",
    lead: "Verify DocuSign-style lures, virtual data room invites, and opposing-counsel links locally without sending sensitive URLs to third parties.",
    updated: "2026-11-28",
    overview: {
      heading: "Inspecting Sensitive Deal Links Without External Telemetry Leaks",
      summary:
        "Law firms and M&A advisors receive urgent e-signature and data-room links where even submitting the full path and query tokens to a public scanner can leak confidential deal names or access tokens.",
      context:
        "PhishLens runs URL lexical inspection locally in the browser—and offers an offline Python CLI (`phishlens-cli`)—so partners inspect structure, homoglyphs, subdomain spoofing, and hidden redirects privately without sending matter tokens over the wire.",
    },
    keyChecks: [
      {
        title: "Zero-Upload Browser Lexical Inspection",
        detail:
          "Parses scheme, userinfo, hostname, Punycode labels, and query parameters completely inside browser memory without touching remote endpoints or external scanners.",
        signal: "Full structural verdict without transmitting sensitive deal paths",
      },
      {
        title: "E-Signature & Data Room Impersonation",
        detail:
          "Highlights deceptive subdomains (`docusign.verify-deal.example`) and lookalike characters hiding actual registrable hosts.",
        signal: "Subdomain spoofing or homoglyph brand imitation",
      },
      {
        title: "Offline `.eml` Header Alignment",
        detail:
          "Uses PhishLens Community CLI locally to audit SPF, DKIM, DMARC, and `Reply-To` discrepancies on saved `.eml` invites.",
        signal: "Authentication-Results failures or forged sender headers",
      },
    ],
    workflowSteps: [
      {
        title: "Copy Link Without Clicking",
        detail:
          "Right-click and copy the data-room or e-signature link into PhishLens.",
      },
      {
        title: "Verify Registrable Domain & Subdomain Depth",
        detail:
          "Confirm the true top-level domain belongs to the expected legal or signature vendor.",
      },
      {
        title: "Export Redacted Triage Notes",
        detail:
          "Generate redacted evidence snippets for firm IT security without exposing full matter URLs.",
      },
    ],
    remediationAndLimits: {
      heading: "Confidentiality-First Link Hygiene",
      remediation:
        "Keep optional external DoH disabled when reviewing strictly confidential deal URLs, and rely on local lexical + offline `.eml` checks.",
      scopeLimit:
        "PhishLens checks URL structure and headers rather than authenticating opposing counsel identity; confirm unexpected signature requests directly.",
    },
    faqs: [
      {
        question: "Does PhishLens upload full URLs and query tokens to BugSnaps servers?",
        answer:
          "No. Browser checks run locally; if you opt into the optional DNS check, only the hostname is sent to Cloudflare DoH.",
      },
      {
        question: "Can we run PhishLens offline on air-gapped or firm-managed laptops?",
        answer:
          "Yes, the Apache-2.0 PhishLens Community CLI runs 100% offline using Python 3.9+ standard library.",
      },
      {
        question: "How does PhishLens spot fake subdomain URLs like `docusign.login.evil.com`?",
        answer:
          "It splits the hostname explicitly to spotlight the true registrable domain (`evil.com`) rather than the misleading leading subdomain.",
      },
    ],
    relatedSlugs: ["executive-protection-phishlens", "lookalike-saas-domain-phishlens", "offline-eml-cli-phishlens"],
  },
  {
    slug: "education-campus-phishing-phishlens",
    productId: "phishlens",
    category: "Industries",
    breadcrumbLabel: "Campus & University Triage",
    title: "Campus & Student Phishing Triage: PhishLens",
    description:
      "Help university helpdesks and campus IT review scholarship, MFA-reset, and LMS phishing URLs locally using PhishLens batch triage.",
    eyebrow: "PhishLens · Higher Ed & Campus IT",
    h1: "Campus Helpdesk Phishing Triage for Universities and Schools",
    lead: "Equip student IT desks and campus SOC analysts to unpack lookalike SSO portals and batch-inspect reported phishing links fast.",
    updated: "2026-11-26",
    overview: {
      heading: "Handling High-Volume Campus Phishing Waves With Lean Staff",
      summary:
        "Universities face recurring waves of fake scholarship forms, library-login traps, and campus MFA-reset lures targeting thousands of students at term start. Lean campus helpdesks need fast, explainable URL verdicts.",
      context:
        "PhishLens offers free local browser checks, shared team triage (`/phishing-detector/team`) for batches up to 100 links, IOC refanging, and plain-language signal explanations easy for student Tier-1 helpdesk analysts to interpret quickly during busy semester onboarding peaks.",
    },
    keyChecks: [
      {
        title: "Batch 100-URL Campus Queue Review",
        detail:
          "Pastes up to 100 student-reported URLs at once to separate obvious lookalike traps from legitimate campus links.",
        signal: "Prioritized risk signals across bulk user submissions",
      },
      {
        title: "Defanged IOC Refanging (`hxxp` / `[.]`)",
        detail:
          "Automatically normalizes `hxxps://` and `[.]` IOCs pasted from campus abuse queues into inspectable URL structures.",
        signal: "Clean parsed URL breakdown from defanged threat tickets",
      },
      {
        title: "Plain-Language Signal Explanations",
        detail:
          "Explains why a link triggered warnings (e.g., Punycode mismatch or credential `@` prefix) so analysts educate reporters.",
        signal: "Human-readable triage rationale ready for ticket replies",
      },
    ],
    workflowSteps: [
      {
        title: "Collect Reported Links in Campus Abuse Queue",
        detail:
          "Gather defanged or raw URLs from student phishing reports.",
      },
      {
        title: "Run Local or Batch PhishLens Triage",
        detail:
          "Use PhishLens to score lexical anomalies, redirects, and optional DoH resolution.",
      },
      {
        title: "Export Redacted CSV for Blocking",
        detail:
          "Export clean CSV/JSON summaries to feed campus email blocklists or security awareness updates.",
      },
    ],
    remediationAndLimits: {
      heading: "Supporting Campus Awareness Alongside Email Controls",
      remediation:
        "Publish clear SSO domain reminders to students and enforce FIDO2/hardware-backed MFA where possible to neutralize credential-harvesting links.",
      scopeLimit:
        "PhishLens supports analyst triage and education; it is not a mail-gateway blocker and cannot detect novel links hosted on clean compromised campus pages.",
    },
    faqs: [
      {
        question: "Is PhishLens free for university helpdesk analysts checking individual links?",
        answer:
          "Yes, local single-link browser checks and the Apache-2.0 Community CLI are free with no account required.",
      },
      {
        question: "Can student analysts understand PhishLens outputs without deep threat-intel training?",
        answer:
          "Yes. Every check outputs plain-language descriptions explaining what was seen in the URL.",
      },
      {
        question: "How does PhishLens handle defanged links like `hxxps://campus[.]edu[.]evil[.]com`?",
        answer:
          "PhishLens automatically refangs `hxxp` and bracketed dots locally without contacting the server.",
      },
    ],
    relatedSlugs: ["batch-soc-triage-phishlens", "ioc-refanging-phishlens", "it-helpdesk-triage-phishlens"],
  },
  {
    slug: "retail-ecommerce-phishlens",
    productId: "phishlens",
    category: "Industries",
    breadcrumbLabel: "Retail & Brand Phishing",
    title: "Retail & Supplier Scam URL Audits in PhishLens",
    description:
      "Inspect fake shipping alerts, gift-card lures, and brand-impersonation links locally in PhishLens before store managers or buyers click.",
    eyebrow: "PhishLens · Retail & Consumer Brands",
    h1: "Triage Fake Delivery Links and Retail Brand Impersonation with PhishLens",
    lead: "Review customer-reported scam links, fake carrier SMS URLs, and supplier login traps locally with zero outbound risk.",
    updated: "2026-11-25",
    overview: {
      heading: "Triaging Brand-Abuse Reports From Store Staff and Shoppers",
      summary:
        "Retailers and consumer ecommerce brands deal with constant SMS delivery scams, fake refund portals, loyalty-point traps, and supplier-portal credential lures abusing their brand name across regions.",
      context:
        "Customer support and trust-and-safety analysts can paste reported URLs into PhishLens to unpack shorteners and nested redirects, check cross-script homoglyphs, spot deceptive brand subdomains, isolate true registrable root hosts, and export redacted CSV evidence for registrar takedown requests and internal blocklists without touching live scam pages.",
    },
    keyChecks: [
      {
        title: "Brand Typo & Homoglyph Detection",
        detail:
          "Spots subtle character swaps (`rn` vs `m`, Cyrillic lookalikes, digit `1`/`0` replacements) impersonating your retail brand.",
        signal: "Cross-script or lookalike brand tokens in suspicious domains",
      },
      {
        title: "Carrier & Payment Redirect Unwrapping",
        detail:
          "Reveals nested redirect parameters hidden inside fake parcel-tracking or refund-confirmation links.",
        signal: "Mismatched final destination hostnames inside query strings",
      },
      {
        title: "Redacted Evidence Exports for Takedowns",
        detail:
          "Produces clean JSON/CSV summaries suitable for internal brand-protection escalation.",
        signal: "Consistent triage records without exposing reporter PII",
      },
    ],
    workflowSteps: [
      {
        title: "Gather Reported Scam URLs From Support",
        detail:
          "Collect SMS or email URLs forwarded by shoppers and store managers.",
      },
      {
        title: "Inspect Batch Signals in PhishLens",
        detail:
          "Run lexical and optional DoH checks to classify impersonation domains quickly.",
      },
      {
        title: "Hand Off Verified Indicators",
        detail:
          "Export redacted CSVs to takedown providers or blocklists.",
      },
    ],
    remediationAndLimits: {
      heading: "Fast First-Pass Screening for Retail Support",
      remediation:
        "Pair PhishLens link screening with strict DMARC enforcement (`p=reject`) on your primary retail domains, customer scam-reporting guidelines, and separate MyRecon lookalike domain discovery.",
      scopeLimit:
        "PhishLens inspects URL strings and optional DNS records locally without loading target sites; it does not crawl live scam pages or submit automated registrar takedowns.",
    },
    faqs: [
      {
        question: "Can retail support teams check suspicious SMS links without opening them?",
        answer:
          "Yes. Pasting an SMS URL into PhishLens analyzes its hostname, redirects, and Punycode locally without loading the page.",
      },
      {
        question: "What if the scam uses a URL shortener?",
        answer:
          "PhishLens flags known URL shorteners as opaque redirects because the underlying destination cannot be verified purely from lexical parsing.",
      },
      {
        question: "Can we combine PhishLens with MyRecon for lookalike domain monitoring?",
        answer:
          "Yes, MyRecon supports WHOIS, DNS, and domain footprint research alongside PhishLens URL triage.",
      },
    ],
    relatedSlugs: ["lookalike-saas-domain-phishlens", "qr-quishing-links-phishlens", "ioc-refanging-phishlens"],
  },
  {
    slug: "hr-recruiting-phishing-phishlens",
    productId: "phishlens",
    category: "Industries",
    breadcrumbLabel: "HR & Recruiting Triage",
    title: "HR & Recruiting Resume URL Triage in PhishLens",
    description:
      "Inspect applicant portfolio links, fake DocuSign offer lures, and HR portal URLs locally with PhishLens before recruiters open unknown hosts.",
    eyebrow: "PhishLens · Talent & People Ops",
    h1: "Checking Applicant and Offer-Letter Links Safely with PhishLens",
    lead: "Give HR coordinators and recruiters a fast local browser check for unfamiliar portfolio links, cloud doc shares, and HRIS login traps.",
    updated: "2026-11-24",
    overview: {
      heading: "Reducing Risk in High-Volume Recruiting Inboxes",
      summary:
        "Recruiters open dozens of external portfolio, GitHub, and cloud-resume links daily—making HR teams frequent targets for credential harvesters disguised as candidate links, fake calendar invites, or spoofed HRIS notifications.",
      context:
        "PhishLens runs instantaneously in any modern browser with zero extension setup, letting recruiters and talent coordinators preview true destination domains, `@` credential traps, hidden redirects, and homoglyphs before clicking.",
    },
    keyChecks: [
      {
        title: "True Hostname Preview Before Click",
        detail:
          "Displays the exact target domain and subdomain hierarchy so disguised file-hosting traps stand out immediately.",
        signal: "Clear hostname separation before any network request occurs",
      },
      {
        title: "Userinfo `@` & Redirect Inspection",
        detail:
          "Flags deceptive URLs formatted like `https://linkedin.com@evil.example/resume` that fool casual hover previews.",
        signal: "Presence of `@` userinfo credentials or embedded redirect URLs",
      },
      {
        title: "HRIS Login Impersonation Signals",
        detail:
          "Highlights lookalike domains mimicking Workday, Greenhouse, Lever, or Microsoft 365 SSO prompts.",
        signal: "Brand lookalike or Punycode domain warnings",
      },
    ],
    workflowSteps: [
      {
        title: "Copy Unfamiliar Candidate or HRIS Link",
        detail:
          "Right-click the candidate link or email button instead of opening it directly.",
      },
      {
        title: "Check Locally in PhishLens",
        detail:
          "Inspect the domain verdict and plain-language warning indicators.",
      },
      {
        title: "Escalate Suspicious Lures to Helpdesk",
        detail:
          "Use redacted export or screenshot to alert IT if lookalike credentials or redirects appear.",
      },
    ],
    remediationAndLimits: {
      heading: "Low-Friction Safety for People Operations",
      remediation:
        "Bookmark `/phishing-detector` for recruiting teams, require candidate portfolios via verified ATS upload fields rather than arbitrary shortened URLs, and warn staff against unexpected `@` credential traps.",
      scopeLimit:
        "PhishLens inspects URL structure and email headers rather than scanning downloaded `.pdf`, `.docx`, or `.zip` resume files for macro or binary malware payloads.",
    },
    faqs: [
      {
        question: "Do recruiters need an account to check a candidate link in PhishLens?",
        answer:
          "No. Free single-URL checks run locally in the browser with no sign-up or payment required.",
      },
      {
        question: "Why are `@` symbols inside URLs dangerous for recruiters?",
        answer:
          "Browsers treat text before `@` as a username and connect to the host after `@`, making `https://github.com@evil.example` go to `evil.example`.",
      },
      {
        question: "Does PhishLens scan downloaded resume files?",
        answer:
          "No. PhishLens analyzes URLs and email headers; use EndpointRadar (EDR) and endpoint AV for local host file posture.",
      },
    ],
    relatedSlugs: ["userinfo-trap-phishlens", "it-helpdesk-triage-phishlens", "byod-mobile-phishlens"],
  },
  {
    slug: "punycode-homoglyph-phishlens",
    productId: "phishlens",
    category: "Workflows & Threats",
    breadcrumbLabel: "Punycode & Homoglyphs",
    title: "Punycode & IDN Homoglyph Check via PhishLens",
    description:
      "Decode RFC 3492 xn-- Punycode domains and detect cross-script Cyrillic/Greek homoglyph spoofing locally with PhishLens and Community CLI.",
    eyebrow: "PhishLens · IDN & Homoglyph Detection",
    h1: "Decoding Punycode and Cross-Script Homoglyph Domains in PhishLens",
    lead: "Expose visually identical Unicode characters and `xn--` Punycode labels locally before users trust lookalike login domains.",
    updated: "2026-12-01",
    overview: {
      heading: "How Homoglyph Attacks Fool Careful Visual Inspection",
      summary:
        "Internationalized Domain Names (IDNs) allow Cyrillic, Greek, or Latin-extended characters that appear indistinguishable from ASCII letters in common sans-serif fonts (`а` vs `a`, `о` vs `o`). Attackers register lookalike IDNs to defeat manual hover checks.",
      context:
        "PhishLens decodes RFC 3492 `xn--` Punycode labels and flags mixed-script homoglyphs locally in both the browser interface and the offline PhishLens Community Python CLI, exposing deceptive lookalikes without contacting untrusted hosts.",
    },
    keyChecks: [
      {
        title: "RFC 3492 Punycode Label Decoding",
        detail:
          "Converts `xn--` labels into Unicode and compares underlying codepoints against standard ASCII brand characters.",
        signal: "Explicit `xn--` Punycode marker and decoded Unicode label display",
      },
      {
        title: "Cross-Script Character Mixing",
        detail:
          "Flags hostnames combining Latin characters with Cyrillic, Greek, or mathematical lookalikes in a single label.",
        signal: "Mixed-script Unicode anomaly in domain labels",
      },
      {
        title: "ASCII Confusable Substitutions",
        detail:
          "Detects classic numeric and visual swaps (`rn` for `m`, `1` for `l`, `0` for `o`) paired with brand keywords.",
        signal: "Brand lookalike edit-distance and character-substitution alerts",
      },
    ],
    workflowSteps: [
      {
        title: "Paste Suspicious Unicode or `xn--` Link",
        detail:
          "Enter the raw or defanged URL into PhishLens browser triage or `phishlens_community inspect-url`.",
      },
      {
        title: "Inspect Decoded Codepoint Breakdown",
        detail:
          "Review whether the hostname mixes non-Latin scripts or resolves via Punycode.",
      },
      {
        title: "Document & Block Confirmed Lookalikes",
        detail:
          "Export JSON/CSV evidence for SOC blocklists and security awareness briefings.",
      },
    ],
    remediationAndLimits: {
      heading: "Reliable IDN Inspection Without Guesswork",
      remediation:
        "Configure mail gateways and browsers to display Punycode `xn--` forms for untrusted mixed-script domains, educate helpdesk staff on Cyrillic/Latin lookalikes, and enforce FIDO2 passkey authentication.",
      scopeLimit:
        "Legitimate international businesses also use Punycode domains; treat Punycode alerts as strong context to verify domain ownership rather than automatic proof of malicious intent.",
    },
    faqs: [
      {
        question: "Are all `xn--` Punycode domains malicious?",
        answer:
          "No. Internationalized domains legitimately use Punycode for non-ASCII languages. PhishLens highlights mixed scripts and brand lookalike patterns to assist human review.",
      },
      {
        question: "Does the offline PhishLens Python CLI include Punycode decoding?",
        answer:
          "Yes, `open-source/community-tools/phishlens-cli` includes an RFC 3492 Punycode decoder and cross-script homoglyph check using Python stdlib.",
      },
      {
        question: "Does PhishLens connect to an IDN domain to check its SSL certificate?",
        answer:
          "No, PhishLens evaluates the URL string locally without opening a connection to the target.",
      },
    ],
    relatedSlugs: ["lookalike-saas-domain-phishlens", "multilingual-lookalike-phishlens", "offline-eml-cli-phishlens"],
    guideLinks: [
      { label: "Phishing link checker comparison", href: "/compare/phishing-link-checkers" },
    ],
  },
  {
    slug: "nested-redirect-phishlens",
    productId: "phishlens",
    category: "Workflows & Threats",
    breadcrumbLabel: "Nested Open Redirects",
    title: "Nested Open Redirect Inspection: PhishLens",
    description:
      "Unwrap multi-hop open redirects and hidden destination parameters locally with PhishLens before clicking trusted-looking tracking links.",
    eyebrow: "PhishLens · Redirect Unwrapping",
    h1: "Detecting Nested Open Redirects and Hidden Destination URLs",
    lead: "Surface destination URLs buried inside `redirect=`, `next=`, and tracking query parameters without loading the outer webpage.",
    updated: "2026-11-30",
    overview: {
      heading: "Why Legitimate Domains Still Deliver Phishing Payloads",
      summary:
        "Attackers abuse open redirects on reputable marketing sites, search engines, and cloud services to wrap malicious URLs behind a trusted outer hostname. Casual link previews only show the outer domain.",
      context:
        "PhishLens recursively parses query strings and percent-encoded parameters locally, extracting embedded `http://` or `https://` targets and evaluating the hidden destination hostname before any user follows the outer link. Analysts immediately spot trusted search, email-marketing, or SSO redirectors weaponized to cloak unrelated phishing hosts.",
    },
    keyChecks: [
      {
        title: "Recursive Query Parameter Extraction",
        detail:
          "Decodes nested URL-encoded values inside `url`, `next`, `dest`, `target`, `continue`, and `u` parameters.",
        signal: "Extracted secondary destination hostnames flagged alongside the outer URL",
      },
      {
        title: "Cross-Domain Redirect Mismatch",
        detail:
          "Compares the outer link host against extracted redirect hosts to highlight unexpected third-party hops.",
        signal: "Trusted outer domain pointing toward unrelated external domain",
      },
      {
        title: "Shortener & Opaque Wrapper Alerts",
        detail:
          "Flags known link shorteners where static URL inspection cannot confirm the final landing page.",
        signal: "Explicit opacity warning advising caution on shortened links",
      },
    ],
    workflowSteps: [
      {
        title: "Paste Full Query-Heavy URL Into PhishLens",
        detail:
          "Include all query parameters so PhishLens can decode nested target strings locally.",
      },
      {
        title: "Inspect Extracted Inner Destinations",
        detail:
          "Verify whether the inner `next=` or `redirect=` host matches an expected service.",
      },
      {
        title: "Patch Open Redirects in Your Own Apps",
        detail:
          "Use MyPentest on your own staging sites to find and close unintended open-redirect parameters.",
      },
    ],
    remediationAndLimits: {
      heading: "Static Extraction Limits on Dynamic Shorteners",
      remediation:
        "Strip unnecessary marketing tracking wrappers before forwarding links internally and validate redirect parameters against strict origin allowlists in your own web apps using MyPentest.",
      scopeLimit:
        "PhishLens inspects redirect URLs embedded lexically inside the link string; server-side HTTP 302 redirects behind URL shorteners cannot be resolved without network retrieval.",
    },
    faqs: [
      {
        question: "Can PhishLens unwrap encoded `%2F` redirect URLs automatically?",
        answer:
          "Yes, PhishLens decodes common percent-encoded redirect parameters locally to expose embedded URLs.",
      },
      {
        question: "Why does PhishLens warn on URL shorteners like `bit.ly`?",
        answer:
          "Because PhishLens never visits destination URLs by default, a shortener hides the true hostname from static lexical checks.",
      },
      {
        question: "Does PhishLens Team Pro extract nested redirects in bulk batches?",
        answer:
          "Yes, batch triage applies the same lexical and redirect inspection across up to 100 submitted URLs.",
      },
    ],
    relatedSlugs: ["finance-ap-phishing-phishlens", "userinfo-trap-phishlens", "qr-quishing-links-phishlens"],
  },
  {
    slug: "userinfo-trap-phishlens",
    productId: "phishlens",
    category: "Workflows & Threats",
    breadcrumbLabel: "Userinfo @ Credential Traps",
    title: "Spot Userinfo @ URL Traps Using PhishLens",
    description:
      "Detect deceptive https://brand.com@attacker.example userinfo credential traps locally with PhishLens before clicking spoofed links.",
    eyebrow: "PhishLens · URL Authority Traps",
    h1: "Catching Deceptive Userinfo (`@`) Authority Traps with PhishLens",
    lead: "Reveal when text before an `@` sign masquerades as a trusted domain while the real browser destination sits after `@`.",
    updated: "2026-11-29",
    overview: {
      heading: "An Old RFC 3986 Trick Still Effective in Chat and Email",
      summary:
        "Under URL syntax rules, anything between `https://` and `@` in the authority section is treated as username/password info—not the target host. Attackers craft links like `https://microsoft.com@auth-verify.example` or pad them with spaces and `%20` so mobile screens hide the true domain.",
      context:
        "PhishLens parses RFC 3986 authority components explicitly, flagging any presence of `@` userinfo credentials and isolating the true target host in bold plain-language output before users trust deceptive link previews.",
    },
    keyChecks: [
      {
        title: "Authority Userinfo `@` Detection",
        detail:
          "Identifies username/password syntax in URL authorities, even when disguised with encoded dots or trailing brand strings.",
        signal: "Immediate high-signal warning isolating userinfo from real hostname",
      },
      {
        title: "Long Padding & Subdomain Spoof Checks",
        detail:
          "Detects long filler subdomains or encoded spaces designed to push the true domain off narrow mobile screens.",
        signal: "Excessive label count or padded authority length alerts",
      },
      {
        title: "CLI & Browser Parity",
        detail:
          "Identical userinfo detection operates in both the browser interface and `phishlens_community inspect-url`.",
        signal: "Consistent JSON verdict across local browser and offline CLI",
      },
    ],
    workflowSteps: [
      {
        title: "Paste Suspicious Authority-Heavy Link",
        detail:
          "Drop the link from Slack, Teams, SMS, or email into PhishLens.",
      },
      {
        title: "Compare Authority vs. True Host",
        detail:
          "See the disguised `username` portion separated from the actual destination domain.",
      },
      {
        title: "Alert Team & Block Destination Host",
        detail:
          "Export the redacted triage evidence for SOC or helpdesk action.",
      },
    ],
    remediationAndLimits: {
      heading: "Closing Simple Visual Tricks",
      remediation:
        "Never trust the beginning of a long URL; always inspect the true registrable domain or run links through PhishLens.",
      scopeLimit:
        "Modern browsers often warn on `@` userinfo links, though in-app webviews and messaging previews still inconsistently render them.",
    },
    faqs: [
      {
        question: "Do legitimate web login links ever put a domain name before `@`?",
        answer:
          "Virtually never. Legitimate HTTPS web links almost never embed `username@host` in user-facing links.",
      },
      {
        question: "Can PhishLens CLI detect `hxxps://paypa1[.]com@evil.example/login`?",
        answer:
          "Yes, that exact pattern is handled locally—both refanging the IOC and flagging both the lookalike prefix and userinfo trap.",
      },
      {
        question: "Does PhishLens work for links copied from Slack or WhatsApp?",
        answer:
          "Yes. Paste any copied URL string from chat apps directly into `/phishing-detector`.",
      },
    ],
    relatedSlugs: ["nested-redirect-phishlens", "hr-recruiting-phishing-phishlens", "byod-mobile-phishlens"],
  },
  {
    slug: "qr-quishing-links-phishlens",
    productId: "phishlens",
    category: "Workflows & Threats",
    breadcrumbLabel: "QR & Quishing Links",
    title: "QR Code Phishing Link Triage via PhishLens",
    description:
      "Check decoded QR code URLs locally in PhishLens before signing in on mobile. Spot redirects, shorteners, and lookalike auth pages.",
    eyebrow: "PhishLens · Quishing Defense",
    h1: "Inspecting Decoded QR Code (Quishing) Links Safely with PhishLens",
    lead: "Paste decoded QR destinations into PhishLens before completing mobile MFA or SSO prompts triggered by PDF or poster QR codes.",
    updated: "2026-11-28",
    overview: {
      heading: "Why Attackers Move Phishing Into QR Images",
      summary:
        "Email gateways struggle to parse URLs embedded inside QR code images, and mobile cameras often jump straight to a full-screen browser where the address bar hides after scroll—making MFA-fatigue and Microsoft 365 quishing traps effective.",
      context:
        "Once a mobile preview or QR reader displays the decoded link string, pasting it into PhishLens reveals open redirects, opaque shorteners, Punycode labels, and lookalike brand domains locally before you submit corporate credentials.",
    },
    keyChecks: [
      {
        title: "Decoded QR Redirect Unwrapping",
        detail:
          "Unpacks tracking wrappers and nested redirect links frequently packed into QR payloads to evade email scanners.",
        signal: "Hidden destination host surfaced cleanly before login",
      },
      {
        title: "Shortener & Opaque Target Warning",
        detail:
          "Warns clearly when a QR code encodes a generic URL shortener rather than your organization's official SSO domain.",
        signal: "Opaque shortener flag advising out-of-band verification",
      },
      {
        title: "Lookalike SSO Domain Detection",
        detail:
          "Flags homoglyphs or deceptive subdomains mimicking enterprise identity portals.",
        signal: "Hostname mismatch alerts in mobile-friendly layout",
      },
    ],
    workflowSteps: [
      {
        title: "Copy Decoded QR URL Without Opening Browser",
        detail:
          "Use your phone preview or offline QR decoder to copy the URL string without tapping Open.",
      },
      {
        title: "Inspect in PhishLens Mobile or Desktop",
        detail:
          "Paste the link into `/phishing-detector` to inspect redirects and true hostnames.",
      },
      {
        title: "Batch-Triage Phishing PDF QR Extracts",
        detail:
          "For SOC teams extracting URLs from reported PDF attachments, triage batches in PhishLens Team Pro.",
      },
    ],
    remediationAndLimits: {
      heading: "Defending Against Mobile Credential Harvesting",
      remediation:
        "Treat unexpected QR codes asking for corporate SSO or MFA resets as high risk and enroll users in phishing-resistant FIDO2 passkeys.",
      scopeLimit:
        "PhishLens inspects decoded URL text rather than scanning raw QR image files directly.",
    },
    faqs: [
      {
        question: "Can I upload a QR image directly to PhishLens?",
        answer:
          "PhishLens inspects pasted URL text and `.eml` headers (in the Community CLI); copy the decoded URL from your QR preview into PhishLens.",
      },
      {
        question: "Why do quishing emails bypass standard link filters?",
        answer:
          "Embedding a link inside an image forces users onto unmanaged mobile browsers outside corporate desktop proxies.",
      },
      {
        question: "Does PhishLens work well on mobile browsers?",
        answer:
          "Yes, `/phishing-detector` runs locally in mobile browsers without installing an app.",
      },
    ],
    relatedSlugs: ["byod-mobile-phishlens", "nested-redirect-phishlens", "security-awareness-phishlens"],
  },
  {
    slug: "lookalike-saas-domain-phishlens",
    productId: "phishlens",
    category: "Workflows & Threats",
    breadcrumbLabel: "Lookalike SaaS Domains",
    title: "Lookalike SaaS Login Domain Check: PhishLens",
    description:
      "Detect typosquatted and lookalike Microsoft, Google, Okta, and SaaS login domains locally using PhishLens lexical analysis.",
    eyebrow: "PhishLens · Credential Defense",
    h1: "Catching Lookalike SaaS Login Domains Before Entering Passwords",
    lead: "Identify deceptive subdomains, typosquats, and brand-keyword padding imitating cloud SSO and developer portals.",
    updated: "2026-11-30",
    overview: {
      heading: "Spot Spoofed Cloud Portals Hidden in Long Subdomains",
      summary:
        "Phishing kits commonly prepend legitimate SaaS names (`login.microsoftonline.com.verify-auth.example`) or register single-character typos (`githuh.com`, `0kta-sso.example`) to harvest workspace credentials, OAuth grants, and active session cookies.",
      context:
        "PhishLens isolates the true registrable domain from misleading subdomains and runs brand-lookalike similarity and character-substitution checks locally inside your browser before staff sign in. Even subtle OAuth consent lures or fake Okta/Microsoft workspace prompts on hyphenated or lookalike domains stand out clearly.",
    },
    keyChecks: [
      {
        title: "Registrable Domain vs. Subdomain Split",
        detail:
          "Separates leading brand-stuffed subdomains from the actual domain controlling DNS and TLS certificates so fake cloud login URLs stand out instantly.",
        signal: "Brand keywords appearing only in subdomains of an unrelated root domain",
      },
      {
        title: "Edit-Distance & Character Swap Scoring",
        detail:
          "Detects `rn`/`m`, `vv`/`w`, `1`/`l`, and missing-letter typosquats targeting common cloud platforms.",
        signal: "Lookalike domain warning identifying the probable imitated brand",
      },
      {
        title: "Suspicious TLD & Keyword Stacking",
        detail:
          "Flags combinations of login/verify/billing terms paired with non-standard or newly observed domain patterns.",
        signal: "Multi-signal lexical risk summary",
      },
    ],
    workflowSteps: [
      {
        title: "Paste Login Link From Email or Chat",
        detail:
          "Copy any unexpected password-reset or OAuth prompt link into PhishLens.",
      },
      {
        title: "Check Highlighted Registrable Host",
        detail:
          "Verify whether the root domain truly belongs to your identity provider.",
      },
      {
        title: "Compare Against Official Bookmarks",
        detail:
          "Always navigate to sensitive SaaS dashboards via saved bookmarks rather than email buttons.",
      },
    ],
    remediationAndLimits: {
      heading: "Layered Anti-Phishing Beyond Link Checks",
      remediation:
        "Pair PhishLens user link triage with phishing-resistant FIDO2 passkeys, which cryptographically bind authentication to the true origin domain even when lookalike portals look visually convincing.",
      scopeLimit:
        "Newly registered brand-unrelated phishing domains without obvious typosquat keywords may appear lexically clean; pair browser triage with optional DoH lookups and offline `.eml` header checks.",
    },
    faqs: [
      {
        question: "How does PhishLens catch `okta.com.session-check.example`?",
        answer:
          "It inspects the full host hierarchy and flags legitimate brand names embedded inside subdomains of an unrelated root domain.",
      },
      {
        question: "Can PhishLens detect reverse-proxy AitM phishing pages?",
        answer:
          "AitM kits still require hosting on a non-official domain or lookalike host, which PhishLens highlights by isolating the true registrable domain.",
      },
      {
        question: "Is there a benchmark showing how PhishLens performs on offline test URLs?",
        answer:
          "Yes, see our Phishing Link Checker Benchmark page for transparent verdict counts and methods.",
      },
    ],
    relatedSlugs: ["punycode-homoglyph-phishlens", "legal-ma-phishing-phishlens", "soc-tier1-triage-phishlens"],
  },
  {
    slug: "invoice-payment-phish-phishlens",
    productId: "phishlens",
    category: "Workflows & Threats",
    breadcrumbLabel: "Invoice & Payment Lures",
    title: "Invoice & Payment Phishing Triage: PhishLens",
    description:
      "Check suspicious billing, tax, and wire-transfer URLs and .eml headers locally with PhishLens before opening attachments or portals.",
    eyebrow: "PhishLens · BEC & Billing Defense",
    h1: "Triaging Invoice and Payment-Change Phishing Links with PhishLens",
    lead: "Combine browser URL inspection and offline `.eml` authentication checks to flag spoofed billing and payment-update messages.",
    updated: "2026-11-27",
    overview: {
      heading: "Defending Against Billing Fraud and BEC Links",
      summary:
        "Billing and payment-update lures rarely rely on malware—they use urgent domain lookalikes, cloud-form links, fake PDF receipt portals, or forged `Reply-To` headers to redirect legitimate invoices to attacker-controlled bank accounts.",
      context:
        "PhishLens unpacks URL indicators in your browser while the PhishLens Community CLI checks `.eml` `From`, `Reply-To`, `Return-Path`, and `Authentication-Results` offline without leaking confidential invoice details. Combining local URL dissection with raw email header alignment exposes invoice-hijacking campaigns quickly.",
    },
    keyChecks: [
      {
        title: "Billing Portal Spoof Signals",
        detail:
          "Checks URLs mimicking payment gateways, accounting SaaS apps, e-invoicing portals, and tax portals for typosquats or deceptive paths.",
        signal: "Lexical lookalike or redirect warnings on billing URLs",
      },
      {
        title: "From vs. Reply-To Header Mismatches",
        detail:
          "Community CLI inspects saved `.eml` files to catch executive or supplier display names paired with external `Reply-To` addresses.",
        signal: "Mismatched sender domains inside email headers",
      },
      {
        title: "SPF, DKIM & DMARC Alignment Review",
        detail:
          "Parses `Authentication-Results` and `Received-SPF` headers offline so analysts verify mail authentication cleanly.",
        signal: "Failed or missing SPF/DKIM/DMARC alignment indicators",
      },
    ],
    workflowSteps: [
      {
        title: "Save Suspicious Billing Email as `.eml`",
        detail:
          "Export the raw message so headers remain intact without triggering external tracking pixels.",
      },
      {
        title: "Inspect Links & Headers Locally",
        detail:
          "Check embedded links in PhishLens and run `phishlens_community` on the `.eml` file offline.",
      },
      {
        title: "Escalate Confirmed Spoofing",
        detail:
          "Export redacted evidence for accounting leadership and IT mail administrators.",
      },
    ],
    remediationAndLimits: {
      heading: "Process Controls Beat Technical Checks Alone",
      remediation:
        "Enforce strict dual-approval out-of-band phone callbacks for all vendor banking and remittance updates alongside offline `.eml` header checks and PhishLens URL verification.",
      scopeLimit:
        "Compromised legitimate vendor mailboxes pass SPF, DKIM, and DMARC checks cleanly; always confirm high-value bank-account changes via previously verified contact channels.",
    },
    faqs: [
      {
        question: "Can PhishLens read `.eml` files in the browser?",
        answer:
          "The browser tool inspects URLs and batches; the Apache-2.0 PhishLens Community Python CLI (`open-source/community-tools/phishlens-cli`) handles offline `.eml` header analysis.",
      },
      {
        question: "Why check `Reply-To` separately from `From`?",
        answer:
          "Attackers often spoof a familiar display name or pass weak domain checks while setting `Reply-To` to an attacker-controlled mailbox.",
      },
      {
        question: "Does PhishLens guarantee catching all BEC fraud?",
        answer:
          "No automated tool catches compromised legitimate vendor accounts on its own; always pair technical triage with out-of-band financial controls.",
      },
    ],
    relatedSlugs: ["finance-ap-phishing-phishlens", "spf-dkim-dmarc-phishlens", "offline-eml-cli-phishlens"],
  },
  {
    slug: "ioc-refanging-phishlens",
    productId: "phishlens",
    category: "Workflows & Threats",
    breadcrumbLabel: "IOC Refanging & Parsing",
    title: "Defanged IOC Refanging & Triage in PhishLens",
    description:
      "Refang hxxp, [.], and (.) phishing IOCs locally in PhishLens browser or Python CLI without accidentally making outbound connections.",
    eyebrow: "PhishLens · Threat Intel Normalization",
    h1: "Safely Refanging and Inspecting Defanged Phishing IOCs",
    lead: "Convert `hxxps://` and `[.]` threat indicators into structured lexical breakdowns locally—with zero risk of accidental clicks.",
    updated: "2026-11-29",
    overview: {
      heading: "Handling Defanged Threat Feeds Without Manual Regex Cleanup",
      summary:
        "Security advisories, Slack incident channels, and SIEM alerts routinely share malicious links in defanged form (`hxxps://login[.]example[.]com/auth` or `(.)`) to prevent accidental clicks. Analysts often waste time stripping brackets manually.",
      context:
        "Both the PhishLens web app and PhishLens Community CLI normalize defanged IOC notation automatically in memory—allowing instant structural parsing, hostname extraction, and redirect checks without ever fetching the remote URL.",
    },
    keyChecks: [
      {
        title: "Automatic `hxxp` / `[.]` / `(.)` Normalization",
        detail:
          "Safely reverses common IOC defanging conventions in memory before running RFC 3986 and Punycode inspection.",
        signal: "Normalized hostname and path rendered passively as non-clickable text",
      },
      {
        title: "Batch Normalization for Threat Feeds",
        detail:
          "Accepts mixed raw and defanged URL lists in batch triage mode without breaking parser execution.",
        signal: "Clean per-URL lexical verdicts across heterogeneous feeds",
      },
      {
        title: "Redacted Output Serialization",
        detail:
          "Exports structured JSON or CSV records while keeping links safely defanged/redacted when needed for sharing.",
        signal: "Safe hand-off artifacts for incident channels",
      },
    ],
    workflowSteps: [
      {
        title: "Copy Defanged Links Directly From Threat Alerts",
        detail:
          "Paste `hxxp` or bracketed IOCs straight from tickets or threat feeds without pre-editing.",
      },
      {
        title: "Review Local Structural Signals",
        detail:
          "Inspect true domains, Punycode flags, and nested redirects immediately.",
      },
      {
        title: "Pipe Through CLI in Offline Scripts",
        detail:
          "Use `phishlens_community inspect-url ... --format json` for reproducible local IOC normalization.",
      },
    ],
    remediationAndLimits: {
      heading: "Safe Handling of Active Threat Indicators",
      remediation:
        "Keep suspicious IOCs defanged inside shared Slack channels, incident wikis, and tickets, and rely on PhishLens local parsing whenever analysts need to inspect URL structure safely.",
      scopeLimit:
        "Refanging extracts URL syntax safely in browser or CLI memory; avoid enabling optional DoH lookups if organizational policy prohibits even DNS resolution of sensitive internal IOCs.",
    },
    faqs: [
      {
        question: "Does PhishLens turn a defanged link into a clickable anchor that could be misclicked?",
        answer:
          "No. PhishLens treats analyzed URLs strictly as inspectable data rather than live clickable hyperlinks.",
      },
      {
        question: "Which defanging patterns does PhishLens Community CLI support?",
        answer:
          "It handles `hxxp`/`hxxps` schemes as well as `[.]` and `(.)` dot notations offline.",
      },
      {
        question: "Can we pass 100 defanged IOCs into PhishLens Team?",
        answer:
          "Yes, PhishLens Team Pro supports batch inspection of up to 100 URLs at a time.",
      },
    ],
    relatedSlugs: ["batch-soc-triage-phishlens", "offline-eml-cli-phishlens", "soc-tier1-triage-phishlens"],
  },
  {
    slug: "batch-soc-triage-phishlens",
    productId: "phishlens",
    category: "Workflows & Threats",
    breadcrumbLabel: "Batch 100-URL Triage",
    title: "Batch 100-URL Phishing Triage via PhishLens",
    description:
      "Triage up to 100 reported URLs in one batch with PhishLens Team Pro. Review lexical verdicts, optional DoH signals, and export redacted CSVs.",
    eyebrow: "PhishLens · Team Batch Workspace",
    h1: "Batch Phishing URL Triage for High-Volume Alert Queues",
    lead: "Process up to 100 reported links in a single workspace pass, filter high-signal hits, and export redacted evidence for SOC tickets.",
    updated: "2026-12-01",
    overview: {
      heading: "Clearing Phishing Abuse Queues Without Opening Individual Tabs",
      summary:
        "When an organization receives a burst of user-reported emails, reviewing URLs one by one slows response and leaves real credential-harvesting campaigns active longer.",
      context:
        "PhishLens Team Pro (`/phishing-detector/team`) accepts batches of up to 100 URLs, scores every entry across local lexical heuristics and optional DoH checks, and exports redacted CSV/JSON summaries for fast incident closure.",
    },
    keyChecks: [
      {
        title: "100-URL Parallel Lexical Scoring",
        detail:
          "Parses Punycode, `@` userinfo traps, nested redirects, brand lookalikes, and shorteners across entire queues in seconds.",
        signal: "Sorted triage table surfacing highest-signal URLs first",
      },
      {
        title: "Optional Bulk Hostname DoH Context",
        detail:
          "Optionally checks hostname DNS resolution via Cloudflare DoH to verify whether suspicious domains resolve.",
        signal: "DNS resolution status paired with explicit Cloudflare privacy note",
      },
      {
        title: "Redacted CSV & JSON Ticket Exports",
        detail:
          "Exports clean evidence tables with sensitive query tokens redacted for safe ticket attachment.",
        signal: "Audit-ready export files for SIEM or helpdesk closure",
      },
    ],
    workflowSteps: [
      {
        title: "Extract URLs From Abuse Mailbox Queue",
        detail:
          "Paste up to 100 raw or defanged URLs into the PhishLens Team triage queue.",
      },
      {
        title: "Filter & Review High-Risk Signals",
        detail:
          "Focus analyst attention on Punycode, credential traps, and lookalike hosts first.",
      },
      {
        title: "Export Redacted CSV & Update Blocklists",
        detail:
          "Download redacted summaries to document closure or escalate confirmed phishing domains.",
      },
    ],
    remediationAndLimits: {
      heading: "Practical SOC Queue Throughput",
      remediation:
        "Deduplicate identical marketing trackers before batching so your 100-URL queue concentrates on unique suspicious hosts, and export redacted CSV/JSON logs straight into ticket closures.",
      scopeLimit:
        "PhishLens Team Pro supports 100 URLs per batch in the browser workspace and does not replace automated enterprise mail-gateway sandboxing or mailbox quarantine policies.",
    },
    faqs: [
      {
        question: "How much does PhishLens Team Pro cost after the 7-day free trial?",
        answer:
          "PhishLens Team Pro is ₹399/month (or US$0.99/month), and is also included in the discounted All-Tools Bundle.",
      },
      {
        question: "Is single-link browser inspection still free without Team Pro?",
        answer:
          "Yes. Individual link checks in `/phishing-detector` and the Community CLI remain free.",
      },
      {
        question: "Why does PhishLens redact query parameters in CSV exports?",
        answer:
          "Email links often carry user-specific unsubscribe tokens, session identifiers, or recipient emails in query strings that shouldn't leak into shared logs.",
      },
    ],
    relatedSlugs: ["soc-tier1-triage-phishlens", "high-volume-queues-phishlens", "redacted-exports-phishlens"],
  },
  {
    slug: "shared-team-inbox-phishlens",
    productId: "phishlens",
    category: "Tech Stacks",
    breadcrumbLabel: "Shared Team Workspace",
    title: "Shared Phishing Triage Workspace: PhishLens",
    description:
      "Coordinate phishing link triage across SOC and IT helpdesk teams with PhishLens Team Pro, batch queues, and redacted evidence exports.",
    eyebrow: "PhishLens · Team Triage",
    h1: "Coordinating Phishing Triage Across Helpdesk and SOC Teams",
    lead: "Standardize how analysts inspect reported links, document plain-language signals, and hand off escalated incidents cleanly.",
    updated: "2026-11-28",
    overview: {
      heading: "Eliminating Ad-Hoc Browser Checks Across Shift Handoffs",
      summary:
        "Without a shared triage workflow, one helpdesk analyst uses an online screenshotter, another clicks links inside a local browser, and escalation tickets arrive with no explanation of why a URL looked suspicious or deceptive.",
      context:
        "PhishLens Team Pro (`/phishing-detector/team`) gives teams a single repeatable triage workflow with deterministic lexical verdicts, 100-URL batch support, plain-language warning summaries, and redacted CSV/JSON exports so IT helpdesk agents and SOC analysts collaborate around identical indicator notes across shift handoffs.",
    },
    keyChecks: [
      {
        title: "Consistent Signal Vocabulary",
        detail:
          "Outputs identical signal labels across all analysts so Tier-1 and Tier-2 teams read the same evidence.",
        signal: "Standardized signal tags and plain-language summaries",
      },
      {
        title: "Batch & Single-URL Support",
        detail:
          "Handles quick ad-hoc lookups alongside 100-URL shift queues inside one workspace.",
        signal: "Unified triage workflow across urgent and routine tickets",
      },
      {
        title: "Redacted Handoff Artifacts",
        detail:
          "Exports redacted CSV/JSON files containing verdicts without leaking recipient query parameters.",
        signal: "Clean escalation package between helpdesk and SOC",
      },
    ],
    workflowSteps: [
      {
        title: "Start a 7-Day PhishLens Team Pro Trial",
        detail:
          "Preview the team workflow locally or activate Team Pro alongside MyPentest, EndpointRadar, and MyRecon in the All-Tools Bundle.",
      },
      {
        title: "Route User-Reported Links Through One Check",
        detail:
          "Inspect links locally before deciding whether to dismiss, reset credentials, or escalate.",
      },
      {
        title: "Attach Redacted Exports to Tickets",
        detail:
          "Document exact URL signals on every closed or escalated phishing ticket.",
      },
    ],
    remediationAndLimits: {
      heading: "Clear Team Responsibilities",
      remediation:
        "Pair PhishLens team link triage with documented post-click incident playbooks, session-revocation steps, and mail-rule audits whenever a user confirms they entered credentials.",
      scopeLimit:
        "PhishLens Team Pro focuses on local link triage, 100-URL batching, and redacted evidence export rather than full SOAR ticketing or automated mailbox purge workflows.",
    },
    faqs: [
      {
        question: "What is the difference between free PhishLens and Team Pro?",
        answer:
          "Free local browser checks handle single URLs immediately; Team Pro adds 100-URL batch triage, shared workflows, and redacted CSV/JSON exports.",
      },
      {
        question: "Can we bundle PhishLens Team Pro with EndpointRadar EDR and MyPentest?",
        answer:
          "Yes, the All-Tools Bundle includes all four pro tools in one monthly plan with a 7-day free trial.",
      },
      {
        question: "Does PhishLens Team Pro store submitted URLs publicly?",
        answer:
          "No. PhishLens does not publish submitted URLs to public threat-feed directories.",
      },
    ],
    relatedSlugs: ["batch-soc-triage-phishlens", "helpdesk-escalation-phishlens", "it-helpdesk-triage-phishlens"],
  },
  {
    slug: "offline-eml-cli-phishlens",
    productId: "phishlens",
    category: "Tech Stacks",
    breadcrumbLabel: "Offline Python CLI",
    title: "Offline .eml & URL Inspection CLI: PhishLens",
    description:
      "Run PhishLens Community Python CLI 100% offline using stdlib only. Decode Punycode, refang IOCs, and audit RFC 5322 .eml email headers.",
    eyebrow: "PhishLens · Community Open-Source CLI",
    h1: "Offline Phishing URL and `.eml` Header Analysis with PhishLens CLI",
    lead: "Audit defanged URLs, homoglyphs, and RFC 5322 SPF/DKIM/DMARC alignment locally with zero network calls or external dependencies.",
    updated: "2026-12-01",
    overview: {
      heading: "Zero-Dependency Python Triage for Air-Gapped and SOC Environments",
      summary:
        "When corporate security policy prohibits pasting sensitive internal email URLs into any browser or triggering even optional DNS lookups, analysts need an offline command-line tool that runs purely on local `.eml` and indicator files.",
      context:
        "`open-source/community-tools/phishlens-cli` is an Apache-2.0 Python 3.9+ standard-library package implementing PhishLens URL lexical heuristics, Punycode decoding, and IOC refanging alongside offline RFC 5322 `.eml` email header inspection. Security responders run repeatable JSON pipelines on restricted jump boxes without installing third-party dependencies or opening outbound sockets.",
    },
    keyChecks: [
      {
        title: "Offline URL Heuristics (`inspect-url`)",
        detail:
          "Refangs `hxxp` and `[.]` IOCs, decodes RFC 3492 Punycode, detects homoglyph brand lookalikes, and extracts nested redirects.",
        signal: "Deterministic JSON output with zero network sockets opened",
      },
      {
        title: "RFC 5322 `.eml` Header Alignment",
        detail:
          "Parses `Authentication-Results`, `From`, `Reply-To`, and `Return-Path` headers to spot spoofing and alignment gaps.",
        signal: "Structured mismatch report across sender and auth headers",
      },
      {
        title: "Zero External Python Dependencies",
        detail:
          "Runs strictly on Python 3.9+ stdlib so restricted environments install and verify tests without PyPI access.",
        signal: "Clean `unittest` verification locally",
      },
    ],
    workflowSteps: [
      {
        title: "Run Built-In Unit Tests Locally",
        detail:
          "Execute `python -m unittest discover -s open-source/community-tools/phishlens-cli/tests -v` to verify behavior.",
      },
      {
        title: "Inspect Defanged IOCs via CLI",
        detail:
          "Pass suspicious strings to `phishlens_community inspect-url ... --format json` for scripted triage.",
      },
      {
        title: "Audit Saved `.eml` Exhibits Offline",
        detail:
          "Check email authentication and `Reply-To` mismatches before forwarding reports.",
      },
    ],
    remediationAndLimits: {
      heading: "Transparent Offline Boundaries",
      remediation:
        "Use the Community CLI inside secure triage jump boxes, automate offline `.eml` header screening in response scripts, and commit fixture tests whenever your SOC adds custom brand-lookalike rules.",
      scopeLimit:
        "Offline lexical URL and header parsing never fetches remote pages, resolves live DNS, or scans binary email attachments; transition to EndpointRadar (EDR) if a user executed an attachment.",
    },
    faqs: [
      {
        question: "Does PhishLens Community CLI require third-party pip packages?",
        answer:
          "No. It uses Python 3.9+ standard library exclusively under an Apache-2.0 license.",
      },
      {
        question: "Where does the PhishLens Community CLI live in this repository?",
        answer:
          "Under `open-source/community-tools/phishlens-cli`, documented on `/community`.",
      },
      {
        question: "Can the CLI decode raw `.eml` attachments?",
        answer:
          "It parses RFC 5322 email headers (`From`, `Reply-To`, `Return-Path`, `Authentication-Results`) cleanly offline.",
      },
    ],
    relatedSlugs: ["spf-dkim-dmarc-phishlens", "punycode-homoglyph-phishlens", "ioc-refanging-phishlens"],
  },
  {
    slug: "spf-dkim-dmarc-phishlens",
    productId: "phishlens",
    category: "Tech Stacks",
    breadcrumbLabel: "SPF, DKIM & DMARC Headers",
    title: "SPF, DKIM & DMARC Email Header Triage: PhishLens",
    description:
      "Inspect Authentication-Results, From, Reply-To, and Return-Path headers offline with PhishLens Community CLI to catch spoofed mail.",
    eyebrow: "PhishLens · Mail Authentication Review",
    h1: "Checking SPF, DKIM, DMARC, and Reply-To Alignment in PhishLens CLI",
    lead: "Spot forged sender domains and deceptive `Reply-To` overrides inside saved `.eml` messages without touching external APIs.",
    updated: "2026-11-29",
    overview: {
      heading: "Why Header Alignment Completes URL Phishing Triage",
      summary:
        "Even a benign-looking URL becomes high risk when delivered in an email that fails DMARC alignment, spoofs a vendor display name, or routes victim replies to a consumer webmail address via `Reply-To`.",
      context:
        "PhishLens Community CLI parses RFC 5322 `.eml` headers offline in Python stdlib, highlighting SPF/DKIM/DMARC statuses alongside `From`, `Reply-To`, and `Return-Path` domain alignment comparisons. Responders detect lookalike sending infrastructure and hijacked reply routing without touching external mail APIs.",
    },
    keyChecks: [
      {
        title: "Authentication-Results Parsing",
        detail:
          "Extracts reported `spf=`, `dkim=`, and `dmarc=` results from mail gateway headers cleanly.",
        signal: "Clear pass/fail/softfail summary per authentication mechanism",
      },
      {
        title: "From vs. Return-Path Alignment",
        detail:
          "Compares visible header `From` domain against envelope `Return-Path` to catch unauthorized third-party senders.",
        signal: "Domain alignment mismatch warnings",
      },
      {
        title: "Reply-To Redirection Check",
        detail:
          "Flags cases where `Reply-To` points to a different domain or consumer webmail service than the `From` sender.",
        signal: "Deceptive reply-routing indicator common in BEC lures",
      },
    ],
    workflowSteps: [
      {
        title: "Export Suspicious Email as `.eml`",
        detail:
          "Download the original `.eml` message from Gmail, Outlook, or your mail gateway.",
      },
      {
        title: "Run Offline Header Check",
        detail:
          "Analyze headers locally via `open-source/community-tools/phishlens-cli`.",
      },
      {
        title: "Pair With PhishLens URL Review",
        detail:
          "Inspect links inside the message in PhishLens browser or CLI before escalating.",
      },
    ],
    remediationAndLimits: {
      heading: "Understanding Header Trust Boundaries",
      remediation:
        "Enforce `DMARC p=reject` on your own corporate and parked domains (verified via MyRecon DNS checks) and verify `Reply-To` mismatches carefully before replying to urgent financial requests.",
      scopeLimit:
        "Offline `.eml` header checks rely on gateway `Authentication-Results` records embedded inside the saved message and do not re-verify DKIM cryptographic signatures over live DNS.",
    },
    faqs: [
      {
        question: "Can an email pass SPF and still be a phishing attack?",
        answer:
          "Yes. Attackers register lookalike domains with valid SPF/DKIM records, or send from compromised legitimate accounts—so check both headers and URLs.",
      },
      {
        question: "Why does `Reply-To` differ from `From` in phishing emails?",
        answer:
          "Attackers spoof a trusted `From` address or use a relay, then set `Reply-To` to their own inbox so victim replies route to them.",
      },
      {
        question: "Where can users learn how to save `.eml` evidence from Gmail or Outlook?",
        answer:
          "See BugSnaps' defensive guide on reporting phishing emails and preserving email evidence.",
      },
    ],
    relatedSlugs: ["offline-eml-cli-phishlens", "invoice-payment-phish-phishlens", "helpdesk-escalation-phishlens"],
    guideLinks: [
      { label: "Phishing email evidence preservation", href: "/guides/phishing-email-evidence-preservation" },
    ],
  },
  {
    slug: "cloudflare-doh-context-phishlens",
    productId: "phishlens",
    category: "Tech Stacks",
    breadcrumbLabel: "Optional DoH DNS Context",
    title: "Optional Cloudflare DoH Link Checks: PhishLens",
    description:
      "Learn how PhishLens pairs default local URL parsing with optional Cloudflare DNS-over-HTTPS checks and transparent hostname privacy notes.",
    eyebrow: "PhishLens · Privacy & DNS Context",
    h1: "Local URL Parsing vs. Optional Cloudflare DoH Checks in PhishLens",
    lead: "Keep full URLs, paths, and query parameters strictly in your browser while opting into hostname-only DNS checks when needed.",
    updated: "2026-11-27",
    overview: {
      heading: "Giving Analysts Control Over What Leaves the Browser",
      summary:
        "Many free link checkers silently send every pasted URL—including secret reset tokens or internal paths—to third-party telemetry APIs. Security-conscious users need to know exactly what data stays local and what crosses the wire.",
      context:
        "PhishLens performs all lexical checks locally with zero outbound traffic by default. When you optionally enable DNS context, only the domain hostname (never paths or query parameters) is queried via Cloudflare DNS-over-HTTPS.",
    },
    keyChecks: [
      {
        title: "Zero-Outbound Default Mode",
        detail:
          "Parses schemes, subdomains, Punycode, `@` traps, and nested redirects inside client JavaScript with no network requests.",
        signal: "Full privacy for sensitive internal or token-bearing URLs",
      },
      {
        title: "Hostname-Only Optional DoH",
        detail:
          "Queries A/AAAA/MX/TXT records via Cloudflare DoH strictly for the extracted hostname when the user opts in.",
        signal: "Clear disclosure of third-party Cloudflare DNS lookup",
      },
      {
        title: "Combined Verdict Explanation",
        detail:
          "Shows separate local lexical signals and DNS context so unavailable lookups never masquerade as safe verdicts.",
        signal: "Explicit distinction between lexical checks and DNS responses",
      },
    ],
    workflowSteps: [
      {
        title: "Run Default Local Lexical Inspection First",
        detail:
          "Paste the link into `/phishing-detector` and inspect local structural signals with zero network calls.",
      },
      {
        title: "Enable DoH Only for Public External Domains",
        detail:
          "Opt into Cloudflare DoH when verifying whether a suspicious external domain resolves or holds mail records.",
      },
      {
        title: "Skip DoH for Confidential Internal Links",
        detail:
          "Keep internal corporate URLs strictly offline in local mode or the PhishLens Python CLI.",
      },
    ],
    remediationAndLimits: {
      heading: "Honest Privacy Disclosures",
      remediation:
        "Train analysts never to enable external DNS lookups on confidential internal hostnames or unreleased product domains.",
      scopeLimit:
        "DNS resolution confirms a domain exists in DNS, not whether the hosted webpage is safe or malicious.",
    },
    faqs: [
      {
        question: "Does PhishLens send query strings or passwords to Cloudflare during DoH checks?",
        answer:
          "No. Only the hostname is queried via Cloudflare DNS-over-HTTPS when the optional DNS check is enabled.",
      },
      {
        question: "What happens if Cloudflare DoH is unreachable or blocked by a proxy?",
        answer:
          "PhishLens reports the external DNS check as unavailable rather than silently assuming the link is safe.",
      },
      {
        question: "Where can I compare PhishLens privacy against other link checkers?",
        answer:
          "Read our Phishing Link Checker Comparison page for a detailed breakdown of local vs. remote inspection.",
      },
    ],
    relatedSlugs: ["legal-ma-phishing-phishlens", "offline-eml-cli-phishlens", "redacted-exports-phishlens"],
  },
  {
    slug: "redacted-exports-phishlens",
    productId: "phishlens",
    category: "Tech Stacks",
    breadcrumbLabel: "Redacted CSV & JSON",
    title: "Redacted Phishing Evidence Exports: PhishLens",
    description:
      "Export redacted CSV and JSON phishing triage evidence from PhishLens Team Pro so user emails and session tokens stay out of shared tickets.",
    eyebrow: "PhishLens · Evidence Hygiene",
    h1: "Exporting Redacted Phishing Evidence Safely with PhishLens",
    lead: "Share structured CSV and JSON phishing verdicts with IT, SOC, and audit teams without leaking recipient tracking tokens.",
    updated: "2026-11-26",
    overview: {
      heading: "Why Raw Phishing URLs Often Leak Sensitive User Data",
      summary:
        "Reported marketing and phishing URLs routinely pack victim email addresses, Base64 recipient IDs, tracking hashes, or password-reset tokens inside query strings. Exporting raw URLs straight into shared Jira or Slack tickets spreads PII unnecessarily.",
      context:
        "PhishLens Team Pro generates redacted CSV and JSON exports that preserve the suspicious domain, triggered risk signals, and verdict while masking sensitive path and query parameter values cleanly. Analysts attach structured, defanged artifacts to Jira, ServiceNow, or SIEM tickets without exposing user tokens or victim email addresses.",
    },
    keyChecks: [
      {
        title: "Query Token & PII Redaction",
        detail:
          "Masks query values and sensitive parameters during export while keeping structural signal tags intact.",
        signal: "Clean sanitized CSV/JSON rows safe for multi-team tickets",
      },
      {
        title: "Structured Signal Breakdown",
        detail:
          "Preserves every triggered lexical check (Punycode, `@` userinfo, nested redirect, lookalike) per exported record.",
        signal: "Machine-readable audit trail for metrics and escalation",
      },
      {
        title: "Defanged Export Option",
        detail:
          "Keeps exported hostnames non-clickable so opening a CSV in Excel cannot trigger accidental browser navigation.",
        signal: "Safe spreadsheet-ready indicator columns",
      },
    ],
    workflowSteps: [
      {
        title: "Triage Reported URLs in PhishLens Team",
        detail:
          "Review single or 100-URL batches inside `/phishing-detector/team`.",
      },
      {
        title: "Generate Redacted CSV or JSON",
        detail:
          "Click export to download sanitized triage records locally.",
      },
      {
        title: "Attach to Incident or Blocklist Tickets",
        detail:
          "Share clean evidence with network, identity, or compliance teams without spreading victim tokens.",
      },
    ],
    remediationAndLimits: {
      heading: "Balancing Evidence Completeness With Privacy",
      remediation:
        "Store raw `.eml` exhibits strictly in restricted SOC evidence vaults while attaching redacted PhishLens CSV and JSON exports to broader IT helpdesk or compliance tickets so session tokens never leak across tools.",
      scopeLimit:
        "Always review exported evidence before external sharing whenever confidential internal project names or private subdomains appear directly inside domain labels.",
    },
    faqs: [
      {
        question: "What formats does PhishLens export for team triage?",
        answer:
          "PhishLens Team Pro exports redacted CSV and JSON summaries for both single-link and batch queues.",
      },
      {
        question: "Why keep links defanged inside CSV exports?",
        answer:
          "Spreadsheet tools frequently auto-convert `https://` cells into clickable links; defanged indicators prevent accidental analyst clicks.",
      },
      {
        question: "Can we preview PhishLens Team Pro exports before subscribing?",
        answer:
          "Yes, use the 7-day free trial preview on `/pricing` or `/phishing-detector`.",
      },
    ],
    relatedSlugs: ["batch-soc-triage-phishlens", "helpdesk-escalation-phishlens", "soc-tier1-triage-phishlens"],
  },
  {
    slug: "helpdesk-escalation-phishlens",
    productId: "phishlens",
    category: "Team Roles",
    breadcrumbLabel: "Helpdesk Escalation",
    title: "Helpdesk Phishing Escalation Guide: PhishLens",
    description:
      "Equip IT helpdesks to verify reported links in PhishLens, capture redacted evidence, and escalate confirmed threats cleanly to SOC teams.",
    eyebrow: "PhishLens · IT Helpdesk Workflows",
    h1: "Streamlining Phishing Escalations From IT Helpdesk to SOC",
    lead: "Standardize Tier-1 link inspection, credential-exposure questions, and redacted evidence notes before escalating tickets.",
    updated: "2026-11-28",
    overview: {
      heading: "Ending Vague 'Is This Email Safe?' Escalations",
      summary:
        "IT helpdesks receive dozens of employee questions every week asking whether an unexpected link is legitimate. Without clear triage steps, helpdesks either rubber-stamp risky links or escalate every harmless marketing newsletter to busy SOC analysts.",
      context:
        "PhishLens gives helpdesk agents immediate plain-language URL checks plus clear post-click triage paths so escalations include concrete hostname, redirect, and header facts.",
    },
    keyChecks: [
      {
        title: "First-Pass Plain-Language URL Signals",
        detail:
          "Explains Punycode, brand lookalikes, and `@` authority traps in clear non-jargon text any helpdesk agent can verify.",
        signal: "Fast dismiss-or-escalate decision support",
      },
      {
        title: "Structured Escalation Summary",
        detail:
          "Pairs PhishLens URL verdicts with `.eml` header checks from the offline CLI when mail spoofing is suspected.",
        signal: "Complete factual ticket notes for Tier-2 SOC review",
      },
      {
        title: "Post-Click Triage Handoff",
        detail:
          "Links directly to step-by-step account-recovery actions when an employee already clicked or entered a password.",
        signal: "Immediate containment guidance alongside link verdicts",
      },
    ],
    workflowSteps: [
      {
        title: "Ask Reporter If They Clicked or Submitted Data",
        detail:
          "Prioritize immediate session revocation and password/MFA checks whenever credentials were entered.",
      },
      {
        title: "Inspect the Link Safely in PhishLens",
        detail:
          "Never open the reported link on a helpdesk workstation; check it locally in `/phishing-detector`.",
      },
      {
        title: "Escalate Confirmed Traps With Redacted CSV",
        detail:
          "Attach the redacted PhishLens verdict and `.eml` file when escalating to SOC.",
      },
    ],
    remediationAndLimits: {
      heading: "Empowering Frontline IT Safely",
      remediation:
        "Train helpdesk agents never to click user-reported URLs and give them a standard checklist covering URL check, click confirmation, and `.eml` capture.",
      scopeLimit:
        "If an employee downloaded an executable or ran a script from a phishing page, transition immediately to EndpointRadar (EDR) host inspection.",
    },
    faqs: [
      {
        question: "What should helpdesk do first if a user already typed their password into a phishing link?",
        answer:
          "Revoke active sessions, reset the password, review MFA devices and inbox forwarding rules, and escalate to security immediately.",
      },
      {
        question: "Where can employees find BugSnaps' post-click phishing guide?",
        answer:
          "Our Phishing Click Incident Triage guide walks step-by-step through Gmail and Outlook.com session and mail-rule checks.",
      },
      {
        question: "Can helpdesks use free PhishLens without paying per seat?",
        answer:
          "Yes, local single-link browser checks are completely free; Team Pro adds 100-URL batch triage and redacted CSV/JSON exports.",
      },
    ],
    relatedSlugs: ["it-helpdesk-triage-phishlens", "post-click-triage-phishlens", "soc-tier1-triage-phishlens"],
    guideLinks: [
      { label: "Phishing click incident triage", href: "/guides/phishing-click-incident-triage" },
    ],
  },
  {
    slug: "soc-tier1-triage-phishlens",
    productId: "phishlens",
    category: "Team Roles",
    breadcrumbLabel: "SOC Tier-1 Analysts",
    title: "SOC Tier-1 Phishing Queue Triage: PhishLens",
    description:
      "Accelerate SOC Tier-1 phishing triage with PhishLens batch 100-URL scoring, IOC refanging, and offline .eml header inspection.",
    eyebrow: "PhishLens · SOC Operations",
    h1: "SOC Tier-1 Phishing Alert Triage with PhishLens",
    lead: "Turn raw user-reported URLs and `.eml` exhibits into verified, redacted IOC verdicts in seconds without spinning up full sandboxes first.",
    updated: "2026-12-01",
    overview: {
      heading: "Fast First-Pass Enrichment for Tier-1 Analysts",
      summary:
        "SOC Tier-1 analysts spend a disproportionate share of shift hours inspecting user-reported phishing emails. Waiting on heavy remote URL detonation sandboxes for obvious lookalike domains or open redirects stalls queue SLAs.",
      context:
        "PhishLens handles instant local lexical classification, IOC refanging, and 100-URL batch triage in the browser, reserving remote detonation sandboxes only for ambiguous targets while pairing cleanly with offline `.eml` header checks.",
    },
    keyChecks: [
      {
        title: "Instant Lexical Pre-Filter",
        detail:
          "Flags Punycode, `@` traps, nested redirects, and brand lookalikes in milliseconds before touching external detonation tools.",
        signal: "Immediate high-confidence lexical indicators",
      },
      {
        title: "Optional DoH & Offline `.eml` Pair",
        detail:
          "Combines optional hostname DNS resolution with local `.eml` SPF/DKIM/DMARC/Reply-To header inspection.",
        signal: "Full URL + mail-header context per incident",
      },
      {
        title: "Redacted Evidence Exports",
        detail:
          "Exports redacted JSON/CSV payloads ready for SIEM attachment or Tier-2 escalation.",
        signal: "Structured SOC handoff without leaking victim tokens",
      },
    ],
    workflowSteps: [
      {
        title: "Batch-Load Queue URLs in PhishLens Team",
        detail:
          "Paste up to 100 reported raw or defanged URLs into `/phishing-detector/team`.",
      },
      {
        title: "Inspect `.eml` Headers Offline When Needed",
        detail:
          "Run `phishlens_community` against raw `.eml` exhibits for `Reply-To` and `Authentication-Results` anomalies.",
      },
      {
        title: "Pivot Host Events With EndpointRadar EDR",
        detail:
          "If telemetry shows a user executed downloaded payloads, inspect endpoints with EndpointRadar (EDR).",
      },
    ],
    remediationAndLimits: {
      heading: "Tier-1 Speed With Clear Analytical Guardrails",
      remediation:
        "Escalate compromised-account indicators promptly, reset active sessions immediately, and verify inbox forwarding rules whenever users clicked suspicious SSO or password-reset lures.",
      scopeLimit:
        "PhishLens does not detonate remote malware payloads or capture live webpage DOM screenshots; pair with sandbox detonation when deep page inspection is required.",
    },
    faqs: [
      {
        question: "How does PhishLens complement a SOC's email gateway or sandbox?",
        answer:
          "It gives Tier-1 analysts instant local URL parsing, refanging, batch triage, and `.eml` header checks for links that bypass gateways or arrive via chat/SMS.",
      },
      {
        question: "Can Tier-1 analysts script PhishLens checks locally?",
        answer:
          "Yes, use the Apache-2.0 Python Community CLI (`open-source/community-tools/phishlens-cli`) with `--format json`.",
      },
      {
        question: "Can PhishLens avoid false positives completely on bulk marketing links?",
        answer:
          "Automated URL heuristics cannot eliminate false positives completely; legitimate marketing trackers and URL shorteners are flagged transparently so analysts can verify surrounding context.",
      },
    ],
    relatedSlugs: ["batch-soc-triage-phishlens", "high-volume-queues-phishlens", "offline-eml-cli-phishlens"],
  },
  {
    slug: "it-helpdesk-triage-phishlens",
    productId: "phishlens",
    category: "Team Roles",
    breadcrumbLabel: "IT Support Link Checks",
    title: "IT Support Link Verification Using PhishLens",
    description:
      "Give frontline IT support a safe browser check for suspicious links reported by employees—no local setup or remote page loading required.",
    eyebrow: "PhishLens · Frontline IT",
    h1: "Safe First-Response Link Checks for IT Support Teams",
    lead: "Verify employee-reported URLs safely inside PhishLens without risking helpdesk workstations on unknown domains.",
    updated: "2026-11-26",
    overview: {
      heading: "Stopping the Habit of 'Let Me Click It in Incognito'",
      summary:
        "Well-meaning IT support staff sometimes open user-reported phishing links in an incognito tab to 'see what it is.' That still leaks corporate egress IP addresses, confirms mailbox activity, and exposes the browser to drive-by tricks.",
      context:
        "PhishLens lets IT support dissect any link's true hostname, hidden redirects, credential `@` traps, and cross-script homoglyphs safely in browser memory without ever making an HTTP request to the untrusted target. Frontline agents replace risky guesswork with deterministic visual breakdowns and share clear plain-English explanations back with staff.",
    },
    keyChecks: [
      {
        title: "Zero-Request URL Dissection",
        detail:
          "Breaks down protocol, userinfo, subdomain, root domain, path, and query strings locally.",
        signal: "Instant visibility without loading remote HTML or scripts",
      },
      {
        title: "Plain-English Employee Feedback",
        detail:
          "Provides clear explanations IT staff can quote back to employees to build lasting awareness.",
        signal: "Educational signals instead of cryptic hex scores",
      },
      {
        title: "7-Day Trial Team Upgrade Path",
        detail:
          "Upgrade to Team Pro when support queues grow to require 100-URL batching and redacted CSV exports.",
        signal: "Seamless growth from single checks to team triage",
      },
    ],
    workflowSteps: [
      {
        title: "Bookmark `/phishing-detector` for Support Staff",
        detail:
          "Make PhishLens the default first stop before anyone opens an unfamiliar link.",
      },
      {
        title: "Paste & Inspect Signals",
        detail:
          "Check for userinfo traps, lookalike brands, and nested redirects.",
      },
      {
        title: "Verify Post-Click Actions If Clicked",
        detail:
          "Walk users through password resets and EndpointRadar (EDR) checks if anything was downloaded.",
      },
    ],
    remediationAndLimits: {
      heading: "Safer Daily Helpdesk Habits",
      remediation:
        "Enforce a strict rule against opening unverified user-submitted URLs on corporate helpdesk laptops—even in private browser tabs—and paste every link into PhishLens first.",
      scopeLimit:
        "PhishLens checks URL syntax and optional DNS context rather than rendering remote page content; escalate ambiguous domains or `.eml` exhibits to security teams.",
    },
    faqs: [
      {
        question: "Why is opening a suspicious link in an incognito window still unsafe?",
        answer:
          "Incognito still sends a live HTTP request from your network, notifies tracking links that a target clicked, and renders untrusted client code.",
      },
      {
        question: "Does PhishLens require browser extensions or endpoint agents?",
        answer:
          "No. `/phishing-detector` runs directly in standard web browsers with zero extension permissions.",
      },
      {
        question: "Can support teams test PhishLens Team Pro before buying?",
        answer:
          "Yes, via the 7-day free trial preview on `/pricing` and `/phishing-detector`.",
      },
    ],
    relatedSlugs: ["helpdesk-escalation-phishlens", "hr-recruiting-phishing-phishlens", "security-awareness-phishlens"],
  },
  {
    slug: "executive-protection-phishlens",
    productId: "phishlens",
    category: "Team Roles",
    breadcrumbLabel: "Executive Protection",
    title: "Executive & VIP Phish Link Triage: PhishLens",
    description:
      "Inspect spear-phishing links targeting founders, board members, and EAs locally with PhishLens—no target telemetry leaks or risky clicks.",
    eyebrow: "PhishLens · Executive & EA Security",
    h1: "Private Phishing Link Triage for Executives and Assistants",
    lead: "Review board-portal, calendar, and travel-booking lures targeting executives privately in browser memory or offline CLI.",
    updated: "2026-11-27",
    overview: {
      heading: "Protecting High-Target Inboxes Without Leaking Spear-Phish URLs",
      summary:
        "Executive assistants and founders receive tailored spear-phishing lures—fake board-deck shares, urgent wire approvals, or travel changes—often carrying personalized tracking IDs that alert attackers the moment a public scanner fetches them or previews link content remotely.",
      context:
        "PhishLens runs URL lexical inspection locally in browser memory (and offers an offline `.eml` Python CLI), preventing external scanner hits while catching spoofed domains, Punycode labels, and nested redirects privately. Executive assistants verify suspicious travel itineraries, calendar invites, and wire approvals before alerting the sender.",
    },
    keyChecks: [
      {
        title: "Zero-Hit Spear-Phish Inspection",
        detail:
          "Avoids triggering unique victim-tracking tokens inside targeted links because no remote GET request is sent.",
        signal: "Silent structural inspection of personalized phishing URLs",
      },
      {
        title: "Board & Cloud-Share Lookalike Signals",
        detail:
          "Flags subtle typosquats and Punycode homoglyphs mimicking Google Drive, SharePoint, or board portals.",
        signal: "High-precision domain mismatch alerts",
      },
      {
        title: "Offline `.eml` Impersonation Check",
        detail:
          "Community CLI highlights CEO/founder display-name spoofing paired with external `Reply-To` or failed DMARC.",
        signal: "Header-level spear-phishing evidence offline",
      },
    ],
    workflowSteps: [
      {
        title: "Forward Suspicious Messages as `.eml`",
        detail:
          "Have executive assistants export suspicious invites rather than forwarding inline.",
      },
      {
        title: "Inspect Links Locally Without Optional DoH",
        detail:
          "Keep checks strictly local so even DNS telemetry stays off external resolvers.",
      },
      {
        title: "Lock Executive Accounts With Hardware MFA",
        detail:
          "Pair PhishLens triage with FIDO2 keys and MyRecon executive exposure audits.",
      },
    ],
    remediationAndLimits: {
      heading: "Quiet Triage for High-Profile Targets",
      remediation:
        "Require out-of-band voice verification for any executive wire, gift-card, or credential request, enforce FIDO2 passkeys, restrict external email auto-forwarding rules, and check suspicious `.eml` files with PhishLens CLI offline.",
      scopeLimit:
        "PhishLens assesses URLs and offline `.eml` headers privately without contacting targets; pair with EndpointRadar (EDR) immediately if an executive opened an unknown attachment.",
    },
    faqs: [
      {
        question: "Why avoid online URL scanners that visit the link for executive spear-phishing?",
        answer:
          "Targeted spear-phishing URLs often contain unique per-target tokens; visiting them notifies the attacker that the executive opened the lure.",
      },
      {
        question: "Can executive assistants use PhishLens without security training?",
        answer:
          "Yes, PhishLens explains suspicious hostname and redirect findings in plain English.",
      },
      {
        question: "Does BugSnaps offer executive digital footprint checks too?",
        answer:
          "Yes, MyRecon helps investigate public exposure and breach leads alongside PhishLens.",
      },
    ],
    relatedSlugs: ["legal-ma-phishing-phishlens", "invoice-payment-phish-phishlens", "cloudflare-doh-context-phishlens"],
  },
  {
    slug: "security-awareness-phishlens",
    productId: "phishlens",
    category: "Team Roles",
    breadcrumbLabel: "Security Awareness",
    title: "Hands-On Phishing Awareness With PhishLens",
    description:
      "Teach employees how to spot Punycode, @ userinfo traps, and nested redirects interactively using PhishLens plain-language URL signals.",
    eyebrow: "PhishLens · Security Culture",
    h1: "Using PhishLens for Practical Employee Phishing Awareness",
    lead: "Turn abstract security training into hands-on URL inspection where staff see exactly why deceptive links look real at first glance.",
    updated: "2026-11-25",
    overview: {
      heading: "Showing How Phishing URLs Trick the Eye—Not Just Saying 'Be Careful'",
      summary:
        "Annual slide-deck compliance videos rarely stick because employees don't understand how `https://login.microsoft.com@auth.example`, nested redirects, or `xn--` Punycode actually fool browsers in real life.",
      context:
        "Security awareness leads can use PhishLens' free local analyzer and offline Python CLI examples in workshops to demonstrate real URL anatomy safely with zero outbound network requests to live phishing domains. Employees learn how registrable domains differ from decorative subdomains and why URL shorteners obscure true destinations.",
    },
    keyChecks: [
      {
        title: "Interactive URL Anatomy Breakdown",
        detail:
          "Separates scheme, userinfo, subdomain, registrable domain, and query redirects visually for learners.",
        signal: "Clear educational breakdown of safe vs. deceptive URL parts",
      },
      {
        title: "Real-World Defanged Examples",
        detail:
          "Works cleanly with safe `example` or defanged sample strings (`hxxps://paypa1[.]com@evil.example/login`) during training.",
        signal: "Safe classroom demos with zero live network calls",
      },
      {
        title: "Empowering Self-Service Verification",
        detail:
          "Gives employees an easy bookmark to test questionable links themselves instead of guessing.",
        signal: "Measurable improvement in user self-triage habits",
      },
    ],
    workflowSteps: [
      {
        title: "Demo 4 Classic Tricks in Team Onboarding",
        detail:
          "Walk new hires through `@` userinfo, subdomains, Punycode, and nested redirects in `/phishing-detector`.",
      },
      {
        title: "Share Post-Click Reporting Steps",
        detail:
          "Show staff where to find `.eml` headers and how to report suspected lures immediately.",
      },
      {
        title: "Reinforce With Plain-Language Signals",
        detail:
          "Encourage employees to paste real doubtful links into PhishLens before clicking.",
      },
    ],
    remediationAndLimits: {
      heading: "Awareness Complements Technical Controls",
      remediation:
        "Never blame employees who click sophisticated lures; pair hands-on PhishLens awareness workshops with DMARC enforcement, FIDO2 passkeys, and rapid no-blame IT reset workflows.",
      scopeLimit:
        "Training helps users spot suspicious links early, but zero-click exploits or well-disguised links on compromised legitimate domains require layered technical defenses.",
    },
    faqs: [
      {
        question: "Can trainers use PhishLens free during live company onboarding workshops?",
        answer:
          "Yes, `/phishing-detector` is free and runs locally in the browser with no sign-up walls.",
      },
      {
        question: "Does BugSnaps provide written guides we can share with employees?",
        answer:
          "Yes, share our Phishing Click Incident Triage and Report a Phishing Email guides internally.",
      },
      {
        question: "Is it safe to paste sample `.example` phishing patterns in workshops?",
        answer:
          "Yes, PhishLens evaluates synthetic `.example` or defanged strings locally without making network requests.",
      },
    ],
    relatedSlugs: ["it-helpdesk-triage-phishlens", "qr-quishing-links-phishlens", "userinfo-trap-phishlens"],
  },
  {
    slug: "fraud-ops-phishlens",
    productId: "phishlens",
    category: "Team Roles",
    breadcrumbLabel: "Fraud Operations",
    title: "Fraud Ops Scam URL Triage Using PhishLens",
    description:
      "Inspect customer-reported scam URLs, fake KYC portals, and credential-harvesting links in bulk with PhishLens Team Pro and redacted exports.",
    eyebrow: "PhishLens · Fraud & Trust Operations",
    h1: "High-Speed Scam URL Triage for Fraud and Risk Operations",
    lead: "Screen customer-submitted scam links, classify lookalike brand domains, and export clean evidence packages for fraud investigations.",
    updated: "2026-11-28",
    overview: {
      heading: "Separating Phishing Kits From Legitimate Partner Links in Fraud Cases",
      summary:
        "Fraud operations teams at fintechs, marketplaces, and consumer apps investigate account-takeover disputes where victims report clicking fake customer support portals, spoofed courier notices, or fraudulent KYC verification links.",
      context:
        "PhishLens lets fraud analysts batch-inspect reported URLs safely in the browser, highlight brand-impersonation and nested-redirect signals, verify optional DNS resolution, and archive redacted CSV/JSON verdicts directly inside dispute case files. Trust and risk reviewers classify fake KYC and courier-scam domains quickly without tipping off fraudsters.",
    },
    keyChecks: [
      {
        title: "Fake Support & KYC Domain Flags",
        detail:
          "Detects typosquats, Punycode, and misleading subdomains imitating support portals or identity-verification links.",
        signal: "Clear lexical indicators of third-party phishing infrastructure",
      },
      {
        title: "Batch Case Enrichment (Up to 100 URLs)",
        detail:
          "Screens dozens of dispute-submitted links in one pass inside PhishLens Team Pro.",
        signal: "Rapid bulk enrichment for fraud queues",
      },
      {
        title: "Sanitized Case-File Exports",
        detail:
          "Exports redacted CSV/JSON verdicts that protect victim session or PII tokens inside URL parameters.",
        signal: "Compliance-friendly case artifacts",
      },
    ],
    workflowSteps: [
      {
        title: "Collect Dispute-Reported URLs",
        detail:
          "Extract URLs from customer account-takeover tickets or chat logs.",
      },
      {
        title: "Run Batch Lexical + Optional DoH Checks",
        detail:
          "Verify whether reported domains imitate official portals or wrap open redirects.",
      },
      {
        title: "Feed Verified Hosts to Brand Protection",
        detail:
          "Share redacted domain lists with brand takedown and blocking workflows.",
      },
    ],
    remediationAndLimits: {
      heading: "Supporting Dispute Triage With Objective URL Facts",
      remediation:
        "Combine PhishLens URL verdicts with account login-IP, device fingerprint, and session-token correlation when resolving customer account-takeover fraud claims or chargeback disputes.",
      scopeLimit:
        "PhishLens assesses link structure and optional DNS context locally; it does not prove whether a specific customer transaction was authorized or fraudulent on its own.",
    },
    faqs: [
      {
        question: "Can fraud ops use PhishLens without sharing customer dispute details externally?",
        answer:
          "Yes. Lexical triage runs locally in the browser and exports redacted CSV/JSON records.",
      },
      {
        question: "How fast can PhishLens Team inspect a 100-URL fraud batch?",
        answer:
          "Local lexical analysis completes nearly instantaneously inside the browser; optional DoH checks resolve per hostname.",
      },
      {
        question: "Does PhishLens integrate with MyRecon for deeper domain WHOIS research?",
        answer:
          "Analysts can inspect suspicious domains found in PhishLens using MyRecon's WHOIS, DNS, and IP lookup tools separately.",
      },
    ],
    relatedSlugs: ["retail-ecommerce-phishlens", "msp-phishing-triage-phishlens", "redacted-exports-phishlens"],
  },
  {
    slug: "msp-phishing-triage-phishlens",
    productId: "phishlens",
    category: "Team Roles",
    breadcrumbLabel: "MSP Client Triage",
    title: "MSP Multi-Client Phishing Queue Audits: PhishLens",
    description:
      "Help MSPs triage phishing links across client tenants fast with PhishLens Team Pro, redacted CSV exports, and offline .eml inspection.",
    eyebrow: "PhishLens · Managed Service Providers",
    h1: "Multi-Client Phishing Link Triage for MSP Support Desks",
    lead: "Review client-submitted emails and URLs consistently across shifts with local browser triage, 100-URL batches, and offline CLI checks.",
    updated: "2026-11-30",
    overview: {
      heading: "Standardizing Phishing Response Across Dozens of Client Tenants",
      summary:
        "MSPs support heterogeneous client environments—some on Microsoft 365, others on Google Workspace—without uniform mail-gateway sandboxing across every account. Yet every client still forwards suspicious links to the MSP service desk.",
      context:
        "PhishLens Team Pro (or the All-Tools Bundle paired with EndpointRadar EDR) gives MSP technicians a lightweight, repeatable workflow for inspecting URLs, batching client tickets up to 100 links, and exporting redacted client-safe summaries. Service-desk engineers triage M365 and Google Workspace tenant alerts consistently without per-client complexity.",
    },
    keyChecks: [
      {
        title: "Cross-Client Uniform Triage",
        detail:
          "Works across any client email provider because inspection relies on URL structure, optional DoH, and standard `.eml` exports.",
        signal: "Vendor-agnostic verdicts regardless of client mail stack",
      },
      {
        title: "100-URL Shift Queue Batching",
        detail:
          "Processes morning client phishing escalations in bulk inside `/phishing-detector/team`.",
        signal: "Rapid cross-tenant link screening",
      },
      {
        title: "Client-Safe Redacted Exports",
        detail:
          "Exports redacted CSV/JSON findings technicians can paste straight into client PSA tickets.",
        signal: "Clean documentation without leaking sensitive query tokens",
      },
    ],
    workflowSteps: [
      {
        title: "Standardize MSP Technician Intake",
        detail:
          "Require technicians to check client-reported URLs in PhishLens rather than clicking them in browsers.",
      },
      {
        title: "Audit `.eml` Headers Locally When Spoofed",
        detail:
          "Run PhishLens Community CLI on client `.eml` files to verify SPF/DKIM/DMARC failures.",
      },
      {
        title: "Verify Endpoints If Payloads Ran",
        detail:
          "Pivot to EndpointRadar (EDR) over WinRM or local Python CLI if a client user executed a downloaded file.",
      },
    ],
    remediationAndLimits: {
      heading: "Practical Tooling for Lean MSPs",
      remediation:
        "Combine PhishLens Team Pro with EndpointRadar EDR Pro inside the All-Tools Bundle for unified client phishing triage, `.eml` header audits, and remote WinRM endpoint inspection.",
      scopeLimit:
        "PhishLens is a triage and redacted-evidence workspace rather than an automated Microsoft 365 or Google Workspace mailbox-purge agent across client tenants.",
    },
    faqs: [
      {
        question: "Is there per-client seat pricing on PhishLens Team Pro?",
        answer:
          "PhishLens Team Pro is priced simply at ₹399/mo or US$0.99/mo, with a 7-day free trial preview.",
      },
      {
        question: "Can MSPs bundle PhishLens with EndpointRadar EDR and MyPentest?",
        answer:
          "Yes, the All-Tools Bundle covers all four BugSnaps tools at a monthly discount.",
      },
      {
        question: "Does PhishLens work offline on client `.eml` files?",
        answer:
          "Yes, the Apache-2.0 PhishLens Community Python CLI inspects `.eml` headers completely offline.",
      },
    ],
    relatedSlugs: ["shared-team-inbox-phishlens", "batch-soc-triage-phishlens", "fraud-ops-phishlens"],
  },
  {
    slug: "remote-workforce-phishlens",
    productId: "phishlens",
    category: "Deployment & Regional",
    breadcrumbLabel: "Remote Workforce",
    title: "Remote Team Phishing Link Safety: PhishLens",
    description:
      "Protect distributed remote employees outside office proxies with PhishLens browser URL inspection—works anywhere with zero endpoint install.",
    eyebrow: "PhishLens · Distributed Teams",
    h1: "Browser-Based Phishing Protection Habits for Remote Teams",
    lead: "Give distributed employees and contractors an instant zero-install URL check that works across personal and corporate browsers.",
    updated: "2026-11-26",
    overview: {
      heading: "Closing the Visibility Gap When Staff Work Off-VPN",
      summary:
        "Remote engineers, contractors, and sales reps frequently check Slack, personal Gmail, LinkedIn messages, or WhatsApp off corporate VPNs where traditional DNS sinkholes and corporate web proxies aren't active.",
      context:
        "Because PhishLens runs locally in any modern web browser without extensions or VPN dependencies, remote staff can verify suspicious chat, SMS, and email links before clicking—anywhere on desktop or mobile. Distributed engineering and sales teams retain consistent URL inspection habits even across hotel Wi-Fi or personal mobile tethering.",
    },
    keyChecks: [
      {
        title: "Zero-Install Browser Availability",
        detail:
          "Operates purely in browser JavaScript with no MDM profile, extension permissions, or OS agent required.",
        signal: "Works identically on Windows, macOS, Linux, and mobile",
      },
      {
        title: "Multi-Channel Link Inspection",
        detail:
          "Catches deceptive URLs arriving over Slack, WhatsApp, SMS, LinkedIn DMs, or personal email—not just corporate mail.",
        signal: "Channel-agnostic URL protection",
      },
      {
        title: "Clear Hostname & Redirect Previews",
        detail:
          "Exposes hidden redirect parameters and lookalike domains clearly for non-technical remote staff.",
        signal: "Plain-language warning indicators",
      },
    ],
    workflowSteps: [
      {
        title: "Share `/phishing-detector` in Remote Onboarding",
        detail:
          "Include PhishLens in remote-work security checklists alongside password managers and MFA.",
      },
      {
        title: "Check Off-Email Links Before Opening",
        detail:
          "Inspect unexpected chat, calendar, or SMS links locally in seconds.",
      },
      {
        title: "Pair With Endpoint Posture on Windows Laptops",
        detail:
          "Use EndpointRadar (EDR) to audit Windows Defender, firewall, and persistence posture across remote laptops.",
      },
    ],
    remediationAndLimits: {
      heading: "Practical Remote Resilience",
      remediation:
        "Enforce hardware or phishing-resistant MFA on corporate SaaS apps so off-VPN link mistakes cannot escalate into session hijacking or account takeovers, and audit remote Windows laptops with EndpointRadar (EDR).",
      scopeLimit:
        "Self-service browser checks depend on user habit across personal and corporate devices; always complement them with identity protections and endpoint EDR hygiene.",
    },
    faqs: [
      {
        question: "Do remote contractors need a BugSnaps login to check a link?",
        answer:
          "No. Individual link checks on `/phishing-detector` are free and require no login.",
      },
      {
        question: "Does PhishLens install a browser extension that reads browsing history?",
        answer:
          "No. PhishLens only inspects the exact URL you paste into the tool.",
      },
      {
        question: "What if a remote employee clicks a link and downloads a suspicious file?",
        answer:
          "Follow our post-click triage guide immediately and run EndpointRadar (EDR) on Windows hosts to check processes and persistence.",
      },
    ],
    relatedSlugs: ["byod-mobile-phishlens", "it-helpdesk-triage-phishlens", "qr-quishing-links-phishlens"],
  },
  {
    slug: "byod-mobile-phishlens",
    productId: "phishlens",
    category: "Deployment & Regional",
    breadcrumbLabel: "BYOD & Mobile Links",
    title: "BYOD & Mobile Phishing Link Checks: PhishLens",
    description:
      "Check truncated mobile SMS, WhatsApp, and email links locally in PhishLens on iOS or Android browsers before tapping unverified URLs.",
    eyebrow: "PhishLens · Mobile & BYOD",
    h1: "Inspecting Truncated Mobile and BYOD Links with PhishLens",
    lead: "Overcome narrow mobile address bars that hide subdomains and `@` traps by pasting copied links into PhishLens first.",
    updated: "2026-11-25",
    overview: {
      heading: "Why Narrow Mobile Screens Make Phishing Easy to Miss",
      summary:
        "Mobile browsers truncate long URLs, SMS apps preview untrusted domains inconsistently, and BYOD devices rarely run full enterprise web-filtering proxies. Long subdomains like `accounts.google.com.mobile-login.example` easily fool quick glances.",
      context:
        "Copying a suspicious mobile link into PhishLens reveals the entire hostname structure, true registrable domain, hidden redirect parameters, `@` userinfo traps, and Punycode flags cleanly on narrow mobile screens.",
    },
    keyChecks: [
      {
        title: "Full Subdomain & Host Unfolding",
        detail:
          "Displays the entire registrable domain clearly so long mobile-padded subdomains cannot disguise the destination.",
        signal: "Explicit highlight of true root domain on mobile viewports",
      },
      {
        title: "SMS & Messaging URL Inspection",
        detail:
          "Catches fake bank alerts, delivery links, and `@` credential traps delivered over SMS or messaging apps.",
        signal: "Immediate lexical flags on mobile-copied URLs",
      },
      {
        title: "Zero App Install Required",
        detail:
          "Runs locally inside Safari, Chrome, or Firefox on any BYOD phone or tablet.",
        signal: "Instant access without MDM enrollment",
      },
    ],
    workflowSteps: [
      {
        title: "Long-Press & Copy Link Instead of Tapping",
        detail:
          "Copy the link address from SMS, WhatsApp, or mobile mail without opening the target tab.",
      },
      {
        title: "Paste Into `/phishing-detector`",
        detail:
          "Inspect the true destination domain, lookalike alerts, and redirect targets locally.",
      },
      {
        title: "Report Confirmed Mobile Lures to IT",
        detail:
          "Share screenshot or redacted verdict if the link impersonates your employer.",
      },
    ],
    remediationAndLimits: {
      heading: "Mobile Hygiene Without Invasive Spyware",
      remediation:
        "Keep BYOD corporate logins behind app-based or hardware passkeys so mobile link mistakes cannot hand over reusable credentials, and teach staff to long-press and copy suspicious URLs.",
      scopeLimit:
        "PhishLens checks pasted URL strings locally inside mobile browsers rather than intercepting OS-level SMS notifications or third-party chat messages automatically.",
    },
    faqs: [
      {
        question: "How do I copy a link on mobile without accidentally opening it?",
        answer:
          "Press and hold the link until the context menu appears, then tap Copy Link Address rather than Open.",
      },
      {
        question: "Does PhishLens work in mobile Safari and Android Chrome?",
        answer:
          "Yes, all local lexical checks run in standard mobile web browsers.",
      },
      {
        question: "Can PhishLens detect fake QR code links scanned on a phone?",
        answer:
          "Yes—copy the decoded URL from your camera preview and paste it into PhishLens before opening.",
      },
    ],
    relatedSlugs: ["qr-quishing-links-phishlens", "remote-workforce-phishlens", "userinfo-trap-phishlens"],
  },
  {
    slug: "vendor-onboarding-links-phishlens",
    productId: "phishlens",
    category: "Deployment & Regional",
    breadcrumbLabel: "Vendor Onboarding Links",
    title: "Vendor Onboarding Link Verification: PhishLens",
    description:
      "Verify unfamiliar supplier portal, tax-form, and procurement links locally in PhishLens before finance or legal staff enter credentials.",
    eyebrow: "PhishLens · Supplier Risk",
    h1: "Checking Unfamiliar Vendor Onboarding and Portal Links with PhishLens",
    lead: "Spot impersonated supplier portals, redirect wrappers, and mismatched sender headers during new-vendor onboarding.",
    updated: "2026-11-27",
    overview: {
      heading: "Catching Fraud Before First Vendor Payment Setup",
      summary:
        "Procurement and accounts teams constantly receive unfamiliar supplier portals, W-9/GST tax upload links, and banking-verification forms from third parties they have never interacted with before during vendor onboarding.",
      context:
        "PhishLens helps staff verify that onboarding links actually resolve to the supplier's real domain—not an open redirect or lookalike—and pairs cleanly with offline `.eml` header checks in the PhishLens Community CLI. Procurement reviewers spot third-party form wrappers before entering tax or banking information.",
    },
    keyChecks: [
      {
        title: "Supplier Domain Alignment Check",
        detail:
          "Isolates the true registrable domain in onboarding URLs so staff compare it directly against the vendor's official website.",
        signal: "Clear root-domain comparison without visiting the link",
      },
      {
        title: "Redirect & Shortener Warnings",
        detail:
          "Flags tracking wrappers or shorteners hiding unfamiliar third-party form hosts.",
        signal: "Alert on opaque or nested destination URLs",
      },
      {
        title: "Optional DoH & MyRecon Pairing",
        detail:
          "Lets risk teams optionally inspect DNS context or review vendor domain WHOIS age separately in MyRecon.",
        signal: "Multi-signal domain legitimacy check before onboarding",
      },
    ],
    workflowSteps: [
      {
        title: "Inspect Onboarding Link in PhishLens",
        detail:
          "Verify no Punycode, homoglyphs, or third-party open redirects sit inside the portal URL.",
      },
      {
        title: "Check Sender `.eml` Headers Offline",
        detail:
          "Validate SPF/DKIM/DMARC alignment and `Reply-To` consistency if the supplier relationship is high value.",
      },
      {
        title: "Verify Domain History in MyRecon Separately",
        detail:
          "Use MyRecon's WHOIS and DNS tools when checking brand-new or questionable vendor domains.",
      },
    ],
    remediationAndLimits: {
      heading: "Dual Verification for Supplier Setup",
      remediation:
        "Require procurement staff to check onboarding portal domains against signed master agreements and verify `.eml` headers before uploading tax forms, W-9/GST certificates, or banking records.",
      scopeLimit:
        "Lexical URL and WHOIS checks establish technical domain clues, not legal corporate registration; always confirm new supplier banking details out-of-band via verified phone numbers.",
    },
    faqs: [
      {
        question: "Why combine PhishLens with MyRecon during vendor onboarding?",
        answer:
          "PhishLens checks the link structure safely without visiting it, while MyRecon inspects domain WHOIS registration timelines and DNS/SPF posture.",
      },
      {
        question: "Does PhishLens store our vendor onboarding URLs?",
        answer:
          "No, browser lexical checks stay local to your browser session.",
      },
      {
        question: "What if a vendor uses a third-party e-signature or accounting portal?",
        answer:
          "PhishLens shows the exact third-party root domain cleanly so you can confirm it matches the known platform.",
      },
    ],
    relatedSlugs: ["finance-ap-phishing-phishlens", "invoice-payment-phish-phishlens", "lookalike-saas-domain-phishlens"],
  },
  {
    slug: "post-click-triage-phishlens",
    productId: "phishlens",
    category: "Deployment & Regional",
    breadcrumbLabel: "Post-Click Recovery",
    title: "Post-Click Phishing Triage Steps: PhishLens",
    description:
      "Assess what happened after clicking a phishing link with PhishLens URL analysis, redacted exports, and Gmail/Outlook session checks.",
    eyebrow: "PhishLens · Incident Response",
    h1: "What to Check Immediately After Clicking a Suspicious Phishing Link",
    lead: "Analyze the clicked URL safely in PhishLens, capture redacted evidence, and lock down sessions, MFA, and inbox rules fast.",
    updated: "2026-12-01",
    overview: {
      heading: "Replacing Panic With Calm, Structured Post-Click Triage",
      summary:
        "Clicking a link by accident is different from typing a password, approving an MFA prompt, or running a downloaded file. Security responders need rapid clarity on what the link targeted and which account recovery steps apply immediately.",
      context:
        "PhishLens analyzes the clicked link without revisiting it, exports redacted evidence for incident tickets, and points directly to step-by-step session and mail-rule checks.",
    },
    keyChecks: [
      {
        title: "Non-Revisit URL Forensics",
        detail:
          "Inspects the clicked link's true hostname, redirect hops, and targeted brand without loading the malicious site a second time.",
        signal: "Clear target-impersonation evidence for incident responders",
      },
      {
        title: "Header Evidence From Original Email",
        detail:
          "Community CLI extracts `From`, `Reply-To`, and authentication headers from the original `.eml` message offline.",
        signal: "Complete timeline inputs for IT and SOC",
      },
      {
        title: "Redacted Incident Ticket Export",
        detail:
          "Generates redacted CSV/JSON records so personal tokens in the clicked URL don't spill across logs.",
        signal: "Clean incident documentation",
      },
    ],
    workflowSteps: [
      {
        title: "Triage Exposure Level First",
        detail:
          "Determine whether you only opened the page, entered credentials, approved MFA, or downloaded/ran a file.",
      },
      {
        title: "Inspect the URL Without Revisiting It",
        detail:
          "Paste the link from browser history or email into PhishLens to identify lookalike targets.",
      },
      {
        title: "Reset Sessions, Passwords & Audit Mail Rules",
        detail:
          "Revoke active sessions, check inbox forwarding rules, and run EndpointRadar (EDR) if any file was downloaded.",
      },
    ],
    remediationAndLimits: {
      heading: "Coordinated Account and Endpoint Recovery",
      remediation:
        "Check Gmail/Outlook active sessions, third-party OAuth app grants, and hidden forwarding rules immediately after any credential submission.",
      scopeLimit:
        "PhishLens identifies URL indicators; if a file was executed on Windows, inspect the host with EndpointRadar (EDR) immediately.",
    },
    faqs: [
      {
        question: "If I clicked a phishing link but closed the tab before typing anything, am I safe?",
        answer:
          "Often credential phishes need form submission, though tracking confirms your address is active. Still verify no file downloaded and monitor account activity.",
      },
      {
        question: "Where do I check Gmail or Outlook.com forwarding rules after a click?",
        answer:
          "Follow BugSnaps' Phishing Click Incident Triage guide for exact Gmail and Outlook.com session and mail-setting steps.",
      },
      {
        question: "How do I check if a downloaded file left persistence on Windows?",
        answer:
          "Run EndpointRadar (EDR) locally to inspect LOLBin processes, startup persistence, and listening sockets.",
      },
    ],
    relatedSlugs: ["helpdesk-escalation-phishlens", "soc-tier1-triage-phishlens", "offline-eml-cli-phishlens"],
    guideLinks: [
      { label: "Phishing click incident triage", href: "/guides/phishing-click-incident-triage" },
    ],
  },
  {
    slug: "multilingual-lookalike-phishlens",
    productId: "phishlens",
    category: "Deployment & Regional",
    breadcrumbLabel: "Multilingual Lookalikes",
    title: "Multilingual & IDN Phish Triage in PhishLens",
    description:
      "Inspect internationalized domain names, mixed Latin/Cyrillic/Greek scripts, and regional brand lookalikes locally using PhishLens.",
    eyebrow: "PhishLens · Global & IDN Security",
    h1: "Evaluating Multilingual and Mixed-Script Phishing Links in PhishLens",
    lead: "Catch cross-script character spoofing and regional brand lookalikes across international teams without leaking links externally.",
    updated: "2026-11-26",
    overview: {
      heading: "Defending Global Teams Against Cross-Script Domain Spoofing",
      summary:
        "Multinational teams receive invoices, shipping notices, and SSO login prompts across languages where legitimate non-ASCII domains coexist alongside malicious mixed-script homoglyph traps targeting regional staff.",
      context:
        "PhishLens decodes `xn--` Punycode labels and inspects Unicode script mixing locally in both the browser interface and the offline Python CLI, helping global analysts distinguish legitimate single-script IDNs from cross-script spoofs cleanly. Regional support centers catch subtle Cyrillic or Greek character swaps without blocking lawful local domains.",
    },
    keyChecks: [
      {
        title: "Mixed-Script Homoglyph Detection",
        detail:
          "Alerts specifically when a single domain label mixes Latin letters with Cyrillic, Greek, or other lookalike codepoints.",
        signal: "High-signal script-mixing indicator distinct from valid single-script IDNs",
      },
      {
        title: "Punycode Label Transparency",
        detail:
          "Displays both the `xn--` Punycode representation and decoded Unicode label side-by-side.",
        signal: "Clear inspection for analysts and helpdesk staff",
      },
      {
        title: "Regional Brand Lookalike Checks",
        detail:
          "Flags visual character substitutions targeting global SaaS, banking, and payment domains.",
        signal: "Typosquatting alerts independent of user locale",
      },
    ],
    workflowSteps: [
      {
        title: "Paste International or `xn--` URL",
        detail:
          "Submit either Unicode or Punycode forms into PhishLens locally.",
      },
      {
        title: "Check Script Consistency",
        detail:
          "Legitimate regional sites typically stick to one script; mixed Latin + Cyrillic labels warrant immediate scrutiny.",
      },
      {
        title: "Verify Optional DNS Context",
        detail:
          "Enable Cloudflare DoH optionally when confirming external domain records.",
      },
    ],
    remediationAndLimits: {
      heading: "Fair Handling of Legitimate International Domains",
      remediation:
        "Avoid blanket-blocking all non-ASCII internationalized domains in global companies; instead inspect cross-script character mixing, Punycode `xn--` forms, and brand similarity carefully during triage before blocking or escalating regional communications.",
      scopeLimit:
        "PhishLens performs lexical, Punycode, and Unicode script checks on domain labels rather than translating webpage body text or inspecting visual page layouts.",
    },
    faqs: [
      {
        question: "Why is mixed-script detection better than blocking every Punycode domain?",
        answer:
          "Many legitimate global organizations use valid single-script IDNs. Mixing Latin and Cyrillic inside one word is the primary homoglyph phishing trick.",
      },
      {
        question: "Does the offline PhishLens CLI handle Unicode and Punycode?",
        answer:
          "Yes, RFC 3492 Punycode decoding and cross-script checks are built into `phishlens-cli`.",
      },
      {
        question: "Can global teams pay in INR or USD for PhishLens Team Pro?",
        answer:
          "Yes, PhishLens Team Pro supports both ₹399/mo (INR) and US$0.99/mo (USD) billing.",
      },
    ],
    relatedSlugs: ["punycode-homoglyph-phishlens", "lookalike-saas-domain-phishlens", "remote-workforce-phishlens"],
  },
  {
    slug: "high-volume-queues-phishlens",
    productId: "phishlens",
    category: "Deployment & Regional",
    breadcrumbLabel: "High-Volume Alert Queues",
    title: "High-Volume Phish Queue Triage in PhishLens",
    description:
      "Speed up morning phishing abuse queues with PhishLens Team Pro 100-URL batch triage, deduplication, and redacted CSV/JSON exports.",
    eyebrow: "PhishLens · Queue Throughput",
    h1: "Managing High-Volume User-Reported Phishing Queues with PhishLens",
    lead: "Batch-score up to 100 reported URLs at a time, filter high-risk lexical hits first, and archive redacted evidence cleanly.",
    updated: "2026-11-30",
    overview: {
      heading: "Clearing Monday Morning Phishing Backlogs Fast",
      summary:
        "Even small security teams get flooded when one broad phishing campaign triggers dozens of employee 'Report Phish' clicks across an organization before Monday morning shift handoff.",
      context:
        "PhishLens Team Pro ingests up to 100 URLs per batch, evaluates lexical patterns and optional DoH records rapidly in browser memory, and generates redacted CSV/JSON artifacts so analysts clear phishing waves efficiently. Shift leads separate high-risk homoglyphs and nested redirects from benign newsletter wrappers within minutes.",
    },
    keyChecks: [
      {
        title: "100-URL Batch Queue Ingestion",
        detail:
          "Accepts newline-separated raw or defanged URLs straight from abuse mailboxes or SIEM exports.",
        signal: "Rapid scoring across an entire campaign wave",
      },
      {
        title: "High-Risk Signal Prioritization",
        detail:
          "Highlights Punycode, `@` traps, nested redirects, and brand lookalikes so dangerous links surface immediately.",
        signal: "Clear visual grouping of elevated-risk links",
      },
      {
        title: "Redacted Bulk Exports",
        detail:
          "Downloads sanitized CSV/JSON summaries across the entire batch for audit logs and blocking pipelines.",
        signal: "Consistent bulk documentation",
      },
    ],
    workflowSteps: [
      {
        title: "Export Reported Links From Abuse Inbox",
        detail:
          "Pull URLs from user-reported tickets in chunks of up to 100 unique links.",
      },
      {
        title: "Score Batch in `/phishing-detector/team`",
        detail:
          "Run lexical triage and optional DoH checks across the queue.",
      },
      {
        title: "Archive Redacted CSV & Pivot Hosts",
        detail:
          "Export clean results for threat blocking and follow up on any users who clicked.",
      },
    ],
    remediationAndLimits: {
      heading: "Scaling Lean Security Operations",
      remediation:
        "Pair batch PhishLens triage in `/phishing-detector/team` with automated Python CLI scripts (`phishlens-cli`) when processing larger offline `.eml` archives or recurring IOC feeds, exporting sanitized CSV summaries per campaign wave.",
      scopeLimit:
        "PhishLens Team Pro batches up to 100 URLs per browser workspace pass; use the Apache-2.0 open-source Python CLI for unbounded local scripted pipelines.",
    },
    faqs: [
      {
        question: "What if we have more than 100 URLs in an archive?",
        answer:
          "Split batches into 100-URL chunks in Team Pro or run the open-source `phishlens-cli` locally over arbitrary URL lists.",
      },
      {
        question: "Are there per-analyst seat fees for PhishLens Team Pro?",
        answer:
          "PhishLens Team Pro is priced transparently at ₹399/mo or US$0.99/mo with a 7-day free trial.",
      },
      {
        question: "Can we inspect `.eml` files in bulk locally too?",
        answer:
          "Yes, `open-source/community-tools/phishlens-cli` runs offline across local `.eml` files with Python 3.9+.",
      },
    ],
    relatedSlugs: ["batch-soc-triage-phishlens", "soc-tier1-triage-phishlens", "redacted-exports-phishlens"],
  },
];
