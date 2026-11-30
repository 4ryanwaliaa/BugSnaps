/**
 * The free instant-check tool pages. Each targets one search task ("check my
 * security headers", "check my DMARC") and runs the same passive check with
 * that group of results opened first. Every statement here must be true of
 * lib/domain-intel as it ships.
 */
import type { Category } from "@/lib/domain-intel/report";

export type ToolPage = {
  path: string;
  /** Under 60 characters including the brand suffix the layout adds. */
  title: string;
  description: string;
  eyebrow: string;
  h1: string;
  lead: string;
  focus?: Category;
  checks: { name: string; why: string }[];
  steps: { title: string; text: string }[];
  faqs: { question: string; answer: string }[];
  related: { path: string; label: string }[];
};

const SHARED_RELATED = [
  { path: "/mypentest", label: "MyPentest: full automated pentest" },
  { path: "/mypentest/example-report", label: "Example full pentest report" },
  { path: "/pricing", label: "Free scan and MyPentest plans" },
];

export const TOOL_PAGES: ToolPage[] = [
  {
    path: "/free-website-security-check",
    title: "Free Website Security Check - Instant, No Sign-up",
    description:
      "Check your website's security in seconds: TLS certificate, security headers, SPF, DMARC, DNSSEC and exposed hostnames. Free, passive and no account needed.",
    eyebrow: "Free tool · no sign-up",
    h1: "Free website security check",
    lead:
      "Type your domain and get a graded report in about ten seconds. We read only what any visitor can see - your DNS, email records, certificate and response headers - and explain each problem in plain words with the fix.",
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
      { title: "Go deeper for free", text: "The passive check can't see inside your app. Your first MyPentest scan tests logins, APIs and injection, free." },
    ],
    faqs: [
      {
        question: "Is this website security check really free?",
        answer:
          "Yes. The instant check is free with no sign-up and no limit beyond a few checks per minute to keep it fair. The deeper MyPentest scan has one free assessment per account (critical and high findings are counted; their details unlock with an optional paid pack).",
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
    related: SHARED_RELATED,
  },
  {
    path: "/security-headers-checker",
    title: "Security Headers Checker - Free HSTS, CSP & X-Frame Test",
    description:
      "Free security headers checker. Test HSTS, Content-Security-Policy, X-Frame-Options, nosniff, Referrer-Policy and cookie flags on any site, with the fix for each.",
    eyebrow: "Free tool · security headers",
    h1: "Security headers checker",
    lead:
      "See which HTTP security headers your site sends, which are missing, and the exact header line to add. The check also reads your TLS certificate, HTTPS redirect and cookie flags.",
    focus: "website",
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
    related: [{ path: "/free-website-security-check", label: "Full free website security check" }, ...SHARED_RELATED],
  },
  {
    path: "/spf-dmarc-checker",
    title: "SPF & DMARC Checker - Free Email Spoofing Test",
    description:
      "Free SPF, DKIM and DMARC checker. See if anyone can send email as your domain, find SPF lookup-limit and softfail problems, and get the record to publish.",
    eyebrow: "Free tool · email security",
    h1: "SPF and DMARC checker",
    lead:
      "Find out whether someone could send email pretending to be your company. We read your SPF, DMARC, DKIM, MTA-STS and TLS-RPT records and tell you exactly what to publish.",
    focus: "email",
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
      "Free SSL/TLS certificate checker. See if your certificate is trusted, when it expires, who issued it, whether HTTP redirects to HTTPS and if CAA limits issuance.",
    eyebrow: "Free tool · TLS / SSL",
    h1: "SSL certificate checker",
    lead:
      "Check that your certificate is trusted, see how many days it has left, and confirm visitors are always sent to HTTPS. We also check CAA records and list the hostnames your certificates reveal.",
    focus: "website",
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
    related: [{ path: "/free-website-security-check", label: "Full free website security check" }, ...SHARED_RELATED],
  },
];

export function toolPage(path: string): ToolPage {
  const page = TOOL_PAGES.find((p) => p.path === path);
  if (!page) throw new Error(`Unknown tool page ${path}`);
  return page;
}
