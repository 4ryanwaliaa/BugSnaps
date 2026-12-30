import type { Metadata } from "next";
import { ArrowRight, Laptop, ShieldCheck } from "lucide-react";
import Link from "@/components/site/content-link";
import { CtaBand, JsonLd, PageHeader, RelatedResources, Section, SectionTitle, SiteShell } from "@/components/site/page-parts";
import { PageSummary } from "@/components/site/page-summary";
import { TrialPrompt } from "@/components/site/trial-prompt";
import { faqJsonLd, pageMetadata } from "@/lib/site";

const pathname = "/compare/windows-edr-posture-tools";

export const metadata: Metadata = pageMetadata({
  title: "Windows EDR & Posture Scanner Comparison",
  description:
    "Compare EndpointRadar, Wazuh, Fibratus, osquery, Velociraptor and Sysmon for Windows EDR telemetry, posture scanning, setup effort and licensing.",
  path: pathname,
});

const faqs = [
  {
    question: "How is EndpointRadar different from Wazuh or Fibratus?",
    answer:
      "Wazuh is a full open-source SIEM and XDR platform that requires running a centralized manager and indexer server, and Fibratus is a continuous Windows ETW kernel sensor for detection engineers. EndpointRadar is designed for zero-server, point-in-time Windows posture and user-space EDR telemetry: run a one-line browser PC check with no install, or run the Apache-2.0 Python collector locally or over WinRM with SARIF 2.1.0 exports.",
  },
  {
    question: "Does EndpointRadar replace Microsoft Defender or a continuous kernel EDR?",
    answer:
      "No. EndpointRadar runs point-in-time user-space inspection and Windows configuration audits rather than installing a continuous kernel-mode blocking driver. Use it alongside Microsoft Defender or a commercial kernel EDR to check Defender tamper protection, firewall drift, listening sockets, startup persistence, and suspicious LOLBin command lines.",
  },
  {
    question: "Can I check a Windows PC for free without installing an agent or server?",
    answer:
      "Yes. The EndpointRadar browser PC check lets you run one read-only PowerShell command and paste the output in your browser to review running processes, listening ports, startup items, antivirus, and firewall posture. Nothing is uploaded, your first check needs no account, and a free BugSnaps account gives you 3 checks a month.",
  },
  {
    question: "Which open-source Windows EDR tool is best for a small IT team or MSP?",
    answer:
      "If you need continuous 24/7 centralized SIEM alerting and have staff to maintain a Linux server cluster, Wazuh is the standard open-source choice. If you need SQL fleet inventory queries, pair osquery with Fleet. If you want fast, zero-infrastructure Windows triage, client posture PDFs, or agentless WinRM checks without maintaining a SIEM backend, EndpointRadar may fit better.",
  },
  {
    question: "Is BugSnaps EndpointRadar the same product as endpointradar.com?",
    answer:
      "No. BugSnaps EndpointRadar (EDR) at bugsnaps.in/endpointradar is an open-source Windows EDR telemetry, Wi-Fi inventory, and security posture toolset. It is unrelated to endpointradar.com, a separate service that covers Microsoft Intune assessments.",
  },
];

const tools = [
  {
    name: "EndpointRadar (EDR) by BugSnaps",
    type: "Browser PC check + Apache-2.0 Python EDR collector",
    license: "Apache-2.0 (scanner) · Free browser check & optional Managed beta",
    architecture: "Zero-install 1-line browser check, stdlib-only Python CLI, or agentless WinRM collector.",
    strengths:
      "Quick to start on Windows 10 and 11. The Python collector checks MITRE ATT&CK LOLBin command lines, listening socket-to-PID mapping, startup/scheduled persistence, SHA-256 FIM, Defender Tamper Protection, Firewall, BitLocker, and patches. Exports JSON and SARIF 2.1.0.",
    tradeoffs:
      "Point-in-time user-space inspection rather than a continuous kernel blocking driver. Automated scheduled scans in the optional Managed workspace are currently in beta.",
    sources: [
      { label: "EndpointRadar overview", href: "/endpointradar" },
      { label: "Free browser PC check", href: "/endpointradar/scan" },
      { label: "Apache-2.0 open-source catalog", href: "/open-source" },
    ],
  },
  {
    name: "Wazuh",
    type: "Unified SIEM + XDR + endpoint agent platform",
    license: "Open source (GPL, with the engine under AGPL)",
    architecture: "Persistent Windows agent reporting to a self-hosted Linux Wazuh Manager, Indexer (OpenSearch), and Dashboard.",
    strengths:
      "Full centralized security operations stack: continuous log correlation, file integrity monitoring, vulnerability detection, SCA compliance baselines, and automated active-response scripts.",
    tradeoffs:
      "Significant server sizing, RAM/storage overhead, and ongoing rule-tuning effort compared with standalone point-in-time Windows posture scanners.",
    sources: [{ label: "Wazuh documentation", href: "https://documentation.wazuh.com/" }],
  },
  {
    name: "Fibratus",
    type: "Native Windows ETW kernel telemetry sensor",
    license: "Apache-2.0",
    architecture: "Dedicated Windows service consuming Event Tracing for Windows (ETW) kernel providers.",
    strengths:
      "Deep kernel-level visibility on Windows with YAML behavioral rules mapped to MITRE ATT&CK, YARA memory scanning, and lightweight local execution without a heavy SIEM cluster.",
    tradeoffs:
      "Built for detection engineers and threat researchers comfortable authoring and tuning ETW rules; does not provide a consumer-friendly browser PC check or client PDF workflow.",
    sources: [{ label: "Fibratus documentation", href: "https://www.fibratus.io/" }],
  },
  {
    name: "osquery + Fleet",
    type: "SQL endpoint inventory & posture management",
    license: "Apache-2.0 / GPL-2.0 (osquery) · MIT / Commercial (Fleet)",
    architecture: "Persistent cross-platform daemon exposing OS state as SQL tables, optionally managed by a Fleet server.",
    strengths:
      "Standard SQL interface across Windows, macOS, and Linux for fleet asset inventory, installed software audits, CIS-style posture queries, and scheduled compliance reporting.",
    tradeoffs:
      "Requires agent deployment and Fleet server administration for multi-host queries; focused on state querying rather than standalone behavioral LOLBin triage.",
    sources: [
      { label: "osquery official site", href: "https://osquery.io/" },
      { label: "Fleet device management", href: "https://fleetdm.com/" },
    ],
  },
  {
    name: "Velociraptor",
    type: "Digital forensics & incident response (DFIR) hunting",
    license: "AGPL-3.0",
    architecture: "Client-server DFIR deployment using Velociraptor Query Language (VQL) artifacts.",
    strengths:
      "Fast fleet-wide forensic artifact collection, NTFS/MFT parsing, registry hunting, and rapid post-incident triage across thousands of endpoints.",
    tradeoffs:
      "Purpose-built for DFIR analysts running incident hunts rather than routine small-business PC health checks or continuous automated blocking.",
    sources: [{ label: "Velociraptor documentation", href: "https://docs.velociraptor.app/" }],
  },
  {
    name: "Microsoft Sysmon (Sysinternals)",
    type: "Windows kernel telemetry driver",
    license: "Proprietary freeware (Microsoft)",
    architecture: "Windows system service and device driver writing detailed process, network, and file events to the Windows Event Log.",
    strengths:
      "Widely used, detailed telemetry source on Windows (process hashes, parent-child chains, DNS queries, image loads) that pairs cleanly with SIEMs or log hunters.",
    tradeoffs:
      "Telemetry generator only—includes no dashboard, no alerting UI, no built-in Defender/patch posture grading, and requires a separate collector or SIEM to review logs.",
    sources: [{ label: "Microsoft Sysmon overview", href: "https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon" }],
  },
];

const matrixRows = [
  {
    dimension: "Server infrastructure required",
    endpointradar: "None (browser tab or local CLI)",
    wazuh: "Yes (Manager + Indexer + Dashboard)",
    fibratus: "Optional (standalone Windows service)",
    osquery: "Optional (Fleet server for multi-host)",
    sysmon: "Separate SIEM / log collector needed",
  },
  {
    dimension: "Zero-install browser triage",
    endpointradar: "Yes (1 PowerShell line, local tab)",
    wazuh: "No (agent install required)",
    fibratus: "No (Windows service install)",
    osquery: "No (daemon install)",
    sysmon: "No (kernel driver install)",
  },
  {
    dimension: "Continuous 24/7 kernel telemetry",
    endpointradar: "No (point-in-time user-space / WinRM)",
    wazuh: "Yes (continuous agent + log shipping)",
    fibratus: "Yes (ETW kernel providers)",
    osquery: "Scheduled SQL queries / evented tables",
    sysmon: "Yes (Windows Event Log driver)",
  },
  {
    dimension: "Defender, Firewall & patch posture",
    endpointradar: "Built-in with plain-language fixes",
    wazuh: "Via SCA policy checks",
    fibratus: "Focused on runtime threat rules",
    osquery: "Via custom or Fleet SQL queries",
    sysmon: "Not included",
  },
  {
    dimension: "Agentless remote Windows audit",
    endpointradar: "Yes, over WinRM (needs Python on that PC)",
    wazuh: "Agent-based",
    fibratus: "Local host sensor",
    osquery: "Agent-based",
    sysmon: "Local driver install",
  },
  {
    dimension: "Output & reporting",
    endpointradar: "JSON, SARIF 2.1.0, client PDF reports",
    wazuh: "Dashboard alerts, compliance reports",
    fibratus: "Console, Elasticsearch, HTTP, RabbitMQ; email and Slack alerts",
    osquery: "JSON / SQL query results",
    sysmon: "Windows Event Log (.evtx)",
  },
];

export default function WindowsEdrComparisonPage() {
  return (
    <SiteShell>
      <JsonLd data={faqJsonLd(faqs)} />
      <PageHeader
        tone="mint"
        crumbs={[
          { name: "Compare", path: "/compare" },
          { name: "Windows EDR & posture tools", path: pathname },
        ]}
        title="Compare free Windows EDR and security posture tools"
        lead="Not every team needs a heavy SIEM cluster, and a point-in-time scanner is not a 24/7 kernel driver. Compare EndpointRadar, Wazuh, Fibratus, osquery, Velociraptor, and Sysmon by architecture and setup effort."
      >
        <div className="flex flex-wrap items-center gap-3">
          <a href="/endpointradar/scan" className="site-button site-button-primary min-h-11 px-5 text-sm">
            <Laptop className="h-4 w-4" aria-hidden="true" />
            Try free Windows PC check
          </a>
          <Link href="/endpointradar" className="site-button site-button-secondary min-h-11 px-5 text-sm">
            Explore EndpointRadar (EDR)
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </PageHeader>

      <Section labelledBy="edr-matrix-title">
        <PageSummary className="mb-10">
          EndpointRadar (EDR) gives Windows users and IT teams a zero-install browser PC check and an Apache-2.0 Python collector for point-in-time LOLBin, socket, persistence, and Defender posture audits. Wazuh, Fibratus, osquery + Fleet, Velociraptor, and Microsoft Sysmon cover continuous SIEM monitoring, kernel ETW telemetry, SQL fleet queries, and DFIR hunting when you have infrastructure to run them.
        </PageSummary>
        <SectionTitle
          id="edr-matrix-title"
          title="Side-by-side architecture comparison"
          lead="Written by BugSnaps, which maintains EndpointRadar (EDR). Based on each project's public pages and documentation in December 2026. Choose based on whether you need zero-setup point-in-time triage, continuous SIEM monitoring, or forensic hunting."
        />
        <div className="mt-8 overflow-x-auto rounded-2xl border border-white/10 bg-surface">
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-white/10 bg-white/[0.03] text-xs uppercase tracking-wider text-muted-2">
              <tr>
                <th scope="col" className="px-4 py-3.5">Capability</th>
                <th scope="col" className="px-4 py-3.5 text-accent">EndpointRadar</th>
                <th scope="col" className="px-4 py-3.5">Wazuh</th>
                <th scope="col" className="px-4 py-3.5">Fibratus</th>
                <th scope="col" className="px-4 py-3.5">osquery + Fleet</th>
                <th scope="col" className="px-4 py-3.5">Sysmon</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.07]">
              {matrixRows.map((row) => (
                <tr key={row.dimension}>
                  <th scope="row" className="px-4 py-3.5 font-medium text-foreground">{row.dimension}</th>
                  <td className="px-4 py-3.5 font-medium text-foreground">{row.endpointradar}</td>
                  <td className="px-4 py-3.5 text-muted">{row.wazuh}</td>
                  <td className="px-4 py-3.5 text-muted">{row.fibratus}</td>
                  <td className="px-4 py-3.5 text-muted">{row.osquery}</td>
                  <td className="px-4 py-3.5 text-muted">{row.sysmon}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section labelledBy="edr-profiles-title" className="border-t border-white/10">
        <SectionTitle
          id="edr-profiles-title"
          title="Detailed breakdown of all six tools"
          lead="What each project actually builds, where it wins, and what operational trade-offs you take on."
        />
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {tools.map((tool) => (
            <article key={tool.name} className="flex flex-col rounded-2xl border border-white/10 bg-surface p-6 sm:p-7">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-2">{tool.type}</p>
              <h3 className="mt-2 text-lg font-semibold text-foreground">{tool.name}</h3>
              <p className="mt-1 text-xs text-accent">{tool.license}</p>
              <dl className="mt-5 grow space-y-3.5 text-sm">
                <div>
                  <dt className="font-medium text-foreground">Architecture</dt>
                  <dd className="mt-1 leading-relaxed text-muted">{tool.architecture}</dd>
                </div>
                <div>
                  <dt className="font-medium text-foreground">Where it fits best</dt>
                  <dd className="mt-1 leading-relaxed text-muted">{tool.strengths}</dd>
                </div>
                <div>
                  <dt className="font-medium text-foreground">Trade-offs &amp; limits</dt>
                  <dd className="mt-1 leading-relaxed text-muted">{tool.tradeoffs}</dd>
                </div>
              </dl>
              <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-white/10 pt-4 text-sm text-accent">
                {tool.sources.map((src) => (
                  <li key={src.href}>
                    {src.href.startsWith("/") ? (
                      <Link href={src.href} className="underline-offset-4 hover:underline">{src.label}</Link>
                    ) : (
                      <a href={src.href} rel="noopener noreferrer" target="_blank" className="underline-offset-4 hover:underline">{src.label}</a>
                    )}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </Section>

      <Section labelledBy="edr-decision-title" className="border-t border-white/10">
        <SectionTitle
          id="edr-decision-title"
          title="How to choose the right Windows stack"
          lead="Built-in protection and a separate check of your settings do different jobs, so you can use both."
        />
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-surface p-6">
            <ShieldCheck className="h-5 w-5 text-accent" aria-hidden="true" />
            <h3 className="mt-3 text-base font-semibold">Fast check on 1–20 Windows PCs</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Start with <a href="/endpointradar/scan" className="text-accent hover:underline">EndpointRadar PC Check</a> (no install, 1st check needs no account, 3/month free with Google) or run the <Link href="/open-source" className="text-accent hover:underline">Apache-2.0 Python collector</Link> locally or over WinRM.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-surface p-6">
            <h3 className="text-base font-semibold">24/7 self-hosted SOC &amp; SIEM</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Deploy Wazuh (and optionally Microsoft Sysmon on endpoints) when you have dedicated Linux infrastructure and engineers to tune alerts and maintain OpenSearch storage.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-surface p-6">
            <h3 className="text-base font-semibold">Incident hunting &amp; kernel research</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Use Velociraptor for deep post-compromise forensic hunts across fleets, or Fibratus when building custom ETW and YARA detection rules directly on Windows.
            </p>
          </div>
        </div>
        <TrialPrompt product="endpointradar" className="mt-10" />
      </Section>

      <Section labelledBy="edr-faq-title" id="faq" className="border-t border-white/10">
        <SectionTitle id="edr-faq-title" title="Questions about Windows EDR and posture tools" />
        <div className="mt-8 max-w-3xl divide-y divide-white/[0.06] rounded-2xl border border-white/10 bg-surface">
          {faqs.map((faq) => (
            <details key={faq.question} className="group px-6 py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-medium">
                <h3>{faq.question}</h3>
                <span aria-hidden="true" className="text-muted transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">{faq.answer}</p>
            </details>
          ))}
        </div>
      </Section>

      <RelatedResources
        title="Inspect Windows endpoints, Wi-Fi devices, and commands"
        includeMyPentestCta={false}
        items={[
          {
            title: "EndpointRadar PC Check",
            href: "/endpointradar/scan",
            badge: "Free tool",
            description: "Run one read-only PowerShell command and inspect programs, ports, startup items, and Defender locally.",
          },
          {
            title: "Suspicious Command Checker",
            href: "/suspicious-command-checker",
            badge: "Free tool",
            description: "Check fake CAPTCHA / ClickFix commands in plain English before running them on Windows.",
          },
          {
            title: "Wi-Fi Device Checker",
            href: "/wifi-device-checker",
            badge: "Free tool",
            description: "Compare router client snapshots locally in your browser to spot unfamiliar devices.",
          },
          {
            title: "Agentless EDR vs Windows Security Assessment",
            href: "/guides/free-agentless-edr-vs-windows-security-assessment",
            badge: "Guide",
            description: "Understand where point-in-time posture reviews stop and where continuous EDR begins.",
          },
        ]}
      />
      <CtaBand />
    </SiteShell>
  );
}
