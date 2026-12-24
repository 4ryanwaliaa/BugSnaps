import { FREE_CHECKS_PER_MONTH, GUEST_CHECKS } from "@/lib/endpointradar/pc-check-limits";
import { absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

// Keep this directory selective. The XML sitemap provides the full URL inventory.
export function GET() {
  const body = [
    "# BugSnaps",
    "",
    "> BugSnaps builds automated web & API pentesting (MyPentest), phishing link inspection (PhishLens), open-source EndpointRadar (EDR), OSINT research (MyOSINT), and practical security guides.",
    "",
    "## Security tools & open source",
    `- [Free cybersecurity tools online](${absoluteUrl("/free-tools")}): Hub of 9 free defensive checks (Windows PCs, suspicious commands, Wi-Fi devices, website security, HTTP headers, SSL certificates, SPF & DMARC, phishing links, email breach exposure).`,
    `- [Windows PC check in the browser](${absoluteUrl("/endpointradar/scan")}): Run one read-only PowerShell line and paste the result to review running programs, open ports, startup items, antivirus and firewall. The result is read in the browser and never uploaded. ${GUEST_CHECKS} check without an account, ${FREE_CHECKS_PER_MONTH} a month with a free account.`,
    `- [Suspicious command checker](${absoluteUrl("/suspicious-command-checker")}): Paste a command a website or caller told you to run (ClickFix, fake CAPTCHA) and read in plain words what it would do. Free, no account.`,
    `- [Wi-Fi device checker](${absoluteUrl("/wifi-device-checker")}): Compare router client lists or Windows neighbor records in a browser with no account.`,
    `- [Small business cybersecurity tools](${absoluteUrl("/small-business-cybersecurity-tools")}): Free checklist and USD monthly cost calculator for US teams.`,
    `- [MyPentest automated penetration testing](${absoluteUrl("/mypentest")}): Flagship automated web and API penetration testing with DNS verification, 56 checks, and CVSS-scored evidence.`,
    `- [PhishLens phishing link checker](${absoluteUrl("/phishing-detector")}): Review URL structure and suspicious links locally without opening the destination. Optional external checks add domain context.`,
    `- [EndpointRadar (EDR) telemetry & Windows posture](${absoluteUrl("/endpointradar")}): Run open-source Python EDR telemetry (LOLBin rules, socket-to-PID mapping, persistence, SHA-256 FIM) and Windows firewall, antivirus, and update posture checks.`,
    `- [MyOSINT OSINT & digital footprint](${absoluteUrl("/myrecon")}): Explore public username leads, breach exposure, WHOIS, DNS, and IP context with MyOSINT on the web and MyRecon on Android.`,
    `- [Open-source security & EDR tooling](${absoluteUrl("/open-source")}): Apache-2.0 EndpointRadar EDR Python package and community CLI editions.`,
    `- [Security community editions](${absoluteUrl("/community")}): Local community editions and contribution tracks across all four BugSnaps tools.`,
    `- [Security solutions hub](${absoluteUrl("/solutions")}): Industry, role, compliance, and threat playbooks across MyPentest, PhishLens, EndpointRadar (EDR), and MyOSINT.`,
    `- [Pricing and 3-day free trials](${absoluteUrl("/pricing")}): INR and USD pricing. MyPentest: 1 free scan, 2 full scans paid once, or a monthly plan. PhishLens Team and EndpointRadar Managed are subscriptions. Every subscription starts with a 3-day free trial. MyOSINT is billed separately on myosintapp.com.`,
    "",
    "",
    "## Benchmarks and practical guides",
    `- [Phishing link checker benchmark](${absoluteUrl("/benchmarks/phishing-link-checker")}): Offline PhishLens verdict counts for threat-listed hostnames and registered U.S. .gov domains, with methods and limitations.`,
    `- [Phishing link checker comparison](${absoluteUrl("/compare/phishing-link-checkers")}): Compare local URL review, public reputation lookups, and what a submission shares.`,
    `- [Website security checklist](${absoluteUrl("/website-security-checklist")}): Pre-launch checks for applications, deployment settings, and incident readiness.`,
    `- [Website incident response checklist](${absoluteUrl("/blog/suspected-rce-website-incident-response-checklist")}): Preserve evidence and use a worked timeline to hand off a suspected incident.`,
    `- [How to read phishing link checker results](${absoluteUrl("/blog/phishing-link-checker-results-explained")}): Interpret local signals, external evidence, and unavailable checks.`,
    `- [What to do after clicking a phishing link](${absoluteUrl("/guides/phishing-click-incident-triage")}): Assess what you shared and review account activity, active sessions, and mail settings in personal Gmail or Outlook.com.`,
    `- [Report a phishing email](${absoluteUrl("/guides/phishing-email-evidence-preservation")}): Find the reporting controls in Gmail and Outlook.com and download a short note for your IT team.`,
    `- [Windows firewall profile review](${absoluteUrl("/guides/windows-firewall-profile-review")}): Review which firewall profiles are enabled and document exceptions.`,
    `- [Windows update posture review](${absoluteUrl("/guides/windows-update-posture-review")}): Review patch evidence and follow up on missing updates.`,
    `- [Windows Security Protection History](${absoluteUrl("/guides/windows-security-protection-history")}): Find recent Windows Security actions and record useful details for support.`,
    "",
    `- [Browser extension security assessment](${absoluteUrl("/blog/browser-extension-security-assessment")}): Worked review of permissions, host access, and managed policy.`,
    `- [Reconciling Windows software inventories](${absoluteUrl("/blog/reconcile-windows-software-inventories")}): Reproducible comparison of local and central inventory records using a synthetic dataset.`,
    "",
    "## About BugSnaps",
    `- [About](${absoluteUrl("/about")}): Publisher, team, and contact information.`,
    `- [Privacy policy](${absoluteUrl("/privacy")}): How BugSnaps handles information across its website and tools.`,
    `- [Security and trust](${absoluteUrl("/security")}): Account, infrastructure, and data safeguards.`,
    "",
    `Sitemap: ${absoluteUrl("/sitemap.xml")}`,
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
