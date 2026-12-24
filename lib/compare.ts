/*
 * Category comparison pages: kinds of testing, not named products. We state
 * facts about MyPentest and BugSnaps engagements and describe what categories
 * *typically* do. Named-competitor pages live in lib/competitors.ts, and only
 * with sourced, dated facts.
 */

export type ColumnId = "scanner" | "mypentest" | "manual" | "bugsnaps";

export const COLUMNS: Record<ColumnId, { name: string; note: string }> = {
  scanner: { name: "Vulnerability scanner", note: "Typical; varies by tool" },
  mypentest: { name: "MyPentest", note: "BugSnaps' automated pentest" },
  manual: { name: "Traditional manual pentest", note: "Typical engagement" },
  bugsnaps: { name: "BugSnaps engagement", note: "Expert-led, with MyPentest between tests" },
};

export interface Row {
  dimension: string;
  values: Record<ColumnId, string>;
}

export const ROWS: Row[] = [
  {
    dimension: "Attack-surface discovery",
    values: {
      scanner: "Often limited to the URLs or hosts you list; some crawl.",
      mypentest: "Crawls the app, reads JavaScript for hidden endpoints, finds OpenAPI, GraphQL and login surfaces.",
      manual: "Manual mapping by the tester within the agreed scope.",
      bugsnaps: "Manual mapping plus reconnaissance, including forgotten subdomains and exposed services.",
    },
  },
  {
    dimension: "How findings are validated",
    values: {
      scanner: "Mostly signature and version matching; false positives are common.",
      mypentest: "Differential probes (baseline vs. probe vs. control), reproduce-before-report for access control, a confidence level on every finding.",
      manual: "Verified by a person.",
      bugsnaps: "Verified by a person, with reproduction steps for each finding.",
    },
  },
  {
    dimension: "Exploitation",
    values: {
      scanner: "Usually none.",
      mypentest: "None, by design: harmless canary inputs and read-only access checks. Nothing is changed or deleted.",
      manual: "Controlled exploitation within the rules of engagement.",
      bugsnaps: "Controlled, non-destructive exploitation agreed in writing.",
    },
  },
  {
    dimension: "Signed-in (authenticated) testing",
    values: {
      scanner: "Varies; often needs manual session setup.",
      mypentest: "Signs in as test accounts you supply and checks one user can't reach another's data.",
      manual: "Yes, across the roles in scope.",
      bugsnaps: "Yes, with an authorization matrix across every role.",
    },
  },
  {
    dimension: "API testing",
    values: {
      scanner: "Varies by tool.",
      mypentest: "Tests discovered REST and GraphQL endpoints, including object-level access with test accounts.",
      manual: "Usually in scope when requested.",
      bugsnaps: "Dedicated API testing mapped to the OWASP API Top 10.",
    },
  },
  {
    dimension: "Business-logic flaws",
    values: {
      scanner: "Not detected.",
      mypentest: "Flags tampering surfaces (e.g. client-controlled prices or roles) as leads - it can't judge intent.",
      manual: "Yes - this is where human testers earn their keep.",
      bugsnaps: "Yes, including chained attack paths.",
    },
  },
  {
    dimension: "Reporting",
    values: {
      scanner: "Long lists, often with generic advice.",
      mypentest: "Grouped findings with CVSS 3.1, confidence, evidence, fixes, attack paths and a remediation plan. PDF, HTML, Markdown, JSON, SARIF.",
      manual: "A written report, commonly delivered after testing ends.",
      bugsnaps: "Technical report plus executive summary for customers and auditors, and a walkthrough call.",
    },
  },
  {
    dimension: "Repeat testing",
    values: {
      scanner: "Easy to re-run.",
      mypentest: "Re-run any time; keep the file or DNS record in place and re-verification takes seconds.",
      manual: "Point in time; retests are often extra.",
      bugsnaps: "Retesting of fixes included; MyPentest covers the time between engagements.",
    },
  },
  {
    dimension: "Speed",
    values: {
      scanner: "Minutes to hours.",
      mypentest: "Minutes to an hour for a typical small app.",
      manual: "Days to weeks, plus scheduling.",
      bugsnaps: "Typically 5-12 testing days, scoped up front.",
    },
  },
  {
    dimension: "Cost model",
    values: {
      scanner: "Subscription or per-asset licence.",
      mypentest: "1 free scan (200 targets); 2 full scans for ₹499 / US$4.99, paid once; or ₹999 / US$9.99 a month for 10 scans after a 3-day free trial.",
      manual: "Per engagement.",
      bugsnaps: "Fixed quote per scope, in writing before work starts.",
    },
  },
  {
    dimension: "What it can test",
    values: {
      scanner: "Depends on the product: web, network, containers, cloud.",
      mypentest: "Web applications and their APIs on domains you verify.",
      manual: "Whatever is in scope.",
      bugsnaps: "Web apps, APIs, networks, cloud configuration and code.",
    },
  },
  {
    dimension: "Developer workflow",
    values: {
      scanner: "Varies; many integrate with CI.",
      mypentest: "SARIF export for code-scanning tools, Markdown per finding for tickets, severity-based fix windows.",
      manual: "Report handed over at the end.",
      bugsnaps: "Critical issues raised the same day; fix support available.",
    },
  },
];

export interface CompareFaq {
  question: string;
  answer: string;
}

export interface ComparePage {
  slug: string;
  path: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  lead: string;
  columns: ColumnId[];
  sections: { heading: string; paragraphs: string[] }[];
  verdict: { title: string; body: string }[];
  faqs?: CompareFaq[];
}

export type ComparePageData = ComparePage;

export const comparePages: ComparePage[] = [
  {
    slug: "mypentest-vs-vulnerability-scanners",
    path: "/compare/mypentest-vs-vulnerability-scanners",
    metaTitle: "MyPentest vs Vulnerability Scanners",
    metaDescription:
      "How automated pentesting differs from a vulnerability scanner: discovery, differential validation, signed-in access checks, and reporting.",
    h1: "MyPentest vs vulnerability scanners.",
    lead:
      "Both are automated. The difference is what happens between sending a request and calling something a vulnerability.",
    columns: ["scanner", "mypentest"],
    sections: [
      {
        heading: "Scanners match; MyPentest tests",
        paragraphs: [
          "A typical vulnerability scanner compares what it sees - a version string, a header, a response pattern - against a database of known issues. That's fast and useful for known CVEs, and it's also where most false positives come from.",
          "MyPentest maps the application first and then tests the surface it found. Injection checks compare a baseline, a probe and a control response before reporting; access-control checks sign in as two of your test accounts and confirm one can read the other's record - twice - before calling it a finding.",
        ],
      },
      {
        heading: "Where a scanner is still the right tool",
        paragraphs: [
          "If you need to inventory patch levels across hundreds of hosts, containers or cloud resources, a dedicated vulnerability scanner does that and MyPentest does not: MyPentest tests web applications and their APIs on domains you verify.",
        ],
      },
    ],
    verdict: [
      { title: "Choose a scanner", body: "for broad, continuous inventory of known vulnerabilities across infrastructure." },
      { title: "Choose MyPentest", body: "to find and confirm exploitable weaknesses in a web app and its API - access control, injection, secrets, sessions - with evidence." },
    ],
    faqs: [
      {
        question: "How does MyPentest reduce false positives compared with a signature scanner?",
        answer:
          "MyPentest maps the application first, runs differential baseline, probe, and control comparisons on injection checks, and verifies cross-account read access twice before reporting a finding. Each finding carries a confidence level and reproduction evidence so your team can triage faster.",
      },
      {
        question: "Does MyPentest replace an infrastructure vulnerability scanner?",
        answer:
          "No. Infrastructure scanners inventory patch levels across servers, containers, and cloud hosts. MyPentest focuses on verified web applications and their REST or GraphQL APIs, including authenticated object-level access checks.",
      },
      {
        question: "What does it cost to test MyPentest against a vulnerability scanner?",
        answer:
          "Every account includes 1 free scan up to 200 targets with medium and low findings shown in full, no credit card required. You can then pay once for 2 full scans with all severities (₹499 / US$4.99), or take MyPentest Monthly: a 3-day free trial, then ₹999 / US$9.99 a month for 10 scans.",
      },
    ],
  },
  {
    slug: "bugsnaps-vs-traditional-pentest",
    path: "/compare/bugsnaps-vs-traditional-pentest",
    metaTitle: "BugSnaps vs a Traditional Penetration Test",
    metaDescription:
      "BugSnaps vs traditional point-in-time pentests: automated coverage between engagements, fixed quotes, included retesting, and engineer reports.",
    h1: "BugSnaps vs a traditional penetration test.",
    lead:
      "A traditional pentest is a snapshot: accurate on the day, then out of date with your next release. We pair expert testing with automation that keeps running.",
    columns: ["manual", "bugsnaps"],
    sections: [
      {
        heading: "The gap between tests",
        paragraphs: [
          "Most organisations test once or twice a year, and ship many times in between. Every release in that gap is untested. Start with 1 free MyPentest scan per account, then 2 full scans for ₹499 / US$4.99 or MyPentest Monthly (3-day free trial, then ₹999 / US$9.99 a month for 10 scans) to catch regressions between engagements so manual testing focuses on what only a person finds.",
        ],
      },
      {
        heading: "What stays the same",
        paragraphs: [
          "The core of a good penetration test doesn't change: a scoped, human-led attempt to break the system, with controlled exploitation, clear rules of engagement and a report you can act on. BugSnaps engagements are exactly that.",
        ],
      },
    ],
    verdict: [
      { title: "A traditional pentest", body: "gives you an expert snapshot, commonly once a year." },
      { title: "BugSnaps", body: "gives you the expert test, retesting of fixes, and automated coverage for the months in between." },
    ],
    faqs: [
      {
        question: "Why pair MyPentest with a manual penetration test?",
        answer:
          "A traditional pentest captures your application at one point in time, while releases ship every week. Running MyPentest between engagements catches regressions in headers, endpoints, secrets, and access control so human testers can focus on business logic and chained risks.",
      },
      {
        question: "Is retesting included in a BugSnaps manual penetration test?",
        answer:
          "Yes. BugSnaps expert-led engagements include fixed scoping quotes in writing before testing starts, retesting of fixes, a technical report with an executive summary, and a walkthrough call.",
      },
      {
        question: "Can automated MyPentest scans replace a manual pentest for compliance or launches?",
        answer:
          "No. Automation cannot judge business intent, payment abuse, or complex multi-step workflows. Use MyPentest for frequent release checks and schedule a scoped manual engagement when you handle sensitive data or need auditor-facing deliverables.",
      },
    ],
  },
  {
    slug: "automated-vs-manual-penetration-testing",
    path: "/compare/automated-vs-manual-penetration-testing",
    metaTitle: "Automated vs Manual Penetration Testing",
    metaDescription:
      "Automated vs manual penetration testing: what each finds, what each misses, how long each takes, and how to combine them in practice.",
    h1: "Automated vs manual penetration testing.",
    lead:
      "They're not competitors. Automation gives you coverage and frequency; people give you judgement. Here's where each one wins.",
    columns: ["mypentest", "bugsnaps"],
    sections: [
      {
        heading: "What automation does well",
        paragraphs: [
          "Automated testing is consistent, fast and cheap to repeat. It's very good at finding exposed secrets and files, misconfigurations, missing controls, known vulnerable components, many injection flaws, and - when it can sign in as test accounts - broken object-level access control.",
        ],
      },
      {
        heading: "What needs a person",
        paragraphs: [
          "Business logic: whether a discount can be applied twice, whether a refund can exceed the payment, whether a workflow step can be skipped. Chaining several low-severity issues into a serious one. Judging which data actually matters to your company. These need a tester who understands what the application is for.",
        ],
      },
      {
        heading: "How to combine them",
        paragraphs: [
          "Run automated testing on every release and fix what it finds. Schedule a manual test before major launches, for compliance, or when you handle payments or sensitive data - and let the testers spend their time on the parts automation can't reach.",
        ],
      },
    ],
    verdict: [
      { title: "Automated (MyPentest)", body: "every release, in minutes, starting free." },
      { title: "Manual (BugSnaps engagement)", body: "before launches, for compliance, and for business logic." },
    ],
    faqs: [
      {
        question: "Which vulnerabilities are better suited to automated testing?",
        answer:
          "Automated testing is effective and repeatable for exposed secrets and configuration files, missing security headers, known vulnerable components, injection indicators, and authenticated object-level access checks when test accounts are provided.",
      },
      {
        question: "What vulnerabilities still require a human penetration tester?",
        answer:
          "Business-logic flaws—such as skipping workflow steps, abusing discounts or refunds, or chaining multiple low-severity behaviors into a high-impact path—require a person who understands what the application is built to do.",
      },
      {
        question: "How often should teams run automated vs manual penetration testing?",
        answer:
          "Run automated testing on new releases or major changes—MyPentest Monthly includes 10 scans a month after a 3-day free trial—and schedule manual penetration testing before major launches, architecture changes, or formal customer security reviews.",
      },
    ],
  },
];

export function comparePage(slug: string): ComparePage {
  const page = comparePages.find((p) => p.slug === slug);
  if (!page) throw new Error(`Unknown comparison ${slug}`);
  return page;
}
