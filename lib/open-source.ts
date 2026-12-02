export type OpenSourceProductId = "endpointradar" | "phishlens" | "myrecon" | "mypentest";
export type OpenSourceEdition = "Open-Source EDR" | "Community Edition";

export interface OpenSourceProject {
  id: string;
  productId: OpenSourceProductId;
  name: string;
  edition: OpenSourceEdition;
  license: "Apache-2.0";
  language: string;
  tagline: string;
  summary: string;
  localPath: string;
  productHref: string;
  docsHref: "/open-source" | "/community";
  installCommand: string;
  runCommand: string;
  testCommand: string;
  capabilities: string[];
  limitations: string[];
}

export interface CommunityTrack {
  id: string;
  title: string;
  description: string;
  targetPath: string;
  href: string;
  actionLabel: string;
}

export const OPEN_SOURCE_LICENSE = {
  spdx: "Apache-2.0",
  name: "Apache License, Version 2.0",
  file: "LICENSE",
  copyright: "Copyright 2026 BugSnaps (Aryan Walia)",
} as const;

export const OPEN_SOURCE_ROUTES = {
  openSource: "/open-source",
  community: "/community",
} as const;

export const OPEN_SOURCE_PROJECTS: OpenSourceProject[] = [
  {
    id: "endpointradar-edr",
    productId: "endpointradar",
    name: "EndpointRadar EDR",
    edition: "Open-Source EDR",
    license: "Apache-2.0",
    language: "Python 3.9+ (stdlib only, optional psutil)",
    tagline: "Local endpoint detection, socket posture, persistence audit, FIM, and host telemetry.",
    summary:
      "Cross-platform Python EDR telemetry and posture package built with zero mandatory third-party dependencies. Inspects running processes against LOLBin rules, maps listening sockets to PIDs, audits startup persistence, checks SHA-256 file integrity baselines, and exports JSON compatible with the EndpointRadar browser workspace as well as SARIF 2.1.0.",
    localPath: "open-source/endpointradar-edr",
    productHref: "/endpointradar",
    docsHref: "/open-source",
    installCommand: "python -m unittest discover -s open-source/endpointradar-edr/tests -v",
    runCommand: "python open-source/endpointradar-edr/src/endpointradar_edr scan --format json --no-save --quiet --output scan.json",
    testCommand: "python -m unittest discover -s open-source/endpointradar-edr/tests -v",
    capabilities: [
      "Deterministic LOLBin & suspicious command-line rules mapped to MITRE ATT&CK IDs",
      "Listening TCP/UDP socket enumeration with loopback vs. wildcard bind classification",
      "Startup & scheduled persistence audit across Windows Registry, Startup folders, cron, and LaunchAgents",
      "SHA-256 File Integrity Monitoring baseline creation (fim init) and drift verification (fim check)",
      "Windows Defender, Tamper Protection, Firewall, patch age, Secure Boot, and drive encryption posture",
      "EndpointRadar workspace JSON and SARIF 2.1.0 export formats",
    ],
    limitations: [
      "Point-in-time local collection rather than a kernel-mode continuous driver",
      "Standard-user execution may limit command-line visibility on elevated processes or BitLocker status, reported explicitly as unknown with warnings",
    ],
  },
  {
    id: "phishlens-community",
    productId: "phishlens",
    name: "PhishLens Community CLI",
    edition: "Community Edition",
    license: "Apache-2.0",
    language: "Python 3.9+ (stdlib only)",
    tagline: "Offline phishing URL lexical inspection and RFC 5322 email header analyzer.",
    summary:
      "Local command-line port of PhishLens URL inspection heuristics paired with offline .eml header authentication checks. Refangs hxxp/bracketed-dot IOCs, decodes RFC 3492 Punycode labels, detects cross-script homoglyphs and brand lookalikes, and checks SPF, DKIM, DMARC, From, Reply-To, and Return-Path alignment without contacting remote hosts.",
    localPath: "open-source/community-tools/phishlens-cli",
    productHref: "/phishing-detector",
    docsHref: "/community",
    installCommand: "python -m unittest discover -s open-source/community-tools/phishlens-cli/tests -v",
    runCommand: 'python open-source/community-tools/phishlens-cli/src/phishlens_community inspect-url "hxxps://paypa1[.]com@evil.example/login" --format json',
    testCommand: "python -m unittest discover -s open-source/community-tools/phishlens-cli/tests -v",
    capabilities: [
      "Refangs hxxp(s) and [.] / (.) IOC notation locally",
      "RFC 3492 Punycode decoder and cross-script homoglyph brand checks",
      "Nested redirect parameter extraction and userinfo credential-trap detection",
      "Offline RFC 5322 .eml header parser for Authentication-Results and Return-Path / Reply-To mismatches",
    ],
    limitations: [
      "Lexical and header-evidence inspection only; never connects to submitted URLs or inspects remote page content",
    ],
  },
  {
    id: "myrecon-community",
    productId: "myrecon",
    name: "MyRecon Community CLI",
    edition: "Community Edition",
    license: "Apache-2.0",
    language: "Python 3.9+ (stdlib only)",
    tagline: "Authorized scope guard, TLS certificate inspector, HTTP header grader, and DNS helper.",
    summary:
      "Lightweight Python utility for keeping reconnaissance bounded to approved domains and CIDR ranges while inspecting TLS certificates, passive HTTP security headers, Content-Security-Policy directives, cookie flags, and DNS records.",
    localPath: "open-source/community-tools/myrecon-cli",
    productHref: "/myrecon",
    docsHref: "/community",
    installCommand: "python -m unittest discover -s open-source/community-tools/myrecon-cli/tests -v",
    runCommand: "python open-source/community-tools/myrecon-cli/src/myrecon_community check-scope --target https://app.example.com --allow example.com",
    testCommand: "python -m unittest discover -s open-source/community-tools/myrecon-cli/tests -v",
    capabilities: [
      "Domain allowlist, CIDR validation, and private/loopback IP blocking by default",
      "TLS handshake and X.509 certificate expiry, SAN, and protocol inspection",
      "Passive HTTP security header and CSP directive grading (HSTS, CSP, XFO, XCTO, cookies)",
      "Local socket resolution and optional Cloudflare DNS-over-HTTPS JSON parsing",
    ],
    limitations: [
      "Designed for passive configuration and scope checks on authorized targets; not a full OSINT aggregator",
    ],
  },
  {
    id: "mypentest-community",
    productId: "mypentest",
    name: "MyPentest Community Helper",
    edition: "Community Edition",
    license: "Apache-2.0",
    language: "Node.js 20+ ESM (zero external npm deps)",
    tagline: "Local scope validator, exported JSON/SARIF report gate, and HMAC webhook verifier.",
    summary:
      "Zero-dependency Node ESM helper for teams working with exported MyPentest JSON or SARIF 2.1.0 report files locally. Evaluates severity and confidence thresholds, validates authorized target scope rules, and verifies HMAC-SHA256 webhook signatures with replay-window protection.",
    localPath: "open-source/community-tools/mypentest-community",
    productHref: "/mypentest",
    docsHref: "/community",
    installCommand: "node --test open-source/community-tools/mypentest-community/tests/*.test.mjs",
    runCommand:
      "node open-source/community-tools/mypentest-community/src/cli.mjs gate --report lib/mypentest/example-report.json --max-high 999 --max-critical 999",
    testCommand: "node --test open-source/community-tools/mypentest-community/tests/*.test.mjs",
    capabilities: [
      "Parses exported MyPentest JSON reports and SARIF 2.1.0 artifacts locally",
      "Applies configurable max-critical, max-high, and minimum-confidence threshold gates",
      "Validates target URLs against domain allowlists, path exclusions, and private-IP guards",
      "Constant-time HMAC-SHA256 webhook signature and timestamp replay-window verification",
    ],
    limitations: [
      "Operates locally on exported MyPentest JSON/SARIF files and payloads; does not run hosted scans directly",
    ],
  },
];

export const COMMUNITY_TRACKS: CommunityTrack[] = [
  {
    id: "detection-rules",
    title: "EDR & phishing detection rules",
    description:
      "Propose new MITRE ATT&CK-mapped process, socket, or persistence rules in EndpointRadar EDR or lexical URL heuristics in PhishLens Community with paired unit test fixtures.",
    targetPath: "open-source/endpointradar-edr/src/endpointradar_edr/rules.py",
    href: "/open-source",
    actionLabel: "Inspect open-source packages",
  },
  {
    id: "offline-fixtures",
    title: "Offline parsers & test fixtures",
    description:
      "Contribute deterministic parser test cases for Windows/Linux/macOS telemetry, RFC 5322 email samples, or SARIF 2.1.0 threshold gates without adding external dependencies.",
    targetPath: "open-source/community-tools/CONTRIBUTING.md",
    href: "/guides",
    actionLabel: "Read defensive guides",
  },
  {
    id: "security-guides",
    title: "Evidence-first documentation",
    description:
      "Help refine local CLI examples, scope boundaries, and remediation checklists so teams understand what each check verifies and where privileges or scope limits apply.",
    targetPath: "README.md",
    href: "/products",
    actionLabel: "Explore all BugSnaps tools",
  },
  {
    id: "responsible-disclosure",
    title: "Responsible vulnerability disclosure",
    description:
      "Report security issues in BugSnaps tools or local packages privately with reproduction steps and minimal evidence so issues can be verified and patched safely.",
    targetPath: "open-source/community-tools/SECURITY.md",
    href: "/responsible-disclosure",
    actionLabel: "View disclosure policy",
  },
];

export function getOpenSourceProject(id: string): OpenSourceProject | undefined {
  return OPEN_SOURCE_PROJECTS.find((project) => project.id === id);
}

export function getOpenSourceByProduct(productId: OpenSourceProductId): OpenSourceProject[] {
  return OPEN_SOURCE_PROJECTS.filter((project) => project.productId === productId);
}
