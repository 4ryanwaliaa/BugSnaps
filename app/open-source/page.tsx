import type { Metadata } from "next";
import Link from "@/components/site/content-link";
import { ArrowRight, CheckCircle2, Code2, FileCode2, ShieldCheck, Terminal } from "lucide-react";
import { CtaBand, JsonLd, PageHeader, Section, SectionTitle, SiteShell } from "@/components/site/page-parts";
import { OPEN_SOURCE_LICENSE, OPEN_SOURCE_PROJECTS } from "@/lib/open-source";
import { collectionPageJsonLd, faqJsonLd, pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Open Source Security & EDR Tools",
  description:
    "Explore BugSnaps Apache-2.0 open-source tools, including EndpointRadar EDR and community editions for PhishLens, MyRecon, and MyPentest.",
  path: "/open-source",
});

const OPEN_SOURCE_FAQS = [
  {
    question: "What license do BugSnaps open-source packages use?",
    answer:
      "All open-source and community packages in this repository are licensed under the Apache License, Version 2.0 (Apache-2.0), as defined in the root LICENSE file. You may inspect, modify, and redistribute the source code under Apache-2.0 terms while preserving copyright and license notices.",
  },
  {
    question: "Does EndpointRadar EDR require third-party Python dependencies or administrator rights?",
    answer:
      "No third-party dependencies are required. EndpointRadar EDR runs on Python 3.9 and newer using the standard library, with psutil strictly optional. It runs without Administrator rights for process, listening-socket, Run-key, Defender, and Firewall checks, and explicitly marks restricted checks such as BitLocker as unknown in warnings.",
  },
  {
    question: "Are the EndpointRadar EDR JSON outputs compatible with the EndpointRadar browser workspace?",
    answer:
      "Yes. Running python open-source/endpointradar-edr/src/endpointradar_edr scan --format json produces the hostname, risk score, vulnerabilities, antivirus, firewall profiles, patches, and device protection fields expected by the EndpointRadar workspace, alongside extra edr_telemetry fields and an optional SARIF 2.1.0 export.",
  },
  {
    question: "Are these open-source packages published to PyPI or npm right now?",
    answer:
      "No. All open-source packages under open-source/ are maintained locally in this repository so teams can inspect the source, run unit tests offline, and execute them directly from the workspace without external package registry downloads.",
  },
];

const EDR_MODULES = [
  {
    name: "Process & LOLBin Detection",
    file: "process_monitor.py + rules.py",
    detail:
      "Enumerates live processes and command lines across Windows (CIM Win32_Process and tasklist fallback), Linux (/proc and ps), and macOS (ps), evaluating deterministic rules for encoded PowerShell, certutil, mshta, rundll32, regsvr32, bitsadmin, wmic, and suspicious POSIX shell pipelines.",
  },
  {
    name: "Network Socket Posture",
    file: "network_posture.py",
    detail:
      "Maps listening TCP and UDP sockets to process IDs via netstat, ss, lsof, or /proc/net/tcp, separates loopback binds from wildcard and interface listeners, and flags exposed high-risk ports such as SMB 445, RDP 3389, Telnet 23, Docker 2375, and Redis 6379.",
  },
  {
    name: "Persistence & File Integrity",
    file: "persistence.py + file_integrity.py",
    detail:
      "Audits Windows Run/RunOnce registry keys, Startup folders, scheduled tasks, Linux cron/systemd/autostart, and macOS LaunchAgents, while creating and verifying SHA-256 baselines for critical configuration directories.",
  },
  {
    name: "Host Posture & Exporters",
    file: "host_posture.py + exporters.py",
    detail:
      "Collects Microsoft Defender, Tamper Protection, SecurityCenter2, Firewall profiles, patch age, Secure Boot, and drive encryption state, exporting EndpointRadar workspace JSON and SARIF 2.1.0.",
  },
];

export default function OpenSourcePage() {
  const collectionSchema = collectionPageJsonLd({
    name: "BugSnaps Open-Source Security & EDR Tools",
    description:
      "Apache-2.0 open-source EndpointRadar EDR package and community CLI editions for PhishLens, MyRecon, and MyPentest.",
    path: "/open-source",
    items: [
      { name: "EndpointRadar EDR", path: "/endpointradar" },
      { name: "PhishLens Community CLI", path: "/phishing-detector" },
      { name: "MyRecon Community CLI", path: "/myrecon" },
      { name: "MyPentest Community Helper", path: "/mypentest" },
    ],
  });

  return (
    <SiteShell>
      <JsonLd data={collectionSchema} />
      <JsonLd data={faqJsonLd(OPEN_SOURCE_FAQS)} />

      <PageHeader
        crumbs={[{ name: "Open source", path: "/open-source" }]}
        eyebrow="Open source · Apache-2.0"
        title="Open-source security and EDR tooling built for inspection."
        lead="BugSnaps maintains local Apache-2.0 security tooling alongside our platform: EndpointRadar EDR for cross-platform endpoint telemetry and posture checks, plus community editions for PhishLens, MyRecon, and MyPentest."
      >
        <div className="flex flex-wrap items-center gap-3">
          <a href="#edr-package" className="site-button site-button-primary min-h-11 px-5 text-sm">
            Inspect EndpointRadar EDR <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <Link href="/community" className="site-button site-button-secondary min-h-11 px-5 text-sm">
            Explore community editions
          </Link>
        </div>
      </PageHeader>

      <Section labelledBy="edr-title" id="edr-package">
        <SectionTitle
          id="edr-title"
          eyebrow="EndpointRadar EDR"
          title="Zero-dependency Python EDR telemetry and host posture."
          lead="Built to run directly from the local repository on Python 3.9+ and 3.13+ without mandatory third-party packages. Every probe reports exact visibility limits rather than guessing."
        />

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {EDR_MODULES.map((mod) => (
            <article key={mod.name} className="spot rounded-2xl border border-white/[0.08] bg-surface p-7">
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-coral">
                  <Terminal className="h-4 w-4" aria-hidden="true" />
                  {mod.file}
                </span>
              </div>
              <h3 className="mt-4 text-lg font-semibold tracking-tight">{mod.name}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">{mod.detail}</p>
            </article>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-white/[0.08] bg-surface p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-foreground">
              <Code2 className="h-4 w-4 text-accent" aria-hidden="true" />
              <span>Run EndpointRadar EDR locally from workspace source</span>
            </div>
            <span className="rounded-full border border-white/10 px-3 py-1 font-mono text-xs text-muted">
              <code>open-source/endpointradar-edr/</code>
            </span>
          </div>
          <pre className="mt-4 overflow-x-auto rounded-xl border border-white/[0.06] bg-background p-4 font-mono text-xs leading-6 text-foreground">
{`python open-source/endpointradar-edr/src/endpointradar_edr scan --format json --no-save --quiet --output scan.json
python open-source/endpointradar-edr/src/endpointradar_edr scan --format sarif --output scan.sarif
python open-source/endpointradar-edr/src/endpointradar_edr fim init --paths .\\config --baseline fim-baseline.json
python -m unittest discover -s open-source/endpointradar-edr/tests -v`}
          </pre>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">
            <Link href="/endpointradar" className="inline-flex items-center gap-1.5 text-accent hover:underline">
              EndpointRadar product &amp; browser workspace <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/guides/free-agentless-edr-vs-windows-security-assessment"
              className="inline-flex items-center gap-1.5 text-accent hover:underline"
            >
              Read EDR vs. Windows assessment guide <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </Section>

      <Section labelledBy="projects-title" id="projects" className="border-y border-white/[0.05] bg-surface/40">
        <SectionTitle
          id="projects-title"
          eyebrow="All open-source packages"
          title="Four local Apache-2.0 packages across the BugSnaps stack."
          lead="Each package ships with offline unit tests, explicit scope limits, and zero external registry dependencies."
        />

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {OPEN_SOURCE_PROJECTS.map((project) => (
            <article key={project.id} className="spot flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-surface p-7">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 font-mono text-xs text-accent">
                    {project.edition}
                  </span>
                  <span className="rounded-full border border-white/10 px-3 py-1 font-mono text-xs text-muted">
                    {project.license} · {project.language}
                  </span>
                </div>
                <h3 className="mt-5 text-xl font-semibold tracking-tight">{project.name}</h3>
                <p className="mt-2 text-sm text-coral">{project.tagline}</p>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">{project.summary}</p>

                <div className="mt-5 space-y-2 rounded-xl border border-white/[0.06] bg-background p-4 font-mono text-xs text-muted">
                  <p>
                    <span className="text-foreground">Path:</span> <code>{project.localPath}</code>
                  </p>
                  <p className="break-all">
                    <span className="text-foreground">Run:</span> <code>{project.runCommand}</code>
                  </p>
                  <p className="break-all">
                    <span className="text-foreground">Test:</span> <code>{project.testCommand}</code>
                  </p>
                </div>

                <ul className="mt-5 space-y-2 text-sm text-muted">
                  {project.capabilities.slice(0, 3).map((cap) => (
                    <li key={cap} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap gap-4 border-t border-white/[0.06] pt-5 text-sm font-medium">
                <Link href={project.productHref} className="inline-flex items-center gap-1.5 text-accent hover:underline">
                  View product page <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link href={project.docsHref} className="inline-flex items-center gap-1.5 text-muted hover:text-foreground">
                  {project.docsHref === "/open-source" ? "EDR architecture" : "Community guide"}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </Section>

      <Section labelledBy="licensing-title" id="licensing">
        <SectionTitle
          id="licensing-title"
          eyebrow="Licensing & local governance"
          title="Clear Apache-2.0 terms and local-only boundaries."
          lead="Source files carry explicit licensing, copyright attribution, and transparent technical limits."
        />
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <article className="rounded-2xl border border-white/[0.08] bg-surface p-7">
            <FileCode2 className="h-6 w-6 text-accent" aria-hidden="true" />
            <h3 className="mt-4 text-lg font-semibold tracking-tight">{OPEN_SOURCE_LICENSE.name}</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              The root <code>{OPEN_SOURCE_LICENSE.file}</code> file ({OPEN_SOURCE_LICENSE.copyright}) and matching license
              copies inside <code>open-source/endpointradar-edr/LICENSE</code> and{" "}
              <code>open-source/community-tools/LICENSE</code> grant permissive commercial and non-commercial use,
              modification, and patent rights under standard {OPEN_SOURCE_LICENSE.spdx} terms.
            </p>
          </article>
          <article className="rounded-2xl border border-white/[0.08] bg-surface p-7">
            <ShieldCheck className="h-6 w-6 text-accent" aria-hidden="true" />
            <h3 className="mt-4 text-lg font-semibold tracking-tight">Local verification and security scope</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-muted">
              All packages execute locally on systems and files you own or are authorized to inspect. Review our{" "}
              <Link href="/security" className="text-accent hover:underline">
                security architecture
              </Link>
              ,{" "}
              <Link href="/responsible-disclosure" className="text-accent hover:underline">
                responsible disclosure policy
              </Link>
              , and{" "}
              <Link href="/products" className="text-accent hover:underline">
                product overview
              </Link>{" "}
              for hosted vs. local boundaries.
            </p>
          </article>
        </div>
      </Section>

      <Section labelledBy="faq-title" id="faq" className="border-t border-white/[0.05] bg-surface/40">
        <SectionTitle id="faq-title" eyebrow="FAQ" title="Open-source and EDR questions answered." />
        <div className="mt-10 max-w-3xl divide-y divide-white/[0.06] rounded-2xl border border-white/[0.08] bg-surface">
          {OPEN_SOURCE_FAQS.map((faq) => (
            <details key={faq.question} className="group px-6 py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-medium">
                <h3>{faq.question}</h3>
                <span aria-hidden="true" className="text-muted transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">{faq.answer}</p>
            </details>
          ))}
        </div>
      </Section>

      <CtaBand
        primary={{ label: "Explore EndpointRadar EDR", href: "/endpointradar" }}
        title="Inspect endpoint telemetry locally or in the browser workspace."
        lead="Run EndpointRadar EDR from local source, import JSON snapshots in the browser workspace, or explore our community tools."
        secondary={{ label: "Join the community", href: "/community" }}
      />
    </SiteShell>
  );
}
