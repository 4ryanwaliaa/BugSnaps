/**
 * The free instant-check tool pages. Each targets one search task ("check my
 * security headers", "check my DMARC") and runs the same passive check with
 * that group of results opened first. Every statement here must be true of
 * lib/domain-intel as it ships.
 */
import type { Severity } from "@/lib/domain-intel/findings";
import type { Category, Grade } from "@/lib/domain-intel/report";

export type SampleFinding = {
  severity: Severity;
  title: string;
  evidence: string;
  remediation: string;
};

export type ToolSample = {
  domain: string;
  grade: Grade;
  score: number;
  summary: string;
  findings: SampleFinding[];
  passes: string[];
  remediationSnippet: {
    label: string;
    language: string;
    code: string;
    note: string;
  };
};

export type ToolPositioning = {
  heading: string;
  summary: string;
  points: { title: string; detail: string }[];
};

export type ToolPage = {
  path: string;
  /** Under 60 characters including the brand suffix the layout adds. */
  title: string;
  description: string;
  eyebrow: string;
  h1: string;
  lead: string;
  /** What the check does, what it costs and what it cannot see. */
  summary: string;
  focus?: Category;
  totalTime: string;
  checks: { name: string; why: string }[];
  steps: { title: string; text: string }[];
  sample: ToolSample;
  positioning: ToolPositioning;
  faqs: { question: string; answer: string }[];
  guides: { path: string; label: string; description: string; badge?: string }[];
  related: { path: string; label: string }[];
};

const SHARED_RELATED = [
  { path: "/free-tools", label: "All free cybersecurity tools" },
  { path: "/mypentest", label: "MyPentest: full automated pentest" },
  { path: "/mypentest/example-report", label: "Example full pentest report" },
  { path: "/pricing", label: "Free scan and MyPentest plans" },
];

export const TOOL_PAGES: ToolPage[] = [
  {
    path: "/free-website-security-check",
    title: "Free Website Security Check - Instant, No Sign-up",
    description:
      "Check website security in seconds: TLS certificate, headers, SPF, DMARC, DNSSEC, and exposed hostnames. Free, passive, no sign-up.",
    eyebrow: "Free tool · no sign-up",
    h1: "Free website security check",
    lead:
      "Type your domain and get a graded report in about ten seconds. We read only what any visitor can see - your DNS, email records, certificate and response headers - and explain each problem in plain words with the fix.",
    summary:
      "Type a domain to get a grade and a list of fixes in about ten seconds. The check reads what any visitor can see: the certificate, the HTTPS redirect, security headers, cookies and email DNS records. It is free, needs no sign-up and sends no attack traffic. It cannot see login or access problems, so a good grade does not prove that a site is secure.",
    totalTime: "PT1M",
    checks: [
      { name: "TLS certificate", why: "Is it trusted, and when does it expire?" },
      { name: "HTTPS redirect and HSTS", why: "Can a visitor be pushed onto an unencrypted page?" },
      { name: "Security headers", why: "CSP, clickjacking, MIME sniffing, referrer and permissions policies" },
      { name: "Cookies", why: "Are cookies sent without Secure or readable by scripts?" },
      { name: "SPF, DKIM and DMARC", why: "Can someone send email pretending to be you?" },
      { name: "DNSSEC, CAA and nameservers", why: "Who can issue certificates, and can DNS answers be faked?" },
      { name: "Certificate Transparency", why: "Which of your hostnames are publicly listed?" },
      { name: "security.txt and version banners", why: "Can researchers reach you, and do headers reveal software versions?" },
    ],
    steps: [
      { title: "Enter your domain", text: "No account, no card. We never need a password or access to your server for this check." },
      { title: "Read your grade", text: "Every issue shows the evidence we saw, why it matters and how to fix it." },
      { title: "Go deeper for free", text: "The passive check can't see inside your app. A free MyPentest scan tests logins, APIs and injection." },
    ],
    sample: {
      domain: "example.com",
      grade: "B",
      score: 86,
      summary: "1 medium, 2 low issues · 12 checks passed",
      findings: [
        {
          severity: "medium",
          title: "Content-Security-Policy header is missing",
          evidence: "GET https://example.com -> HTTP/2 200 (no Content-Security-Policy header)",
          remediation: "Publish a Content-Security-Policy restricting script-src, object-src 'none', and frame-ancestors.",
        },
        {
          severity: "low",
          title: "DMARC policy is set to monitoring only (p=none)",
          evidence: "_dmarc.example.com TXT: v=DMARC1; p=none; rua=mailto:dmarc@example.com",
          remediation: "After reviewing aggregate reports for legitimate senders, upgrade to p=quarantine and then p=reject.",
        },
        {
          severity: "low",
          title: "No DNS CAA record restricts certificate authorities",
          evidence: "example.com CAA: no records returned",
          remediation: "Add a CAA DNS record naming your chosen certificate authority so unauthorized CAs cannot issue certificates.",
        },
      ],
      passes: [
        "TLS 1.3 certificate trusted and valid (64 days remaining)",
        "HTTP requests redirect to HTTPS with Strict-Transport-Security enabled",
        "X-Content-Type-Options: nosniff and Referrer-Policy present",
      ],
      remediationSnippet: {
        label: "Starter nginx security headers & DNS CAA example",
        language: "nginx / DNS",
        code: `add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
add_header Content-Security-Policy "default-src 'self'; object-src 'none'; frame-ancestors 'none'" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;

; DNS CAA record (replace with your CA):
example.com.  IN  CAA  0 issue "letsencrypt.org"`,
        note: "Test CSP in Content-Security-Policy-Report-Only first if your app loads third-party scripts or fonts.",
      },
    },
    positioning: {
      heading: "Passive surface check vs active DAST testing",
      summary:
        "This free check inspects your public perimeter in ~10 seconds without touching application logic, while MyPentest runs 62 verified web and API probes once you confirm domain ownership.",
      points: [
        {
          title: "External posture in one pass",
          detail:
            "Covers TLS trust, HTTP redirects, response headers, cookie flags, SPF/DMARC/DKIM, DNSSEC, CAA, and Certificate Transparency hostnames from a single lookup.",
        },
        {
          title: "Zero risk to production",
          detail:
            "Reads only public DNS records, certificate logs, and one ordinary homepage GET request. No fuzzing, brute-forcing, or path guessing.",
        },
        {
          title: "Direct path to authenticated MyPentest checks",
          detail:
            "Move from external posture to testing login flows, BOLA/IDOR with paired test accounts, SQLi, XSS, and discovered API endpoints with 1 free scan or a 3-day free trial.",
        },
      ],
    },
    faqs: [
      {
        question: "Is this website security check really free?",
        answer:
          "Yes. The instant check is free with no sign-up and no limit beyond a few checks per minute to keep it fair. The deeper MyPentest scan offers 1 free scan with no card, or a 3-day free trial with 2 scans and every finding shown, then an optional monthly plan.",
      },
      {
        question: "Is it legal to check any website?",
        answer:
          "The instant check reads public information only: DNS records, public certificate logs and the same homepage response any browser receives. It sends no attack payloads and guesses no paths. Active testing (MyPentest) is different and only runs after you prove you own the domain.",
      },
      {
        question: "What does a good grade mean?",
        answer:
          "It means the outside of your site is configured well. It does not mean the application is secure: login flaws, broken access control and injection bugs are invisible from outside. Those need an authorised scan or a manual pentest.",
      },
      {
        question: "How is the grade calculated?",
        answer:
          "Start at 100 and subtract 40 for each critical, 20 for each high, 8 for each medium and 3 for each low issue. Informational notes cost nothing. A is 90 or more, B 75, C 60, D 40, and anything lower is F.",
      },
      {
        question: "Do you store the domains I check?",
        answer:
          "Results are kept in server memory for up to ten minutes so a repeat check is instant, then discarded. We do not save checks to a database or add you to any list.",
      },
    ],
    guides: [
      {
        path: "/blog/security-headers-complete-implementation-guide",
        label: "Security Headers Complete Implementation Guide",
        badge: "Blog guide",
        description: "Configure CSP, HSTS, X-Frame-Options, and Referrer-Policy safely across nginx, Apache, and Next.js.",
      },
      {
        path: "/guides/secure-cookie-attribute-review",
        label: "Review Secure, HttpOnly & SameSite Cookie Flags",
        badge: "Guide",
        description: "Verify session cookie attributes so authentication tokens stay protected from script and downgrade exposure.",
      },
      {
        path: "/website-security-checklist",
        label: "Website Security Checklist Before Launch",
        badge: "Checklist",
        description: "Pre-launch checks covering TLS, headers, authentication, APIs, and incident readiness.",
      },
      {
        path: "/email-breach-check",
        label: "Email Breach Check",
        badge: "Free tool",
        description: "Check whether email addresses or passwords appeared in known public data breaches.",
      },
      {
        path: "/free-tools",
        label: "All Free Cybersecurity Tools",
        badge: "Hub",
        description: "Browse every free BugSnaps passive, DNS, phishing, and breach exposure tool in one place.",
      },
      {
        path: "/mypentest",
        label: "MyPentest Automated Web & API Pentesting",
        badge: "Active DAST",
        description: "Verify domain ownership and run 62 non-destructive checks across logins, APIs, and injection surfaces.",
      },
    ],
    related: SHARED_RELATED,
  },
  {
    path: "/security-headers-checker",
    title: "Security Headers Checker - Free HSTS, CSP & X-Frame Test",
    description:
      "Free security headers checker: test HSTS, Content-Security-Policy, X-Frame-Options, nosniff, Referrer-Policy, and cookies with fixes.",
    eyebrow: "Free tool · security headers",
    h1: "Security headers checker",
    lead:
      "See which HTTP security headers your site sends, which are missing, and the exact header line to add. The check also reads your TLS certificate, HTTPS redirect and cookie flags.",
    focus: "website",
    summary:
      "See which security headers your website sends, such as CSP, HSTS and X-Frame-Options, and copy a fix for each one that is missing. These headers tell browsers to block common attacks. They add a layer of protection but do not repair a bug in the site itself. The check is free and needs no sign-up.",
    totalTime: "PT1M",
    checks: [
      { name: "Strict-Transport-Security (HSTS)", why: "Forces HTTPS so traffic can't be downgraded; we flag a max-age under six months." },
      { name: "Content-Security-Policy", why: "Limits which scripts run; we flag a missing policy or inline scripts allowed without nonces." },
      { name: "X-Frame-Options / frame-ancestors", why: "Stops other sites framing yours for clickjacking." },
      { name: "X-Content-Type-Options", why: "nosniff stops browsers guessing file types." },
      { name: "Referrer-Policy and Permissions-Policy", why: "Keeps URLs and browser features from leaking." },
      { name: "Server and X-Powered-By", why: "Version numbers make known-vulnerability matching easy." },
      { name: "Set-Cookie flags", why: "Secure and HttpOnly on session cookies." },
    ],
    steps: [
      { title: "Check the live response", text: "We request your homepage once, like a browser, and follow up to four redirects." },
      { title: "Copy the fix", text: "Each missing header comes with a safe starting value you can paste into your server or CDN config." },
      { title: "Re-check", text: "After deploying, run it again to confirm the header is live." },
    ],
    sample: {
      domain: "example.com",
      grade: "C",
      score: 72,
      summary: "1 high, 1 medium issue · 6 checks passed",
      findings: [
        {
          severity: "high",
          title: "Strict-Transport-Security (HSTS) header missing",
          evidence: "GET https://example.com -> HTTP/2 200 (Strict-Transport-Security header not present)",
          remediation: "Send Strict-Transport-Security with max-age of at least 15768000 (6 months) or 31536000 (1 year).",
        },
        {
          severity: "medium",
          title: "Content-Security-Policy allows 'unsafe-inline' scripts",
          evidence: "content-security-policy: default-src 'self'; script-src 'self' 'unsafe-inline'",
          remediation: "Replace 'unsafe-inline' in script-src with cryptographic nonces or hashes.",
        },
      ],
      passes: [
        "X-Content-Type-Options: nosniff is enforced",
        "X-Frame-Options: DENY blocks clickjacking frames",
        "Referrer-Policy: strict-origin-when-cross-origin configured",
      ],
      remediationSnippet: {
        label: "Copy-ready Next.js / Vercel security headers config",
        language: "json",
        code: `{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "Strict-Transport-Security", "value": "max-age=31536000; includeSubDomains" },
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
        { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=()" }
      ]
    }
  ]
}`,
        note: "Add Content-Security-Policy with per-request nonces in middleware if your app uses inline hydration scripts.",
      },
    },
    positioning: {
      heading: "Passive header grading vs full app-layer testing",
      summary:
        "Dedicated header lookup tools such as SecurityHeaders.com grade HTTP response headers on a single URL. BugSnaps combines header checks with TLS, cookie flags, and redirects in one pass—and links directly into active MyPentest testing.",
      points: [
        {
          title: "Beyond single-header grading",
          detail:
            "Unlike standalone passive header graders that stop at response header syntax, this check also inspects your TLS trust, HTTP-to-HTTPS redirect chain, Set-Cookie Secure/HttpOnly attributes, and public DNS/email hygiene.",
        },
        {
          title: "Single homepage vs multi-route coverage",
          detail:
            "A passive check only sees the homepage after redirects. API endpoints, login pages, and static assets served via separate CDN rules can omit headers.",
        },
        {
          title: "1-click transition to active MyPentest",
          detail:
            "Once your headers pass, verify domain ownership and run MyPentest to crawl discovered routes, inspect JavaScript-referenced APIs, and test for XSS, CORS, and access-control bugs.",
        },
      ],
    },
    faqs: [
      {
        question: "Which security headers should every website have?",
        answer:
          "At minimum: Strict-Transport-Security, Content-Security-Policy, X-Content-Type-Options: nosniff, a frame restriction (X-Frame-Options or CSP frame-ancestors) and a Referrer-Policy. Permissions-Policy is good extra hardening.",
      },
      {
        question: "Where do I add security headers?",
        answer:
          "Wherever your responses are produced: the web server (nginx add_header, Apache Header set), your framework's middleware, or your host's config (for example vercel.json headers, Netlify _headers or Cloudflare transform rules).",
      },
      {
        question: "Why does the checker say my CSP allows inline scripts?",
        answer:
          "Your policy contains 'unsafe-inline' for scripts without a nonce or 'strict-dynamic'. That lets injected script tags run, which removes most of CSP's protection against cross-site scripting.",
      },
      {
        question: "Does this test headers on every page?",
        answer:
          "No. It checks the homepage response after redirects. Pages served by a different app, API or CDN rule can send different headers; a MyPentest scan crawls and checks every page it finds.",
      },
    ],
    guides: [
      {
        path: "/blog/security-headers-complete-implementation-guide",
        label: "Security Headers Complete Implementation Guide",
        badge: "Blog guide",
        description: "Step-by-step CSP, HSTS, X-Frame-Options, and Permissions-Policy examples for modern web stacks.",
      },
      {
        path: "/blog/secure-cookie-attributes-and-http-security-headers",
        label: "Secure Cookie Attributes & HTTP Security Headers",
        badge: "Blog guide",
        description: "Pair Secure, HttpOnly, SameSite, and __Host- cookies with strict response headers.",
      },
      {
        path: "/guides/secure-cookie-attribute-review",
        label: "Review Secure, HttpOnly & SameSite Cookie Flags",
        badge: "Guide",
        description: "Audit session cookie flags in browser responses and reverse proxies.",
      },
      {
        path: "/guides/security-header-testing",
        label: "How to Test HTTP Security Headers Across Routes",
        badge: "Guide",
        description: "Verify HTML, API, and error responses so missing headers do not slip through.",
      },
      {
        path: "/website-security-checklist",
        label: "Website Security Checklist",
        badge: "Checklist",
        description: "Full pre-release hardening checklist for headers, TLS, auth, and monitoring.",
      },
      {
        path: "/free-tools",
        label: "All Free Cybersecurity Tools",
        badge: "Hub",
        description: "Explore BugSnaps' SSL, SPF/DMARC, phishing URL, and email breach tools.",
      },
    ],
    related: [{ path: "/free-website-security-check", label: "Full free website security check" }, ...SHARED_RELATED],
  },
  {
    path: "/spf-dmarc-checker",
    title: "SPF & DMARC Checker - Free Email Spoofing Test",
    description:
      "Free SPF, DKIM, and DMARC checker. Spot email spoofing risks, SPF lookup-limit errors, and softfail policies with ready-to-publish DNS.",
    eyebrow: "Free tool · email security",
    h1: "SPF and DMARC checker",
    lead:
      "Find out whether someone could send email pretending to be your company. We read your SPF, DMARC, DKIM, MTA-STS and TLS-RPT records and tell you exactly what to publish.",
    focus: "email",
    summary:
      "Check whether a domain has SPF and DMARC records, which make it harder for other people to send email in its name. SPF lists who may send. DMARC says what to do with mail that fails: nothing, the spam folder or reject. The check reads public DNS only, is free and needs no sign-up.",
    totalTime: "PT1M",
    checks: [
      { name: "SPF record", why: "Missing, duplicated, +all, ?all, ~all, or over the 10-lookup limit." },
      { name: "DMARC policy", why: "Missing, p=none, partial pct, no reporting address, or weaker subdomain policy." },
      { name: "DKIM", why: "Keys at the common selectors used by Google, Microsoft and major senders." },
      { name: "MTA-STS and TLS-RPT", why: "Whether mail to you can be downgraded to plain text." },
      { name: "Null MX", why: "Domains that send no mail should say so." },
    ],
    steps: [
      { title: "Enter your domain", text: "Use the domain in your email address, for example yourcompany.com." },
      { title: "See your spoofing risk", text: "No SPF or no DMARC means forged mail from your domain can reach inboxes." },
      { title: "Publish the fix", text: "Start DMARC at p=none with a report address, then move to p=reject once reports look clean." },
    ],
    sample: {
      domain: "example.com",
      grade: "C",
      score: 69,
      summary: "1 high, 1 medium, 1 low issue · 5 checks passed",
      findings: [
        {
          severity: "high",
          title: "DMARC policy is missing for example.com",
          evidence: "_dmarc.example.com TXT: NXDOMAIN / no DMARC record found",
          remediation: "Publish a _dmarc TXT record starting with p=none and an aggregate report mailbox, then enforce p=quarantine or p=reject.",
        },
        {
          severity: "medium",
          title: "SPF ends with softfail (~all) instead of fail (-all)",
          evidence: "example.com TXT: v=spf1 include:_spf.google.com ~all",
          remediation: "Once all authorized senders and DKIM signing are confirmed, tighten ~all to -all.",
        },
        {
          severity: "low",
          title: "MTA-STS policy not published",
          evidence: "_mta-sts.example.com TXT: no record found",
          remediation: "Publish MTA-STS and TLS-RPT records to prevent opportunistic SMTP downgrade attacks.",
        },
      ],
      passes: [
        "Single valid SPF record with 3 of 10 DNS lookups used",
        "DKIM public key found at selector google._domainkey",
        "MX records resolve cleanly without dangling targets",
      ],
      remediationSnippet: {
        label: "Copy-ready SPF, DMARC & TLS-RPT DNS TXT records",
        language: "DNS TXT",
        code: `; 1. DMARC starter record (add at host _dmarc):
_dmarc.example.com.  IN  TXT  "v=DMARC1; p=none; rua=mailto:dmarc-reports@example.com; adkim=s; aspf=s;"

; 2. Enforced DMARC after verifying reports:
_dmarc.example.com.  IN  TXT  "v=DMARC1; p=reject; rua=mailto:dmarc-reports@example.com; adkim=s; aspf=s;"

; 3. TLS-RPT for SMTP transport failure reports:
_smtp._tls.example.com.  IN  TXT  "v=TLSRPTv1; rua=mailto:tls-reports@example.com"`,
        note: "Never publish two separate v=spf1 TXT records on the same domain—combine all includes into one record under 10 DNS lookups.",
      },
    },
    positioning: {
      heading: "Domain authentication vs active phishing & app security",
      summary:
        "DNS email records stop external domain spoofing, while PhishLens, Email Breach Check, and MyPentest cover lookalike links, credential leaks, and web-app security.",
      points: [
        {
          title: "Full email authentication stack",
          detail:
            "Evaluates SPF lookup counts, multiple-record errors, DMARC alignment/enforcement, common DKIM selectors, MTA-STS, TLS-RPT, and null MX records together.",
        },
        {
          title: "Stops exact-domain spoofing, not lookalikes",
          detail:
            "DMARC protects your exact domain from unauthorized senders, but attackers still register lookalike domains. Pair DNS hygiene with PhishLens URL inspection and staff reporting playbooks.",
        },
        {
          title: "Check credentials and web apps next",
          detail:
            "Run Email Breach Check to see if company addresses appeared in past leaks, or run MyPentest to verify your web portals and password-reset flows.",
        },
      ],
    },
    faqs: [
      {
        question: "What is the difference between SPF, DKIM and DMARC?",
        answer:
          "SPF lists the servers allowed to send your mail. DKIM signs each message so it can't be altered. DMARC tells receivers what to do when a message fails those checks - and sends you reports. You need all three.",
      },
      {
        question: "Why does my SPF say too many DNS lookups?",
        answer:
          "SPF allows at most ten DNS-querying terms (include, a, mx, ptr, exists, redirect). Each vendor include adds more. Past ten, receivers return a permanent error and ignore your SPF completely. Remove unused includes or flatten them.",
      },
      {
        question: "Is p=none DMARC enough?",
        answer:
          "No. p=none only collects reports; spoofed mail is still delivered. It is the right first step, but plan to move to p=quarantine and then p=reject.",
      },
      {
        question: "The checker found no DKIM. Does that mean I have none?",
        answer:
          "Not always. DKIM selectors can't be listed - we try the common ones. If you use a custom selector, look at the DKIM-Signature header of an email you sent to confirm.",
      },
    ],
    guides: [
      {
        path: "/guides/spf-record-interpretation",
        label: "Interpret SPF Records & Lookup Limits",
        badge: "Guide",
        description: "Understand SPF mechanisms, 10-lookup limits, and why multiple SPF TXT records break delivery.",
      },
      {
        path: "/guides/dmarc-policy-investigation",
        label: "Review DMARC Policy & Alignment Safely",
        badge: "Guide",
        description: "Move safely from p=none monitoring to p=quarantine and p=reject using alignment reports.",
      },
      {
        path: "/guides/phishing-email-evidence-preservation",
        label: "Preserve Phishing Email Evidence & Headers",
        badge: "Guide",
        description: "Capture raw email headers and Authentication-Results for incident triage.",
      },
      {
        path: "/email-breach-check",
        label: "Email Breach Check",
        badge: "Free tool",
        description: "See whether an email address appeared in public data breaches and get remediation steps.",
      },
      {
        path: "/phishing-detector",
        label: "PhishLens Link Checker",
        badge: "Free tool",
        description: "Inspect suspicious links locally in your browser without visiting the destination.",
      },
      {
        path: "/free-tools",
        label: "All Free Cybersecurity Tools",
        badge: "Hub",
        description: "Explore all free BugSnaps perimeter, email, and link safety checkers.",
      },
    ],
    related: [
      { path: "/free-website-security-check", label: "Full free website security check" },
      { path: "/phishing-detector", label: "PhishLens: check a suspicious link" },
      ...SHARED_RELATED,
    ],
  },
  {
    path: "/ssl-certificate-checker",
    title: "SSL Certificate Checker - Expiry, Trust & HTTPS Test",
    description:
      "Free SSL/TLS certificate checker. Verify chain trust, expiry date, issuer, HTTPS redirects, HSTS, and DNS CAA records in seconds.",
    eyebrow: "Free tool · TLS / SSL",
    h1: "SSL certificate checker",
    lead:
      "Check that your certificate is trusted, see how many days it has left, and confirm visitors are always sent to HTTPS. We also check CAA records and list the hostnames your certificates reveal.",
    focus: "website",
    summary:
      "Check when a website’s SSL certificate expires, whether browsers trust it, and whether visitors on HTTP are sent to HTTPS. If it has expired, renew it with whoever issued it, or turn on automatic renewal with your host. The check is free and needs no sign-up.",
    totalTime: "PT1M",
    checks: [
      { name: "Trust", why: "Does the certificate chain to a public root and match the hostname?" },
      { name: "Expiry", why: "Days left; under 14 days is flagged as urgent." },
      { name: "Issuer and protocol", why: "Which CA issued it and the TLS version negotiated." },
      { name: "HTTP to HTTPS redirect", why: "Plain-HTTP visits should be upgraded." },
      { name: "HSTS", why: "Tells browsers to never use HTTP for your site." },
      { name: "CAA records", why: "Which certificate authorities may issue for your domain." },
      { name: "Certificate Transparency", why: "Every hostname in your public certificates, including wildcards." },
    ],
    steps: [
      { title: "Enter your domain", text: "We connect once over HTTPS and read the certificate the server presents." },
      { title: "Check the dates", text: "See the expiry date and whether renewal looks like it has stopped." },
      { title: "Lock it down", text: "Add HSTS and a CAA record so only your CA can issue certificates." },
    ],
    sample: {
      domain: "example.com",
      grade: "B",
      score: 89,
      summary: "1 medium, 1 low issue · 9 checks passed",
      findings: [
        {
          severity: "medium",
          title: "HTTP to HTTPS redirect is missing on bare port 80",
          evidence: "GET http://example.com -> HTTP/1.1 200 OK (served without 301/308 redirect to HTTPS)",
          remediation: "Configure a permanent 301/308 redirect from http:// to https:// and pair it with HSTS.",
        },
        {
          severity: "low",
          title: "No DNS CAA record found for example.com",
          evidence: "example.com CAA: 0 records",
          remediation: "Publish a CAA record listing your certificate authority (for example letsencrypt.org or pki.goog).",
        },
      ],
      passes: [
        "Certificate chain trusted by public root store (TLS 1.3)",
        "Valid for 72 days (SAN includes example.com and www.example.com)",
        "Certificate Transparency logs show no unexpected wildcard domains",
      ],
      remediationSnippet: {
        label: "Copy-ready HTTPS redirect, HSTS & DNS CAA config",
        language: "nginx / DNS",
        code: `server {
    listen 80;
    server_name example.com www.example.com;
    return 301 https://$host$request_uri;
}

# Inside your 443 server block:
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

; DNS CAA record (adjust CA domain to match your issuer):
example.com.  IN  CAA  0 issue "letsencrypt.org"`,
        note: "Verify all subdomains serve valid HTTPS before adding includeSubDomains or preload to HSTS.",
      },
    },
    positioning: {
      heading: "Instant ~5s TLS check vs deep cipher sweeps & app pentesting",
      summary:
        "Deep cryptographic testers like Qualys SSL Labs run 60–120 second cipher-suite handshakes. BugSnaps gives you instant ~5-second certificate, redirect, HSTS, CAA, and CT-log checks—plus a 1-click path to test the web app behind TLS.",
      points: [
        {
          title: "Instant expiry, chain, redirect & CAA verdict",
          detail:
            "Built for fast operational verification: confirms root trust, remaining days, HTTP-to-HTTPS redirect, HSTS max-age, DNS CAA restrictions, and Certificate Transparency hostnames in seconds.",
        },
        {
          title: "Complementary to deep cipher-suite sweeps",
          detail:
            "Use SSL Labs when you need an exhaustive legacy-cipher and protocol compatibility matrix; use this tool when you want immediate renewal, redirect, header, and DNS posture checks.",
        },
        {
          title: "TLS encrypts transport—MyPentest tests the app",
          detail:
            "A valid TLS 1.3 certificate does not stop broken logins, BOLA/IDOR, or SQL injection. Run MyPentest on your verified domain to test the application layer over HTTPS.",
        },
      ],
    },
    faqs: [
      {
        question: "How do I check when my SSL certificate expires?",
        answer:
          "Enter your domain above. The result shows the certificate's expiry date and days left. In a browser you can also click the padlock and open the certificate details.",
      },
      {
        question: "Why is my SSL certificate not trusted?",
        answer:
          "Common causes are a self-signed certificate, a missing intermediate certificate in the chain, an expired certificate, or a certificate issued for a different hostname (for example www but not the bare domain).",
      },
      {
        question: "What is a CAA record?",
        answer:
          "A DNS record that names the certificate authorities allowed to issue certificates for your domain. Without one, any public CA may issue, which widens the damage from a mis-issued certificate.",
      },
      {
        question: "Is SSL the same as TLS?",
        answer:
          "TLS is the modern version of SSL. People still say SSL certificate, but every current site uses TLS 1.2 or 1.3.",
      },
    ],
    guides: [
      {
        path: "/guides/tls-certificate-inventory-review",
        label: "TLS Certificate Inventory & Renewal Review",
        badge: "Guide",
        description: "Map public endpoints to certificate issuers, SANs, and automated renewal owners.",
      },
      {
        path: "/guides/public-certificate-name-observation",
        label: "Interpret Public Certificate Transparency Hostnames",
        badge: "Guide",
        description: "Understand what CT logs reveal about subdomains and how to triage unexpected entries.",
      },
      {
        path: "/blog/security-headers-complete-implementation-guide",
        label: "Security Headers Complete Implementation Guide",
        badge: "Blog guide",
        description: "Pair HTTPS redirects and TLS with HSTS, CSP, and secure cookie defaults.",
      },
      {
        path: "/website-security-checklist",
        label: "Website Security Checklist",
        badge: "Checklist",
        description: "Pre-launch checks covering TLS, headers, authentication, and monitoring.",
      },
      {
        path: "/free-tools",
        label: "All Free Cybersecurity Tools",
        badge: "Hub",
        description: "Browse all free BugSnaps website, header, email DNS, phishing, and breach checkers.",
      },
      {
        path: "/mypentest",
        label: "MyPentest Automated Web & API Pentesting",
        badge: "Active DAST",
        description: "Test the application behind HTTPS for broken authentication, BOLA, and injection.",
      },
    ],
    related: [{ path: "/free-website-security-check", label: "Full free website security check" }, ...SHARED_RELATED],
  },
];

export function toolPage(path: string): ToolPage {
  const page = TOOL_PAGES.find((p) => p.path === path);
  if (!page) throw new Error(`Unknown tool page ${path}`);
  return page;
}
