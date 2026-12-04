import type { PromoPage } from "@/lib/promo-clusters/types";

export const ENDPOINTRADAR_PROMO_PAGES: PromoPage[] = [
  {
    slug: "msp-fleet-endpointradar-edr",
    productId: "endpointradar",
    category: "Industries",
    breadcrumbLabel: "MSP Client Fleets",
    title: "MSP Client Fleet Audits via EndpointRadar EDR",
    description:
      "Inspect MSP client Windows endpoints with EndpointRadar (EDR). Run agentless WinRM EDR telemetry, LOLBin checks, and import up to 100 records free.",
    eyebrow: "EndpointRadar (EDR) · MSP Fleets",
    h1: "EndpointRadar (EDR) Telemetry and Posture Audits for MSP Client Fleets",
    lead: "Run Apache-2.0 Python EDR collection over WinRM or locally, audit client persistence and sockets, and compare up to 100 scan records free.",
    updated: "2026-12-01",
    overview: {
      heading: "Agentless Windows EDR Visibility Across Heterogeneous Client Tenants",
      summary:
        "Managed service providers inherit varied client workstations where installing heavy kernel-mode agents across every contractor or break-fix host isn't immediately possible. Technicians still need reliable Endpoint Detection and Response (EDR) telemetry and Windows posture checks.",
      context:
        "EndpointRadar (EDR) delivers deterministic LOLBin rules mapped to MITRE ATT&CK, listening socket-to-PID mapping, startup persistence audits, and Windows Defender/firewall checks via a lightweight Apache-2.0 Python CLI and browser workspace.",
    },
    keyChecks: [
      {
        title: "Agentless WinRM EDR Collection",
        detail:
          "Collects process, socket, persistence, and Defender posture across managed client hosts over WinRM without deploying persistent kernel drivers.",
        signal: "Structured JSON and SARIF 2.1.0 telemetry per client endpoint",
      },
      {
        title: "Cross-Client Persistence & LOLBin Rules",
        detail:
          "Flags Registry Run keys, suspicious scheduled tasks, and MITRE ATT&CK LOLBin execution across client workstations.",
        signal: "Deterministic rule hits with process IDs and command lines",
      },
      {
        title: "100-Record Browser Workspace Comparison",
        detail:
          "Imports client scan JSON files directly into the tab-local EndpointRadar (EDR) workspace to diff baseline posture free.",
        signal: "Side-by-side endpoint posture and drift visibility",
      },
    ],
    workflowSteps: [
      {
        title: "Run EndpointRadar EDR CLI Over WinRM or Locally",
        detail:
          "Execute `endpointradar_edr scan --format json` across client Windows workstations.",
      },
      {
        title: "Import JSON Into EndpointRadar Browser Workspace",
        detail:
          "Compare up to 100 client endpoint records locally in `/endpointradar/app` without uploading sensitive telemetry.",
      },
      {
        title: "Move to EndpointRadar Managed for Fleet Rollouts",
        detail:
          "Collect your devices' scans in a shared workspace with EndpointRadar Managed (beta, 7-day free trial).",
      },
    ],
    remediationAndLimits: {
      heading: "Honest EDR Scope for MSP Teams",
      remediation:
        "Standardize Defender Tamper Protection, firewall profiles, and patch cadence across client fleets while investigating every unexplained Run-key or LOLBin hit.",
      scopeLimit:
        "EndpointRadar (EDR) performs point-in-time user-space and WinRM EDR collection rather than running a continuous kernel-mode blocking driver.",
    },
    faqs: [
      {
        question: "Do MSPs need to install a kernel driver on every client machine to use EndpointRadar (EDR)?",
        answer:
          "No. EndpointRadar (EDR) runs as an Apache-2.0 Python 3.9+ CLI locally or agentlessly over WinRM using point-in-time user-space telemetry.",
      },
      {
        question: "How many client scan records can MSPs inspect in the free browser workspace?",
        answer:
          "The free browser workspace compares up to 100 imported JSON or SARIF 2.1.0 scan records locally in your tab.",
      },
      {
        question: "Does EndpointRadar Managed have a 7-day free trial?",
        answer:
          "Yes. EndpointRadar Managed is ₹399/mo or US$3.99/mo (or ₹2,999 / US$29.99 a year) after a 7-day free trial.",
      },
    ],
    relatedSlugs: ["winrm-agentless-endpointradar-edr", "powershell-lolbin-endpointradar-edr", "defender-tamper-endpointradar-edr"],
  },
  {
    slug: "healthcare-workstation-endpointradar-edr",
    productId: "endpointradar",
    category: "Industries",
    breadcrumbLabel: "Healthcare Workstations",
    title: "Clinic Workstation EDR Checks: EndpointRadar",
    description:
      "Audit clinic Windows PCs with EndpointRadar (EDR). Verify BitLocker, Defender Tamper Protection, patch lag, and SHA-256 FIM locally.",
    eyebrow: "EndpointRadar (EDR) · Healthcare Endpoints",
    h1: "EndpointRadar (EDR) Posture and Integrity Audits for Healthcare Workstations",
    lead: "Verify BitLocker encryption, Defender Tamper Protection, firewall profiles, and file integrity on clinic Windows machines without cloud data leaks.",
    updated: "2026-11-29",
    overview: {
      heading: "Verifying Clinic Workstation Hygiene Locally",
      summary:
        "Shared nursing stations, billing desktops, and diagnostic clinic PCs often lag on Windows patches, suffer disabled firewall profiles from legacy peripherals, or lack verified drive encryption.",
      context:
        "EndpointRadar (EDR) runs deterministic Endpoint Detection and Response telemetry and Windows posture checks locally via Python 3.9+, keeping all clinic host data inside your own network.",
    },
    keyChecks: [
      {
        title: "Defender, Tamper Protection & BitLocker Posture",
        detail:
          "Audits Windows Defender real-time state, Tamper Protection, Secure Boot, and BitLocker encryption status in one JSON report.",
        signal: "Explicit posture status (with unknown/privilege flags noted honestly)",
      },
      {
        title: "SHA-256 File Integrity Monitoring (FIM)",
        detail:
          "Uses `fim init` and `fim check` to verify critical clinic configuration directories against SHA-256 baseline drift.",
        signal: "Modified, added, or directory-tampered files flagged deterministically",
      },
      {
        title: "Listening Socket & Persistence Check",
        detail:
          "Maps open TCP/UDP sockets to owning PIDs and audits startup Run keys for unauthorized remote-access tools.",
        signal: "Unexpected wildcard `0.0.0.0` listeners or unapproved startup binaries",
      },
    ],
    workflowSteps: [
      {
        title: "Run Local Python EDR Scan With Admin Rights",
        detail:
          "Execute elevated CLI checks on clinic Windows workstations so BitLocker and full command lines are visible.",
      },
      {
        title: "Review Findings Offline or in Tab-Local Workspace",
        detail:
          "Inspect SARIF or JSON findings locally without transmitting sensitive clinic machine inventories externally.",
      },
      {
        title: "Establish FIM Baselines After Patching",
        detail:
          "Patch Windows lag, enable all firewall profiles, and save fresh SHA-256 FIM baselines.",
      },
    ],
    remediationAndLimits: {
      heading: "Practical Clinical Endpoint Hygiene",
      remediation:
        "Lock down shared workstation startup persistence, keep BitLocker recovery keys escrowed safely, and enforce Defender Tamper Protection.",
      scopeLimit:
        "Point-in-time user-space/WinRM EDR checks supplement rather than replace continuous AV/EDR agents and formal HIPAA audits.",
    },
    faqs: [
      {
        question: "Why run EndpointRadar (EDR) with administrator privileges on clinic PCs?",
        answer:
          "Standard-user execution cannot read BitLocker status or elevated process command lines; elevated runs expose full posture while standard-user runs clearly flag unknown fields.",
      },
      {
        question: "Does EndpointRadar (EDR) send clinic workstation telemetry to the cloud?",
        answer:
          "No. The Apache-2.0 CLI and tab-local workspace process JSON/SARIF locally in your environment.",
      },
      {
        question: "Can EndpointRadar (EDR) audit medical device software folders for tampering?",
        answer:
          "Yes, run `fim init` and `fim check` against specific authorized directories to detect SHA-256 drift.",
      },
    ],
    relatedSlugs: ["fim-sha256-endpointradar-edr", "defender-tamper-endpointradar-edr", "secure-boot-bitlocker-endpointradar-edr"],
  },
  {
    slug: "finops-laptop-endpointradar-edr",
    productId: "endpointradar",
    category: "Industries",
    breadcrumbLabel: "FinOps & Treasury Laptops",
    title: "Finance Laptop EDR & Posture: EndpointRadar",
    description:
      "Inspect finance and treasury Windows laptops with EndpointRadar (EDR). Audit LOLBin scripts, wildcard sockets, and persistence entries.",
    eyebrow: "EndpointRadar (EDR) · FinOps Endpoints",
    h1: "EndpointRadar (EDR) Security Posture for Finance and Treasury Laptops",
    lead: "Verify startup persistence, open network sockets, and Windows security controls on laptops handling banking and payroll.",
    updated: "2026-11-28",
    overview: {
      heading: "High-Assurance Hygiene on Finance Workstations",
      summary:
        "Finance and treasury laptops handle wire approvals, ERP exports, payroll disbursements, and bank portals—making them prime targets for stealthy scheduled-task persistence, malicious PowerShell LOLBins, and unauthorized remote tools.",
      context:
        "EndpointRadar (EDR) gives lean security teams fast Endpoint Detection and Response telemetry across LOLBin activity, startup persistence, socket bindings, and Defender/firewall posture without cloud telemetry lock-in. Treasury controllers and IT reviewers spot rogue script interpreters, suspicious Run keys, or missing BitLocker before payment cycles open.",
    },
    keyChecks: [
      {
        title: "Persistence Across Registry & Scheduled Tasks",
        detail:
          "Enumerates Run/RunOnce keys, Startup folders, and scheduled tasks to catch hidden autorun entries.",
        signal: "Unrecognized script paths or user-writable persistence binaries",
      },
      {
        title: "PowerShell & LOLBin Command Inspection",
        detail:
          "Applies MITRE ATT&CK-mapped rules for encoded PowerShell, `certutil`, `bitsadmin`, and `mshta` invocations.",
        signal: "Process ID, parent context, and MITRE rule reference",
      },
      {
        title: "Firewall, Patch Age & Disk Encryption",
        detail:
          "Checks Domain/Private/Public firewall profiles, patch lag, and BitLocker encryption state on finance laptops.",
        signal: "Disabled firewall profiles or overdue OS security patches",
      },
    ],
    workflowSteps: [
      {
        title: "Baseline Finance Laptops Quarterly or Post-Incident",
        detail:
          "Run `endpointradar_edr scan --format json` locally or via WinRM.",
      },
      {
        title: "Compare Drift in Browser Workspace",
        detail:
          "Load historical and current JSON snapshots into `/endpointradar/app` to spot new persistence or sockets.",
      },
      {
        title: "Investigate Any Phishing-Related Executions",
        detail:
          "Pair with PhishLens whenever finance staff report suspicious invoice attachments or links.",
      },
    ],
    remediationAndLimits: {
      heading: "Protecting Financial Approval Workstations",
      remediation:
        "Remove unnecessary local administrator rights on finance and treasury laptops, keep Windows Defender Tamper Protection enabled, enforce BitLocker encryption, and audit scheduled tasks and Run keys quarterly.",
      scopeLimit:
        "EndpointRadar (EDR) provides point-in-time user-space and WinRM EDR telemetry rather than real-time kernel process blocking or continuous memory injection prevention.",
    },
    faqs: [
      {
        question: "What happens if an employee runs a script from a phishing email on a finance laptop?",
        answer:
          "Run an immediate EndpointRadar (EDR) scan to inspect active LOLBin processes, new Registry Run keys, scheduled tasks, and listening sockets.",
      },
      {
        question: "Can EndpointRadar (EDR) run without installing Python libraries from PyPI?",
        answer:
          "Yes, the core CLI uses Python 3.9+ stdlib only (`psutil` is optional).",
      },
      {
        question: "How is EndpointRadar (EDR) licensed?",
        answer:
          "The local Python CLI (`open-source/endpointradar-edr/`) is Apache-2.0 open source, with a managed workspace plan that has a 7-day free trial.",
      },
    ],
    relatedSlugs: ["registry-persistence-endpointradar-edr", "scheduled-tasks-endpointradar-edr", "windows-patch-lag-endpointradar-edr"],
  },
  {
    slug: "engineering-dev-endpointradar-edr",
    productId: "endpointradar",
    category: "Industries",
    breadcrumbLabel: "Developer Workstations",
    title: "Developer Workstation EDR Audits: EndpointRadar",
    description:
      "Audit developer laptops with EndpointRadar (EDR) for accidental 0.0.0.0 dev servers, risky startup hooks, and SARIF 2.1.0 security findings.",
    eyebrow: "EndpointRadar (EDR) · Engineering Endpoints",
    h1: "EndpointRadar (EDR) Checks for Developer Laptops and Build Machines",
    lead: "Spot accidentally exposed `0.0.0.0` local dev servers, unrecognized persistence hooks, and Windows firewall drift on engineering boxes.",
    updated: "2026-12-01",
    overview: {
      heading: "Balancing Developer Velocity With Clean Endpoint Hygiene",
      summary:
        "Software engineers frequently spin up local Docker services, Node/Python dev servers bound to `0.0.0.0`, and custom CLI scripts—leaving wildcard sockets exposed on cafe Wi-Fi or missing firewall rules.",
      context:
        "EndpointRadar (EDR) runs cleanly across Windows, macOS, and Linux dev boxes in Python 3.9+ stdlib, mapping listening sockets to PIDs, checking startup persistence (Registry, cron, LaunchAgents), and exporting SARIF 2.1.0.",
    },
    keyChecks: [
      {
        title: "Wildcard `0.0.0.0` Socket-to-PID Mapping",
        detail:
          "Distinguishes safe `127.0.0.1` loopback listeners from `0.0.0.0` or `::` wildcard binds reachable over untrusted networks.",
        signal: "Listening TCP/UDP sockets tied directly to developer process PIDs",
      },
      {
        title: "Cross-Platform Persistence Audit",
        detail:
          "Checks Windows Registry/Startup, macOS LaunchAgents, and Linux cron entries for unexpected background scripts.",
        signal: "Persistent user or system startup items outside expected dev tools",
      },
      {
        title: "SARIF 2.1.0 Developer-Native Exports",
        detail:
          "Outputs standard SARIF 2.1.0 findings that fit cleanly alongside engineering security tooling.",
        signal: "Schema-compliant SARIF telemetry artifacts",
      },
    ],
    workflowSteps: [
      {
        title: "Run Local Open-Source EDR Scan",
        detail:
          "Execute `python open-source/endpointradar-edr/src/endpointradar_edr scan --format sarif` on dev boxes.",
      },
      {
        title: "Rebind Dev Services to Loopback",
        detail:
          "Move unnecessary `0.0.0.0` listeners to `127.0.0.1` and confirm public Windows/macOS firewalls stay active.",
      },
      {
        title: "Audit Windows Posture Before Production Access",
        detail:
          "Verify Secure Boot, BitLocker, and patch status before granting production bastion privileges.",
      },
    ],
    remediationAndLimits: {
      heading: "Non-Intrusive EDR Telemetry Engineers Actually Run",
      remediation:
        "Default local dev servers to `127.0.0.1`, keep OS firewalls active on Public profiles, and audit npm/pip post-install persistence surprises.",
      scopeLimit:
        "EndpointRadar (EDR) inspects host processes, sockets, persistence, FIM, and OS posture; it does not scan source repositories for dependency CVEs.",
    },
    faqs: [
      {
        question: "Does EndpointRadar (EDR) work on macOS and Linux developer laptops too?",
        answer:
          "Yes, the Apache-2.0 Python CLI audits processes, listening sockets, LaunchAgents/cron persistence, and SHA-256 FIM cross-platform, with Windows-specific posture checks on Windows.",
      },
      {
        question: "Why does EndpointRadar flag `0.0.0.0` listening ports?",
        answer:
          "Binding a local dev database or debug server to `0.0.0.0` exposes it to every device on the same Wi-Fi or LAN unless blocked by the host firewall.",
      },
      {
        question: "Does it slow down builds with heavy background kernel hooks?",
        answer:
          "No. It runs on-demand as a lightweight point-in-time user-space Python CLI with zero background kernel overhead.",
      },
    ],
    relatedSlugs: ["wildcard-socket-endpointradar-edr", "socket-pid-mapping-endpointradar-edr", "sarif-export-endpointradar-edr"],
  },
  {
    slug: "legal-endpoint-endpointradar-edr",
    productId: "endpointradar",
    category: "Industries",
    breadcrumbLabel: "Legal Endpoint Hygiene",
    title: "Law Firm Endpoint EDR Posture: EndpointRadar",
    description:
      "Verify BitLocker, firewall rules, patch age, and persistence on legal laptops locally using EndpointRadar (EDR) with zero cloud uploads.",
    eyebrow: "EndpointRadar (EDR) · Legal Endpoints",
    h1: "Local EndpointRadar (EDR) Posture Verification for Legal Teams",
    lead: "Confirm drive encryption, Windows Defender status, and clean startup persistence on partner and paralegal laptops locally.",
    updated: "2026-11-26",
    overview: {
      heading: "Proving Laptop Security Posture for Client Audits Privately",
      summary:
        "Corporate clients increasingly ask law firms to verify that partner laptops handling sensitive M&A or litigation files maintain active disk encryption, host firewalls, current OS patches, and zero unauthorized startup persistence.",
      context:
        "EndpointRadar (EDR) checks all of these signals locally via its open-source Python CLI and tab-local browser workspace, giving firm IT clear JSON and SARIF evidence without uploading client-adjacent host telemetry externally. Managing partners verify encryption, firewall rules, and startup items cleanly before external client security questionnaires.",
    },
    keyChecks: [
      {
        title: "Encryption & Secure Boot Evidence",
        detail:
          "Verifies Secure Boot and BitLocker status (when run elevated) so lost-laptop client risk stays documented.",
        signal: "Explicit encryption and firmware posture per laptop",
      },
      {
        title: "Defender & Firewall Profile Audit",
        detail:
          "Confirms Windows Defender real-time protection, Tamper Protection, and Domain/Private/Public firewalls are enabled.",
        signal: "Drift alerts if any profile was disabled while traveling",
      },
      {
        title: "Clean Startup & Socket Inspection",
        detail:
          "Audits autorun persistence and open TCP/UDP ports to catch unauthorized remote-access software.",
        signal: "Process-to-socket and Run-key audit trail",
      },
    ],
    workflowSteps: [
      {
        title: "Run Elevated Local EDR Posture Check",
        detail:
          "Collect complete JSON telemetry on firm laptops without external network dependencies.",
      },
      {
        title: "Compare Up to 100 Partner Laptops Locally",
        detail:
          "Import JSON snapshots into `/endpointradar/app` inside a local browser session.",
      },
      {
        title: "Archive Posture Snapshots for Client Reviews",
        detail:
          "Document remediation of patch lag or disabled firewall profiles with follow-up scans.",
      },
    ],
    remediationAndLimits: {
      heading: "Privacy-Respecting Endpoint Verification",
      remediation:
        "Require elevated administrator scans during partner onboarding and quarterly reviews so BitLocker encryption status and elevated process command lines never report unknown when preparing client audit security responses.",
      scopeLimit:
        "EndpointRadar (EDR) provides point-in-time user-space and WinRM EDR posture rather than continuous cloud MDM device lock or remote-wipe enforcement.",
    },
    faqs: [
      {
        question: "Does EndpointRadar (EDR) upload law-firm computer names or file paths to BugSnaps?",
        answer:
          "No. The open-source CLI writes locally and the free browser workspace processes imported records inside your browser tab.",
      },
      {
        question: "Can EndpointRadar detect unauthorized remote desktop tools?",
        answer:
          "It surfaces running processes, listening sockets mapped to PIDs, and startup persistence entries for human review.",
      },
      {
        question: "Is there an open-source license on the CLI?",
        answer:
          "Yes, `open-source/endpointradar-edr` is licensed under Apache-2.0.",
      },
    ],
    relatedSlugs: ["secure-boot-bitlocker-endpointradar-edr", "audit-readiness-endpointradar-edr", "firewall-drift-endpointradar-edr"],
  },
  {
    slug: "retail-pos-endpointradar-edr",
    productId: "endpointradar",
    category: "Industries",
    breadcrumbLabel: "Retail & Back-Office Hosts",
    title: "Retail Back-Office EDR & FIM: EndpointRadar",
    description:
      "Inspect Windows back-office and store terminals with EndpointRadar (EDR). Audit listening sockets, FIM baselines, and startup persistence.",
    eyebrow: "EndpointRadar (EDR) · Retail Back-Office",
    h1: "EndpointRadar (EDR) Telemetry and FIM for Retail Back-Office Systems",
    lead: "Monitor store manager PCs and back-office Windows hosts for unexpected listening ports, unauthorized persistence, and file integrity drift.",
    updated: "2026-11-25",
    overview: {
      heading: "Detecting Quiet Persistence and Socket Exposure in Store Environments",
      summary:
        "Retail back-office Windows hosts often run unattended for months while processing inventory, vendor invoices, and POS management tools—making SHA-256 file integrity drift, unexpected `0.0.0.0` ports, and outdated patches frequent audit findings.",
      context:
        "EndpointRadar (EDR) provides lightweight Apache-2.0 Python Endpoint Detection and Response telemetry, SHA-256 FIM checks, and WinRM remote inspection suited to lean retail IT teams managing distributed store locations. Operators verify store back-office directories for unexpected config changes, unapproved remote tools, and overdue Windows updates.",
    },
    keyChecks: [
      {
        title: "SHA-256 FIM Baseline Verification",
        detail:
          "Detects unauthorized edits, additions, or directory replacements inside sensitive store config folders.",
        signal: "Cryptographic SHA-256 mismatch alerts on `fim check`",
      },
      {
        title: "Listening Port & Remote Tool Exposure",
        detail:
          "Maps every listening TCP/UDP socket to its process PID to catch unapproved remote management listeners.",
        signal: "Wildcard `0.0.0.0` sockets tied to unexpected binaries",
      },
      {
        title: "Patch Age & Firewall Posture",
        detail:
          "Checks Windows Defender, firewall profiles, and patch lag across store Windows machines.",
        signal: "Clear drift alerts for regional retail IT",
      },
    ],
    workflowSteps: [
      {
        title: "Initialize FIM Baselines on Golden Store Hosts",
        detail:
          "Run `endpointradar_edr fim init` on critical application config directories.",
      },
      {
        title: "Schedule Periodic WinRM EDR Collection",
        detail:
          "Collect point-in-time WinRM telemetry from store back-office Windows hosts cleanly.",
      },
      {
        title: "Review Anomalies in Tab-Local Workspace",
        detail:
          "Compare up to 100 store host records free or move to EndpointRadar Managed.",
      },
    ],
    remediationAndLimits: {
      heading: "Focused Back-Office Telemetry",
      remediation:
        "Restrict back-office RDP and WinRM management ports strictly to administrative jump subnets, keep firewall profiles active, and audit SHA-256 FIM drift after every approved software update.",
      scopeLimit:
        "EndpointRadar (EDR) provides point-in-time Endpoint Detection and Response telemetry and does not replace PCI DSS point-to-point encryption, card-terminal certification, or continuous kernel EDR.",
    },
    faqs: [
      {
        question: "Can EndpointRadar (EDR) run on older Python-equipped Windows store servers?",
        answer:
          "It supports Python 3.9+ with zero mandatory third-party packages.",
      },
      {
        question: "Does FIM check detect if an attacker swaps an entire monitored directory?",
        answer:
          "Yes, EndpointRadar's FIM includes directory-replacement tamper checks alongside file-level SHA-256 hashing.",
      },
      {
        question: "Can retail IT compare 50 store back-office scans at once?",
        answer:
          "Yes, the free browser workspace supports up to 100 imported JSON scan records.",
      },
    ],
    relatedSlugs: ["fim-tamper-endpointradar-edr", "fim-sha256-endpointradar-edr", "winrm-agentless-endpointradar-edr"],
  },
  {
    slug: "powershell-lolbin-endpointradar-edr",
    productId: "endpointradar",
    category: "Workflows & Threats",
    breadcrumbLabel: "PowerShell LOLBin Rules",
    title: "PowerShell LOLBin EDR Rules in EndpointRadar",
    description:
      "Detect suspicious PowerShell download cradles, hidden windows, and execution-policy bypasses with EndpointRadar (EDR) MITRE ATT&CK rules.",
    eyebrow: "EndpointRadar (EDR) · LOLBin Detection",
    h1: "Detecting PowerShell Living-off-the-Land Abuse with EndpointRadar (EDR)",
    lead: "Flag suspicious PowerShell command lines—including `-nop`, `-w hidden`, and download cradles—mapped cleanly to MITRE ATT&CK.",
    updated: "2026-12-01",
    overview: {
      heading: "Catching Fileless PowerShell Execution Without Alert Fatigue",
      summary:
        "Attackers routinely abuse built-in `powershell.exe` and `pwsh.exe` flags (`-ExecutionPolicy Bypass`, `-WindowStyle Hidden`, `IEX`, `DownloadString`) to stage remote payloads in memory without dropping traditional executable binaries first.",
      context:
        "EndpointRadar (EDR) evaluates active running process command lines locally against deterministic MITRE ATT&CK-mapped LOLBin rules, producing explainable findings and parent lineage rather than opaque black-box alerts. Incident responders immediately separate approved IT provisioning scripts from suspicious encoded or hidden PowerShell cradles spawned by Office or browsers.",
    },
    keyChecks: [
      {
        title: "MITRE ATT&CK T1059.001 Rule Matching",
        detail:
          "Inspects PowerShell command-line arguments for hidden window flags, policy bypasses, and web-fetch cradles.",
        signal: "Exact matched rule ID, PID, and process command line",
      },
      {
        title: "Parent-Child Context Visibility",
        detail:
          "Captures parent process metadata alongside the flagged command so analysts spot Office or browser-spawned shells quickly.",
        signal: "Process lineage context for fast triage",
      },
      {
        title: "Privilege-Aware Transparency",
        detail:
          "Reports explicitly when standard-user permissions hide elevated process command lines instead of falsely reporting clean.",
        signal: "Explicit `unknown` / privilege warning when un-elevated",
      },
    ],
    workflowSteps: [
      {
        title: "Run Elevated Scan on Suspect Windows Host",
        detail:
          "Execute `endpointradar_edr scan --format json` as administrator so full process command lines are readable.",
      },
      {
        title: "Filter MITRE LOLBin Hits in Workspace",
        detail:
          "Inspect matched PowerShell rules and verify parent processes against approved IT scripts.",
      },
      {
        title: "Check Persistence & Listening Sockets Next",
        detail:
          "Pivot immediately to Registry Run keys and socket-to-PID results in the same scan artifact.",
      },
    ],
    remediationAndLimits: {
      heading: "Deterministic Rules You Can Inspect and Extend",
      remediation:
        "Enable Windows PowerShell Script Block Logging alongside Constrained Language Mode where operationally feasible, and inspect or extend LOLBin rules directly inside `rules.py`.",
      scopeLimit:
        "Point-in-time EndpointRadar (EDR) telemetry captures active running processes and persistent autoruns at scan time; pair with Windows Event Logs for historical short-lived executions.",
    },
    faqs: [
      {
        question: "Can we read or customize EndpointRadar (EDR)'s PowerShell detection rules?",
        answer:
          "Yes, all deterministic rules live transparently in `open-source/endpointradar-edr/src/endpointradar_edr/rules.py` under Apache-2.0.",
      },
      {
        question: "Why run elevated when hunting PowerShell LOLBins?",
        answer:
          "Windows restricts reading command lines of elevated processes from standard-user accounts; running elevated ensures complete visibility.",
      },
      {
        question: "Does EndpointRadar (EDR) automatically kill malicious PowerShell processes?",
        answer:
          "No, EndpointRadar (EDR) collects non-destructive telemetry and findings for analyst triage and containment.",
      },
    ],
    relatedSlugs: ["encoded-command-endpointradar-edr", "certutil-bitsadmin-endpointradar-edr", "incident-responder-endpointradar-edr"],
    guideLinks: [
      { label: "Open-source EDR package", href: "/open-source" },
    ],
  },
  {
    slug: "encoded-command-endpointradar-edr",
    productId: "endpointradar",
    category: "Workflows & Threats",
    breadcrumbLabel: "Encoded Command Detection",
    title: "Encoded PowerShell Detection: EndpointRadar EDR",
    description:
      "Spot -EncodedCommand and Base64 obfuscation in running Windows processes using EndpointRadar (EDR) deterministic MITRE ATT&CK rules.",
    eyebrow: "EndpointRadar (EDR) · Obfuscation Rules",
    h1: "Flagging Base64 `-EncodedCommand` Activity in EndpointRadar (EDR)",
    lead: "Detect abbreviated `-enc`, `-e`, and `-EncodedCommand` arguments in live process command lines with transparent Python EDR rules.",
    updated: "2026-11-30",
    overview: {
      heading: "Why `-EncodedCommand` Remains a Classic High-Signal Indicator",
      summary:
        "Both red-teamers and commodity malware hide multi-line PowerShell scripts behind `-EncodedCommand` (or short flags like `-enc`, `-en`, and `-ec`) to evade naive string matching and shell quoting issues across Windows endpoints.",
      context:
        "EndpointRadar (EDR) includes deterministic regex rules catching encoded PowerShell invocations across active processes and startup tasks, mapping hits to MITRE ATT&CK for rapid analyst verification. Saving the raw observed Base64 payload alongside its PID lets responders decode obfuscated scripts offline safely.",
    },
    keyChecks: [
      {
        title: "Flag Variant Normalization",
        detail:
          "Catches full `-EncodedCommand` as well as abbreviated `-enc`, `-en`, and `-e` parameter forms in active processes.",
        signal: "MITRE-mapped encoded-command rule match with PID",
      },
      {
        title: "Command-Line Capture in JSON & SARIF",
        detail:
          "Records the full observed command line inside local JSON/SARIF artifacts so analysts can decode and inspect the payload offline.",
        signal: "Preserved Base64 blob ready for safe offline decoding",
      },
      {
        title: "Persistence Cross-Check",
        detail:
          "Pairs process findings with scheduled tasks and Run keys that frequently launch encoded PowerShell on startup.",
        signal: "Combined process + persistence correlation in one scan",
      },
    ],
    workflowSteps: [
      {
        title: "Collect Telemetry Elevated",
        detail:
          "Run `endpointradar_edr scan` with admin rights to read process command lines across all users.",
      },
      {
        title: "Decode Observed Base64 Safely Offline",
        detail:
          "Inspect the UTF-16LE decoded script text safely without executing it.",
      },
      {
        title: "Verify Startup Persistence",
        detail:
          "Check scheduled tasks and Run keys in the same report to catch recurring encoded launchers.",
      },
    ],
    remediationAndLimits: {
      heading: "Distinguishing RMM Tools From Attacker Scripts",
      remediation:
        "Document known legitimate RMM and deployment scripts that legitimately pass `-EncodedCommand` so incident responders immediately spot anomalous base64 payloads during triage.",
      scopeLimit:
        "Point-in-time user-space EDR process inspection catches currently running or persistent encoded commands rather than historical commands that exited before scan time.",
    },
    faqs: [
      {
        question: "Do legitimate IT scripts ever use `-EncodedCommand`?",
        answer:
          "Yes, some management tools use it to pass complex arguments cleanly; EndpointRadar (EDR) surfaces the full command line so analysts can verify whether it belongs to approved IT.",
      },
      {
        question: "What encoding does PowerShell `-EncodedCommand` use?",
        answer:
          "PowerShell expects Base64-encoded UTF-16LE text, which analysts can decode safely offline for inspection.",
      },
      {
        question: "Can I contribute custom obfuscation rules to EndpointRadar (EDR)?",
        answer:
          "Yes, see `/community` for contributing MITRE-mapped detection rules and unit test fixtures.",
      },
    ],
    relatedSlugs: ["powershell-lolbin-endpointradar-edr", "certutil-bitsadmin-endpointradar-edr", "scheduled-tasks-endpointradar-edr"],
  },
  {
    slug: "certutil-bitsadmin-endpointradar-edr",
    productId: "endpointradar",
    category: "Workflows & Threats",
    breadcrumbLabel: "Certutil, Bitsadmin & Mshta",
    title: "Certutil, Bitsadmin & Mshta EDR: EndpointRadar",
    description:
      "Detect certutil, bitsadmin, mshta, and regsvr32 Living-off-the-Land abuse via EndpointRadar (EDR) deterministic MITRE ATT&CK rules.",
    eyebrow: "EndpointRadar (EDR) · Windows LOLBins",
    h1: "Detecting Certutil, Bitsadmin, and Mshta LOLBin Abuse in EndpointRadar (EDR)",
    lead: "Identify signed Windows utilities misused for ingress tool transfer and proxy execution using open-source Python EDR telemetry.",
    updated: "2026-11-29",
    overview: {
      heading: "Catching Signed Windows Binaries Used Out of Context",
      summary:
        "Signed system utilities like `certutil.exe -urlcache`, `bitsadmin.exe /transfer`, `mshta.exe`, and `regsvr32.exe` let adversaries download or execute remote payloads without triggering naive unsigned-binary blocks on Windows endpoints.",
      context:
        "EndpointRadar (EDR) inspects active process command lines and startup persistence entries against deterministic LOLBin rules mapped to MITRE ATT&CK techniques (such as T1105 and T1218) locally. Teams uncover dormant `mshta` scheduled tasks or live `certutil` downloaders masquerading as routine system utilities.",
    },
    keyChecks: [
      {
        title: "Ingress Tool Transfer Rules (`certutil`, `bitsadmin`)",
        detail:
          "Flags `-urlcache`, `-split`, `-decode`, and `/transfer` command patterns used to pull remote payloads onto hosts.",
        signal: "MITRE ATT&CK T1105 / T1140 rule hit with command line",
      },
      {
        title: "Signed Binary Proxy Execution (`mshta`, `regsvr32`)",
        detail:
          "Detects `mshta` remote URLs, inline VBScript/JScript, and suspicious `regsvr32 /s /n /u /i:` invocations.",
        signal: "MITRE ATT&CK T1218 rule alert with process PID",
      },
      {
        title: "Startup Persistence Cross-Checks",
        detail:
          "Also inspects Registry Run keys and scheduled tasks for stored `mshta` or `certutil` persistence commands.",
        signal: "Combined live-process and dormant persistence detection",
      },
    ],
    workflowSteps: [
      {
        title: "Scan Suspect Windows Host Elevated",
        detail:
          "Run `endpointradar_edr scan --format json` locally or via WinRM.",
      },
      {
        title: "Inspect LOLBin Rule Matches & Network Listeners",
        detail:
          "Review flagged command lines alongside active listening sockets and FIM changes.",
      },
      {
        title: "Contain & Audit Downstream Files",
        detail:
          "Verify any downloaded payload paths and check SHA-256 FIM baselines.",
      },
    ],
    remediationAndLimits: {
      heading: "Auditable Open-Source Rules Without Mystery Logic",
      remediation:
        "Restrict `mshta.exe`, `regsvr32.exe`, and unauthorized `certutil` outbound execution via AppLocker or WDAC policies where operationally feasible across Windows fleets.",
      scopeLimit:
        "Point-in-time user-space EndpointRadar (EDR) telemetry inspects currently running processes and dormant persistence commands rather than historical kernel ETW event streams.",
    },
    faqs: [
      {
        question: "Why do adversaries favor `certutil` and `mshta`?",
        answer:
          "Both are built-in Microsoft-signed binaries present on standard Windows builds that can fetch remote content or run scripts.",
      },
      {
        question: "Does EndpointRadar (EDR) map these findings to MITRE ATT&CK IDs?",
        answer:
          "Yes, LOLBin findings include relevant MITRE ATT&CK technique references in JSON and SARIF outputs.",
      },
      {
        question: "Are unit tests included for the LOLBin rules?",
        answer:
          "Yes, run `python -m unittest discover -s open-source/endpointradar-edr/tests -v` locally to inspect and run all rule tests.",
      },
    ],
    relatedSlugs: ["powershell-lolbin-endpointradar-edr", "encoded-command-endpointradar-edr", "registry-persistence-endpointradar-edr"],
  },
  {
    slug: "socket-pid-mapping-endpointradar-edr",
    productId: "endpointradar",
    category: "Workflows & Threats",
    breadcrumbLabel: "Socket-to-PID Mapping",
    title: "Listening Socket-to-PID EDR: EndpointRadar",
    description:
      "Map listening TCP and UDP ports directly to owning process PIDs and binaries using EndpointRadar (EDR) across Windows, macOS, and Linux.",
    eyebrow: "EndpointRadar (EDR) · Network Telemetry",
    h1: "Listening TCP/UDP Socket-to-PID Enumeration with EndpointRadar (EDR)",
    lead: "Identify which exact binary and PID owns every open listening port—and spot unexpected network services fast.",
    updated: "2026-11-30",
    overview: {
      heading: "Connecting Open Ports Directly to Running Binaries",
      summary:
        "A network port scan only tells you port 8443 or 4444 is open; incident responders and sysadmins need to know which exact PID, executable binary path, and user account bound that socket on the endpoint.",
      context:
        "EndpointRadar (EDR) enumerates listening TCP and UDP sockets locally using standard OS telemetry (and optional `psutil`), correlating each bound IP address and port directly to its owning process.",
    },
    keyChecks: [
      {
        title: "TCP & UDP Listener Correlation",
        detail:
          "Collects active listening sockets across IPv4 and IPv6 interfaces mapped to owning process IDs and names.",
        signal: "Structured port, protocol, bind IP, and PID mapping",
      },
      {
        title: "Loopback vs. Wildcard Distinction",
        detail:
          "Separates benign `127.0.0.1` local IPC listeners from externally reachable `0.0.0.0` or `::` wildcard bindings.",
        signal: "Explicit exposure classification per listening socket",
      },
      {
        title: "Diffing Against Prior Scan Records",
        detail:
          "Imports successive JSON scans into the 100-record browser workspace to spot newly opened listeners.",
        signal: "Baseline drift on unexpected network ports",
      },
    ],
    workflowSteps: [
      {
        title: "Run Socket & Process Telemetry Scan",
        detail:
          "Execute `endpointradar_edr scan --format json` locally or remotely over WinRM.",
      },
      {
        title: "Audit Unknown Listening Binaries",
        detail:
          "Filter non-loopback ports and inspect owning binary paths and LOLBin flags.",
      },
      {
        title: "Compare Across Host Baseline",
        detail:
          "Use `/endpointradar/app` to compare current listeners against your clean golden scan.",
      },
    ],
    remediationAndLimits: {
      heading: "Clear Host-Level Socket Visibility",
      remediation:
        "Close unnecessary externally bound services, rebind local developer and admin utilities to `127.0.0.1` loopback, and verify Windows firewall profiles stay active across Domain, Private, and Public networks.",
      scopeLimit:
        "Host socket-to-PID enumeration captures active listening ports at collection time rather than performing continuous network packet capture (PCAP) or deep protocol inspection.",
    },
    faqs: [
      {
        question: "Does EndpointRadar (EDR) require `psutil` to map sockets to PIDs?",
        answer:
          "No, the CLI works with Python 3.9+ standard library and OS utilities, with optional `psutil` enhancement if installed.",
      },
      {
        question: "Why distinguish `127.0.0.1` from `0.0.0.0` listeners?",
        answer:
          "Loopback listeners only accept connections from the same machine, whereas `0.0.0.0` listeners accept network connections from LAN or WAN peers if firewall rules allow.",
      },
      {
        question: "Can we inspect Windows firewall rules alongside open sockets?",
        answer:
          "Yes, EndpointRadar (EDR) captures Domain, Private, and Public Windows firewall profiles in the same scan.",
      },
    ],
    relatedSlugs: ["wildcard-socket-endpointradar-edr", "engineering-dev-endpointradar-edr", "firewall-drift-endpointradar-edr"],
  },
  {
    slug: "wildcard-socket-endpointradar-edr",
    productId: "endpointradar",
    category: "Workflows & Threats",
    breadcrumbLabel: "Wildcard 0.0.0.0 Sockets",
    title: "Detect Wildcard 0.0.0.0 Ports: EndpointRadar",
    description:
      "Find processes bound to 0.0.0.0 or :: wildcard addresses across Windows and Linux endpoints with EndpointRadar (EDR) before exposure occurs.",
    eyebrow: "EndpointRadar (EDR) · Exposure Telemetry",
    h1: "Auditing Wildcard `0.0.0.0` Listening Sockets with EndpointRadar (EDR)",
    lead: "Spot databases, admin panels, and backdoors listening on all network interfaces instead of local loopback.",
    updated: "2026-11-28",
    overview: {
      heading: "Preventing Accidental LAN Exposure on Managed Endpoints",
      summary:
        "Default configurations for local proxies, databases, remote support agents, and rogue implants frequently bind to `0.0.0.0` (all IPv4 interfaces) or `::` (all IPv6 interfaces)—turning a local service into a reachable network target whenever a firewall profile switches.",
      context:
        "EndpointRadar (EDR) flags wildcard `0.0.0.0` and `::` binds automatically during socket enumeration and pairs them with Windows firewall profile posture so security teams catch risky LAN exposures immediately. Traveling laptops running forgotten database containers or debug listeners on Public Wi-Fi surface in seconds.",
    },
    keyChecks: [
      {
        title: "Wildcard IPv4 & IPv6 Flagging",
        detail:
          "Highlights sockets bound to `0.0.0.0` or `::` separately from `127.0.0.1` / `::1` loopback listeners.",
        signal: "Exposed-interface warning tagged with port and PID",
      },
      {
        title: "Firewall Profile Context",
        detail:
          "Correlates wildcard listeners with active Domain, Private, and Public Windows Firewall states.",
        signal: "Combined risk view when wildcard binds meet disabled firewalls",
      },
      {
        title: "High-Risk Port & Unknown Binary Review",
        detail:
          "Makes anomalous unprivileged processes listening on all interfaces immediately visible in workspace tables.",
        signal: "Fast identification of shadow services or reverse-shell listeners",
      },
    ],
    workflowSteps: [
      {
        title: "Capture Host Telemetry",
        detail:
          "Run `endpointradar_edr scan` locally or over WinRM across laptops and servers.",
      },
      {
        title: "Filter Wildcard Listeners in Workspace",
        detail:
          "Load the JSON into `/endpointradar/app` and review every `0.0.0.0` or `::` bind.",
      },
      {
        title: "Rebind to Loopback or Enforce Firewall Rules",
        detail:
          "Restrict service bind addresses to `127.0.0.1` and ensure Public firewall profiles stay enabled.",
      },
    ],
    remediationAndLimits: {
      heading: "Simple Network Hygiene at the Host Layer",
      remediation:
        "Bind internal admin and database tools strictly to `127.0.0.1` loopback addresses and verify Windows Public Firewall stays enabled for traveling and remote laptops.",
      scopeLimit:
        "Outbound-only reverse connections without active listening sockets require EndpointRadar (EDR) process/LOLBin and startup persistence analysis rather than listener port checks.",
    },
    faqs: [
      {
        question: "Are all `0.0.0.0` listening ports malicious?",
        answer:
          "No—legitimate Windows services and intended servers bind to `0.0.0.0`. EndpointRadar (EDR) highlights them so teams catch unintended dev servers or shadow tools.",
      },
      {
        question: "Does EndpointRadar (EDR) check IPv6 `::` wildcard listeners too?",
        answer:
          "Yes, both IPv4 `0.0.0.0` and IPv6 `::` wildcard bindings are classified.",
      },
      {
        question: "Can we track new wildcard listeners across 100 scans?",
        answer:
          "Yes, import up to 100 scan records into `/endpointradar/app` to compare changes over time.",
      },
    ],
    relatedSlugs: ["socket-pid-mapping-endpointradar-edr", "engineering-dev-endpointradar-edr", "firewall-drift-endpointradar-edr"],
  },
  {
    slug: "registry-persistence-endpointradar-edr",
    productId: "endpointradar",
    category: "Workflows & Threats",
    breadcrumbLabel: "Registry Run-Key Persistence",
    title: "Windows Registry Persistence EDR: EndpointRadar",
    description:
      "Audit Windows Registry Run/RunOnce keys and Startup folders with EndpointRadar (EDR) to detect unauthorized autorun persistence early.",
    eyebrow: "EndpointRadar (EDR) · Persistence Auditing",
    h1: "Auditing Windows Registry Run Keys and Startup Persistence in EndpointRadar (EDR)",
    lead: "Inventory HKCU/HKLM Run and RunOnce entries alongside Startup folder binaries to spot stealthy user-space persistence.",
    updated: "2026-12-01",
    overview: {
      heading: "Where Commodity Malware and Red Teams Still Survive Reboots",
      summary:
        "Surviving a reboot in user space most commonly relies on `HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run`, `HKLM` Run/RunOnce keys, or user Startup folders—often pointing to `%AppData%`, `%Temp%`, or encoded LOLBin scripts.",
      context:
        "EndpointRadar (EDR) audits Windows Registry persistence, per-user and common Startup directories, scheduled tasks, and cross-platform cron or LaunchAgents in one clean, non-destructive telemetry pass. Every autorun target path is also screened through deterministic LOLBin patterns to flag dormant script launchers early.",
    },
    keyChecks: [
      {
        title: "HKCU & HKLM Run / RunOnce Inventory",
        detail:
          "Enumerates user and machine autorun Registry entries and extracts their target executable paths, flags, and arguments for rapid triage.",
        signal: "Complete Registry persistence listing with suspicious path flags",
      },
      {
        title: "Startup Folder Binary & Shortcut Checks",
        detail:
          "Inspects per-user and common Windows Startup folders for `.lnk`, `.bat`, `.vbs`, `.ps1`, or binary payloads.",
        signal: "Startup items pointing to user-writable temp or appdata paths",
      },
      {
        title: "LOLBin Argument Rules on Autoruns",
        detail:
          "Applies EndpointRadar's LOLBin heuristics to persistence command strings even if the task isn't currently running.",
        signal: "Dormant `powershell -enc` or `mshta` persistence flagged before next login",
      },
    ],
    workflowSteps: [
      {
        title: "Run EndpointRadar EDR Scan Elevated",
        detail:
          "Collect HKLM, HKCU, Startup folder, and scheduled-task persistence in one command.",
      },
      {
        title: "Compare Against Golden Workstation Baseline",
        detail:
          "Use the 100-record workspace to spot newly added Run keys since initial laptop provisioning.",
      },
      {
        title: "Quarantine Suspicious Entries & Audit Origin",
        detail:
          "Investigate unknown binaries in `%AppData%` and verify SHA-256 FIM baselines.",
      },
    ],
    remediationAndLimits: {
      heading: "Clearing Common Reboot Persistence",
      remediation:
        "Remove unauthorized HKCU and HKLM autorun entries, tighten execution policies for scripts stored in user-writable `%AppData%` or `%Temp%` folders, and capture clean golden workstation baselines.",
      scopeLimit:
        "Deep firmware, UEFI boot-sector, or kernel-mode driver rootkit persistence falls outside EndpointRadar (EDR)'s user-space and WinRM telemetry collection.",
    },
    faqs: [
      {
        question: "Does EndpointRadar (EDR) inspect both HKCU and HKLM Run keys?",
        answer:
          "Yes, it enumerates user and machine Registry Run/RunOnce keys alongside Startup folders and scheduled tasks.",
      },
      {
        question: "Why check persistence if no malicious process is running right now?",
        answer:
          "Persistence mechanisms frequently trigger only on user logon or scheduled intervals; auditing Run keys catches dormant footholds.",
      },
      {
        question: "Can we test the persistence parser locally without Windows?",
        answer:
          "Unit tests under `open-source/endpointradar-edr/tests` verify persistence parsing across platforms.",
      },
    ],
    relatedSlugs: ["scheduled-tasks-endpointradar-edr", "finops-laptop-endpointradar-edr", "incident-responder-endpointradar-edr"],
  },
  {
    slug: "scheduled-tasks-endpointradar-edr",
    productId: "endpointradar",
    category: "Workflows & Threats",
    breadcrumbLabel: "Scheduled Tasks & Cron",
    title: "Scheduled Task & Cron EDR Audit: EndpointRadar",
    description:
      "Audit Windows Scheduled Tasks, Linux cron jobs, and macOS LaunchAgents with EndpointRadar (EDR) to catch hidden recurring persistence.",
    eyebrow: "EndpointRadar (EDR) · Task Persistence",
    h1: "Auditing Scheduled Tasks, Cron, and LaunchAgents with EndpointRadar (EDR)",
    lead: "Surface unauthorized scheduled tasks and background timers across Windows, Linux, and macOS endpoints in one JSON/SARIF pass.",
    updated: "2026-11-29",
    overview: {
      heading: "Uncovering Time-Triggered Execution Across OS Families",
      summary:
        "Scheduled tasks on Windows, cron entries on Linux, and LaunchAgents on macOS are favored persistence techniques because they blend quietly into dozens of legitimate OS updaters, backup agents, and vendor telemetry jobs.",
      context:
        "EndpointRadar (EDR) inventories scheduled tasks and cross-platform autorun timers locally without external dependencies, running deterministic LOLBin command-line rules across task actions to spotlight suspicious script executions. Comparing fresh scans against clean workstation baselines highlights unauthorized recurring jobs immediately across Windows, Linux, and macOS.",
    },
    keyChecks: [
      {
        title: "Windows Scheduled Task Action Audit",
        detail:
          "Lists scheduled task names, enabled states, and command actions so `powershell`, `mshta`, or `%Temp%` tasks stand out.",
        signal: "Task action matched against LOLBin or user-writable path rules",
      },
      {
        title: "Linux Cron & Systemd User Timer Checks",
        detail:
          "Inspects user and system cron schedules on Linux hosts for unexpected curl/wget or shell-script timers.",
        signal: "Cross-platform persistence telemetry in unified JSON schema",
      },
      {
        title: "macOS LaunchAgents & LaunchDaemons",
        detail:
          "Enumerates plist persistence locations on macOS developer and executive laptops.",
        signal: "Unrecognized plist program arguments or scripts",
      },
    ],
    workflowSteps: [
      {
        title: "Run Cross-Platform EDR Scan",
        detail:
          "Execute `endpointradar_edr scan --format json` across Windows, Linux, or macOS hosts.",
      },
      {
        title: "Review Flagged Task Commands",
        detail:
          "Inspect non-OS task entries pointing to script interpreters or user profile directories.",
      },
      {
        title: "Baseline Approved Updaters",
        detail:
          "Save clean baselines in `/endpointradar/app` so newly registered tasks stand out during diffing.",
      },
    ],
    remediationAndLimits: {
      heading: "Keeping Recurring Tasks Transparent",
      remediation:
        "Disable unrecognized scheduled tasks or cron timers rather than deleting evidence mid-investigation, then verify which user or installer registered the entry and check FIM baselines.",
      scopeLimit:
        "Complex Windows WMI Permanent Event Subscriptions and kernel-level drivers require supplemental forensic checks beyond standard Task Scheduler, cron, and LaunchAgent enumeration.",
    },
    faqs: [
      {
        question: "Does EndpointRadar (EDR) flag scheduled tasks that run PowerShell?",
        answer:
          "Yes, suspicious command lines inside scheduled task actions are evaluated by EndpointRadar's deterministic LOLBin rules.",
      },
      {
        question: "Can we audit both Windows Scheduled Tasks and macOS LaunchAgents with the same CLI?",
        answer:
          "Yes, `open-source/endpointradar-edr` includes cross-platform persistence collectors for Windows, macOS, and Linux.",
      },
      {
        question: "Does standard-user execution see all system-level scheduled tasks?",
        answer:
          "Some privileged tasks require administrator execution for full action details; EndpointRadar logs privilege limits transparently.",
      },
    ],
    relatedSlugs: ["registry-persistence-endpointradar-edr", "powershell-lolbin-endpointradar-edr", "multi-host-diff-endpointradar-edr"],
  },
  {
    slug: "fim-sha256-endpointradar-edr",
    productId: "endpointradar",
    category: "Workflows & Threats",
    breadcrumbLabel: "SHA-256 FIM Baselines",
    title: "SHA-256 File Integrity Monitoring: EndpointRadar",
    description:
      "Create SHA-256 file integrity baselines (fim init) and detect unauthorized config or binary drift (fim check) using EndpointRadar (EDR).",
    eyebrow: "EndpointRadar (EDR) · File Integrity",
    h1: "SHA-256 File Integrity Monitoring (FIM) with EndpointRadar (EDR)",
    lead: "Baseline critical application, SSH, and system directories with SHA-256 hashes and catch modified, added, or missing files cleanly.",
    updated: "2026-12-01",
    overview: {
      heading: "Deterministic File Integrity Without Enterprise Agent Bloat",
      summary:
        "Compliance checklists and incident responders both need to know whether critical configuration files, web roots, or binary folders changed unexpectedly—yet traditional FIM suites often demand heavy databases and kernel drivers.",
      context:
        "EndpointRadar (EDR) builds SHA-256 File Integrity Monitoring directly into its zero-dependency Python CLI via `fim init` and `fim check`, outputting structured JSON and SARIF drift reports without requiring background kernel drivers.",
    },
    keyChecks: [
      {
        title: "Cryptographic SHA-256 Baseline (`fim init`)",
        detail:
          "Walks target paths and records SHA-256 digests, file sizes, and metadata into a portable baseline JSON file.",
        signal: "Verifiable cryptographic baseline per monitored directory",
      },
      {
        title: "Modified, Added & Deleted Drift (`fim check`)",
        detail:
          "Compares live directory contents against the saved baseline to report modified hashes, new files, or deleted items.",
        signal: "Exact file paths and hash mismatch evidence",
      },
      {
        title: "SARIF & Workspace Integration",
        detail:
          "Serializes FIM drift findings alongside EDR telemetry for unified inspection in `/endpointradar/app`.",
        signal: "Machine-readable drift tracking across host fleets",
      },
    ],
    workflowSteps: [
      {
        title: "Initialize SHA-256 Baseline on Clean Host",
        detail:
          "Run `endpointradar_edr fim init` targeting critical config, script, or web directories.",
      },
      {
        title: "Store Baseline Read-Only or Off-Host",
        detail:
          "Keep baseline JSON files off the monitored host or protected so local attackers cannot quietly rewrite them.",
      },
      {
        title: "Verify Drift Regularly via `fim check`",
        detail:
          "Run `fim check` after maintenance windows or suspected incidents to verify file integrity.",
      },
    ],
    remediationAndLimits: {
      heading: "Reliable FIM Operational Discipline",
      remediation:
        "Always store FIM baseline manifests off-host or in integrity-protected administrative locations and re-run `fim init` only after verified software deployments or OS patch maintenance.",
      scopeLimit:
        "Point-in-time `fim check` detects SHA-256 drift at check execution rather than blocking unauthorized file writes in real time at the OS filesystem filter driver layer.",
    },
    faqs: [
      {
        question: "Why use SHA-256 instead of file modification timestamps for FIM?",
        answer:
          "Timestamps (`mtime`) are trivially forged (`timestomping`), whereas SHA-256 verifies exact file byte integrity.",
      },
      {
        question: "Does EndpointRadar (EDR)'s FIM check require external Python packages?",
        answer:
          "No. It uses Python's built-in `hashlib` SHA-256 implementation under Apache-2.0.",
      },
      {
        question: "Can FIM detect if someone swaps a monitored directory with a symlink or new folder?",
        answer:
          "Yes, EndpointRadar includes directory-replacement tamper detection inside its FIM logic.",
      },
    ],
    relatedSlugs: ["fim-tamper-endpointradar-edr", "retail-pos-endpointradar-edr", "airgapped-host-endpointradar-edr"],
  },
  {
    slug: "fim-tamper-endpointradar-edr",
    productId: "endpointradar",
    category: "Workflows & Threats",
    breadcrumbLabel: "FIM Tamper & Drift",
    title: "Directory-Replacement FIM Tamper: EndpointRadar",
    description:
      "Detect symlink swaps, directory replacement, and baseline tampering in SHA-256 File Integrity Monitoring with EndpointRadar (EDR).",
    eyebrow: "EndpointRadar (EDR) · FIM Integrity",
    h1: "Catching Directory-Replacement Tampering in EndpointRadar (EDR) FIM",
    lead: "Prevent silent evasion of file integrity baselines by catching swapped directories, symlinks, and missing baseline roots.",
    updated: "2026-11-29",
    overview: {
      heading: "Closing Subtle Evasion Tricks Against Naive File Hashers",
      summary:
        "Naive integrity scripts that only iterate files inside a directory can miss when an attacker renames a monitored folder, swaps in a symlink or NTFS junction, or replaces a regular file with a directory to hide payload tampering beneath unmodified filenames.",
      context:
        "EndpointRadar (EDR)'s FIM module explicitly validates path types, symlink targets, missing root directories, and directory-replacement anomalies during `fim check`—verified by dedicated unit tests in `open-source/endpointradar-edr/tests`. Instead of passing silently when folders are swapped or unreadable, the checker fails loudly with clear diagnostic alerts.",
    },
    keyChecks: [
      {
        title: "Directory-vs-File Type Validation",
        detail:
          "Verifies that baseline directories remain real directories and monitored files have not silently turned into symlinks, junctions, or unexpected folders.",
        signal: "Explicit tamper alert if filesystem node types change",
      },
      {
        title: "Symlink & Junction Guarding",
        detail:
          "Detects unexpected symlink indirection introduced inside monitored directory trees.",
        signal: "Symlink tamper findings flagged in JSON output",
      },
      {
        title: "Missing Root & Permission Handling",
        detail:
          "Reports unreadable paths or vanished root directories explicitly as errors rather than silently passing.",
        signal: "Fail-loud behavior preventing false-clean FIM reports",
      },
    ],
    workflowSteps: [
      {
        title: "Review FIM Tamper Unit Tests",
        detail:
          "Run `python -m unittest discover -s open-source/endpointradar-edr/tests -v` to verify tamper checks.",
      },
      {
        title: "Protect Baseline JSON Off-Host",
        detail:
          "Store generated baseline manifests on an admin workstation or read-only media.",
      },
      {
        title: "Investigate Any Tamper or Type-Mismatch Alert",
        detail:
          "Treat path-type changes or unexpected symlinks as high-priority incident signals.",
      },
    ],
    remediationAndLimits: {
      heading: "Fail-Loud Integrity Verification",
      remediation:
        "Never ignore unreadable-path warnings, missing roots, or symlink alerts during `fim check` runs—permission tampering or swapped directories are high-priority investigation triggers worth escalating immediately.",
      scopeLimit:
        "User-space SHA-256 FIM cannot prevent an active local administrator from altering files on disk; always keep baseline JSON manifests off the monitored target machine.",
    },
    faqs: [
      {
        question: "What is directory-replacement tampering in FIM?",
        answer:
          "It occurs when a monitored directory or file is swapped with a symlink, junction, or different filesystem object type to evade naive checks.",
      },
      {
        question: "Does EndpointRadar (EDR) silently skip unreadable files during `fim check`?",
        answer:
          "No. Permission errors and inaccessible paths are surfaced explicitly as warnings.",
      },
      {
        question: "Where is the FIM source code located?",
        answer:
          "Under `open-source/endpointradar-edr/src/endpointradar_edr/` under Apache-2.0.",
      },
    ],
    relatedSlugs: ["fim-sha256-endpointradar-edr", "healthcare-workstation-endpointradar-edr", "python-stdlib-endpointradar-edr"],
  },
  {
    slug: "defender-tamper-endpointradar-edr",
    productId: "endpointradar",
    category: "Tech Stacks",
    breadcrumbLabel: "Defender & Tamper Posture",
    title: "Defender & Tamper Protection EDR: EndpointRadar",
    description:
      "Verify Windows Defender real-time protection, signature age, and Tamper Protection status across endpoints using EndpointRadar (EDR).",
    eyebrow: "EndpointRadar (EDR) · Windows Posture",
    h1: "Auditing Windows Defender and Tamper Protection with EndpointRadar (EDR)",
    lead: "Catch silently disabled real-time protection, stale AV signatures, and turned-off Tamper Protection before incidents escalate.",
    updated: "2026-12-01",
    overview: {
      heading: "Verifying Built-In Windows Defenses Actually Stayed Enabled",
      summary:
        "Attackers and misconfigured GPO scripts frequently add broad Defender path exclusions or turn off real-time monitoring and Tamper Protection while leaving desktop tray icons looking normal at a glance.",
      context:
        "EndpointRadar (EDR) queries Windows Defender posture alongside active process, listening socket, and startup persistence telemetry so security teams verify real-time protection, Tamper Protection, and signature freshness in one unified JSON report. Detecting disabled Tamper Protection early warns administrators before exclusions mask wider host intrusion activity.",
    },
    keyChecks: [
      {
        title: "Real-Time Protection & Antispyware State",
        detail:
          "Checks active Microsoft Defender real-time scanning status across managed or local Windows endpoints.",
        signal: "Clear enabled/disabled posture flag in JSON output",
      },
      {
        title: "Tamper Protection Verification",
        detail:
          "Verifies whether Windows Defender Tamper Protection is active to block unauthorized registry/PowerShell AV tampering.",
        signal: "Warning whenever Tamper Protection is disabled or unreadable",
      },
      {
        title: "Signature Freshness & Privilege Transparency",
        detail:
          "Records definition age and surfaces privilege warnings if standard-user permissions block full Defender status reads.",
        signal: "Explicit signature age and permission status",
      },
    ],
    workflowSteps: [
      {
        title: "Run EndpointRadar EDR Elevated on Windows",
        detail:
          "Collect Defender, firewall, patch, and EDR telemetry in one command.",
      },
      {
        title: "Verify Tamper Protection Across Fleet",
        detail:
          "Compare up to 100 endpoint JSON records in `/endpointradar/app` to catch drifted hosts.",
      },
      {
        title: "Restore Controls via Intune / Security Center",
        detail:
          "Re-enable Tamper Protection and investigate any unexplained exclusions or disabled states.",
      },
    ],
    remediationAndLimits: {
      heading: "Keeping Native Windows Controls Tamper-Resistant",
      remediation:
        "Enforce Windows Defender Tamper Protection organization-wide via MDM or Group Policy and investigate any endpoint where Defender was disabled without an approved third-party AV replacement.",
      scopeLimit:
        "If an organization intentionally deploys a third-party AV suite that disables native Defender real-time scanning, review Defender-off findings alongside that endpoint inventory context.",
    },
    faqs: [
      {
        question: "Why check Tamper Protection separately from Real-Time Protection?",
        answer:
          "Without Tamper Protection enabled, local admins or malicious scripts can disable Defender or add exclusions silently.",
      },
      {
        question: "Can standard users see complete Defender Tamper Protection status?",
        answer:
          "Some Windows posture fields require elevation; EndpointRadar (EDR) reports unknown with an explicit warning rather than guessing.",
      },
      {
        question: "Where can users inspect Windows Security Protection History manually?",
        answer:
          "Read our Windows Security Protection History guide for step-by-step Windows UI triage.",
      },
    ],
    relatedSlugs: ["firewall-drift-endpointradar-edr", "windows-patch-lag-endpointradar-edr", "msp-fleet-endpointradar-edr"],
    guideLinks: [
      { label: "Windows Security Protection History", href: "/guides/windows-security-protection-history" },
    ],
  },
  {
    slug: "firewall-drift-endpointradar-edr",
    productId: "endpointradar",
    category: "Tech Stacks",
    breadcrumbLabel: "Firewall Profile Drift",
    title: "Windows Firewall Profile EDR Audit: EndpointRadar",
    description:
      "Check Domain, Private, and Public Windows Defender Firewall profiles alongside listening sockets using EndpointRadar (EDR).",
    eyebrow: "EndpointRadar (EDR) · Firewall Posture",
    h1: "Detecting Windows Firewall Profile Drift with EndpointRadar (EDR)",
    lead: "Verify that Domain, Private, and Public firewall profiles stay enabled—especially on endpoints running wildcard `0.0.0.0` listeners.",
    updated: "2026-11-29",
    overview: {
      heading: "Catching Disabled Public and Private Firewalls Before Travel",
      summary:
        "Developers and IT staff often disable the Windows Private or Public firewall temporarily while debugging a printer, SMB share, or local server—and forget to turn it back on before connecting to airport or hotel Wi-Fi.",
      context:
        "EndpointRadar (EDR) checks all three Windows Defender Firewall profiles in the same pass as socket-to-PID mapping, exposing dangerous combinations of disabled Public/Private firewalls and `0.0.0.0` services immediately. IT responders verify domain, private, and traveling public profile states cleanly without trusting generic tray indicators.",
    },
    keyChecks: [
      {
        title: "Domain, Private & Public Profile Audit",
        detail:
          "Reports individual enabled/disabled status for each of the three Windows firewall profiles.",
        signal: "Per-profile boolean posture without collapsing gaps",
      },
      {
        title: "Socket Exposure Correlation",
        detail:
          "Pairs disabled firewall findings with active wildcard `0.0.0.0` listening ports on the same host.",
        signal: "High-priority exposure picture for traveling laptops",
      },
      {
        title: "Fleet Drift Comparison",
        detail:
          "Tracks firewall posture across up to 100 imported host records in the browser workspace.",
        signal: "Fast identification of non-compliant hosts",
      },
    ],
    workflowSteps: [
      {
        title: "Scan Windows Hosts Locally or Over WinRM",
        detail:
          "Run `endpointradar_edr scan --format json` across target endpoints.",
      },
      {
        title: "Check Public Profile First on Laptops",
        detail:
          "Ensure Public and Private profiles remain enabled even when Domain policies don't apply off-VPN.",
      },
      {
        title: "Document Exceptions Formally",
        detail:
          "Follow BugSnaps' firewall review guide to replace blanket profile disables with narrow port rules.",
      },
    ],
    remediationAndLimits: {
      heading: "Narrow Rules Over Disabling Firewalls",
      remediation:
        "Never turn off an entire Windows Defender Firewall profile for troubleshooting; add narrowly scoped inbound rules restricted to local trusted subnets or specific signed binaries instead.",
      scopeLimit:
        "EndpointRadar (EDR) checks host Windows Firewall profile status locally or over WinRM rather than auditing upstream corporate perimeter hardware firewalls or cloud security groups.",
    },
    faqs: [
      {
        question: "Why check all three Windows Firewall profiles (Domain, Private, Public)?",
        answer:
          "A laptop protected on the Domain profile at the office switches to the Public profile on cafe Wi-Fi; if Public is disabled, the laptop sits exposed.",
      },
      {
        question: "Can we read more about reviewing Windows firewall exceptions?",
        answer:
          "Yes, see BugSnaps' Windows firewall profile review guide.",
      },
      {
        question: "Does EndpointRadar (EDR) modify Windows Firewall rules automatically?",
        answer:
          "No. It performs read-only telemetry and posture inspection so administrators stay in control of changes.",
      },
    ],
    relatedSlugs: ["wildcard-socket-endpointradar-edr", "defender-tamper-endpointradar-edr", "hybrid-office-endpointradar-edr"],
    guideLinks: [
      { label: "Windows firewall profile review", href: "/guides/windows-firewall-profile-review" },
    ],
  },
  {
    slug: "windows-patch-lag-endpointradar-edr",
    productId: "endpointradar",
    category: "Tech Stacks",
    breadcrumbLabel: "Windows Patch Lag",
    title: "Windows Patch Lag & KB Posture: EndpointRadar",
    description:
      "Measure Windows hotfix age and patch lag alongside EDR telemetry using EndpointRadar (EDR) to catch unpatched laptops fast.",
    eyebrow: "EndpointRadar (EDR) · Patch Hygiene",
    h1: "Auditing Windows Patch Age and Missing Hotfix Lag in EndpointRadar (EDR)",
    lead: "Spot workstations falling behind monthly Patch Tuesday updates alongside LOLBin, persistence, and Defender posture checks.",
    updated: "2026-11-28",
    overview: {
      heading: "Finding Stale Laptops That Quietly Dropped Off WSUS or Intune",
      summary:
        "Broken Windows Update agents, nearly full system drives, and endlessly postponed reboots silently leave corporate laptops months behind critical security patches—even when central MDM dashboards claim green check-ins.",
      context:
        "EndpointRadar (EDR) inspects installed Windows hotfix history directly on the endpoint during telemetry runs, flagging patch age lag cleanly in JSON and SARIF outputs alongside Defender and firewall posture. Querying local disk hotfix records catches laptops whose update agents quietly stalled despite appearing online in MDM.",
    },
    keyChecks: [
      {
        title: "Latest Installed Hotfix & Age Calculation",
        detail:
          "Reads Windows QuickFixEngineering/hotfix timestamps directly on the local or WinRM host to calculate exact days since the last installed OS patch.",
        signal: "Objective patch-age measurement independent of stale MDM caches",
      },
      {
        title: "Pending Reboot & Posture Context",
        detail:
          "Surfaces patch lag alongside Defender signature age and firewall status for holistic host hygiene.",
        signal: "Combined Windows health snapshot per machine",
      },
      {
        title: "100-Host Fleet Comparison",
        detail:
          "Imports scans from dozens of laptops into `/endpointradar/app` to sort oldest patch dates first.",
        signal: "Immediate remediation queue for IT",
      },
    ],
    workflowSteps: [
      {
        title: "Collect Host Posture Locally or via WinRM",
        detail:
          "Run `endpointradar_edr scan` across managed Windows desktops and servers.",
      },
      {
        title: "Sort by Patch Age in Browser Workspace",
        detail:
          "Identify laptops exceeding your internal 30-day patch SLA.",
      },
      {
        title: "Verify Remediation After Patch Tuesday",
        detail:
          "Follow up with another quick scan after updates install and systems reboot.",
      },
    ],
    remediationAndLimits: {
      heading: "Honest Patch Visibility",
      remediation:
        "Enforce automatic reboot deadlines after monthly Patch Tuesday updates, clear stuck Windows Update caches, and audit laptops returning from extended travel or leave.",
      scopeLimit:
        "EndpointRadar (EDR) checks OS hotfix recency directly on the endpoint rather than enumerating full third-party software inventories like browser, runtime, or PDF reader versions.",
    },
    faqs: [
      {
        question: "Why check patch lag on the host if WSUS or Intune already reports status?",
        answer:
          "Endpoint-side hotfix checks confirm what actually installed on disk, catching stale or broken update agents.",
      },
      {
        question: "Where can IT teams read BugSnaps' Windows update checklist?",
        answer:
          "See our Windows update posture review guide for evidence collection and follow-up steps.",
      },
      {
        question: "Does EndpointRadar (EDR) force system reboots?",
        answer:
          "No, EndpointRadar (EDR) is purely observational telemetry and posture inspection.",
      },
    ],
    relatedSlugs: ["defender-tamper-endpointradar-edr", "secure-boot-bitlocker-endpointradar-edr", "contractor-laptop-endpointradar-edr"],
    guideLinks: [
      { label: "Windows update posture review", href: "/guides/windows-update-posture-review" },
    ],
  },
  {
    slug: "secure-boot-bitlocker-endpointradar-edr",
    productId: "endpointradar",
    category: "Tech Stacks",
    breadcrumbLabel: "Secure Boot & BitLocker",
    title: "Secure Boot & BitLocker Audits: EndpointRadar",
    description:
      "Verify Windows Secure Boot and BitLocker drive encryption posture with EndpointRadar (EDR)—with honest privilege warnings on standard runs.",
    eyebrow: "EndpointRadar (EDR) · Hardware & Disk Posture",
    h1: "Verifying Secure Boot and BitLocker Drive Encryption in EndpointRadar (EDR)",
    lead: "Confirm boot integrity and full-disk encryption across corporate Windows laptops without guesswork or silent permission failures.",
    updated: "2026-11-27",
    overview: {
      heading: "Closing Compliance Gaps on Traveling Company Laptops",
      summary:
        "Full-disk encryption and UEFI Secure Boot are baseline controls for ISO 27001, SOC 2 readiness, and lost-device protection—yet newly imaged laptops, BIOS resets, or standard-user reinstalls frequently leave BitLocker suspended, unescrowed, or disabled silently.",
      context:
        "EndpointRadar (EDR) checks UEFI Secure Boot and BitLocker volume encryption during elevated Windows posture scans, explicitly distinguishing verified encrypted states from `unknown` when executed without administrator privileges. Auditors receive accurate drive-protection evidence across traveling endpoints instead of silent permission guesswork.",
    },
    keyChecks: [
      {
        title: "BitLocker Volume Protection Status",
        detail:
          "Checks OS drive encryption, conversion percentage, and active protection status when executed with administrator privileges locally or via WinRM.",
        signal: "Explicit encrypted, suspended, off, or privilege-unknown verdict",
      },
      {
        title: "UEFI Secure Boot Check",
        detail:
          "Inspects Secure Boot enforcement state to verify firmware-to-OS boot chain integrity.",
        signal: "Enabled/disabled Secure Boot posture field",
      },
      {
        title: "Explicit Privilege Guardrails",
        detail:
          "Never reports BitLocker as healthy when standard-user permissions block WMI/manage-bde queries.",
        signal: "Clear `unknown` status plus privilege warning message",
      },
    ],
    workflowSteps: [
      {
        title: "Execute Elevated CLI Scan",
        detail:
          "Run `endpointradar_edr scan` from an elevated PowerShell or WinRM session.",
      },
      {
        title: "Flag Unencrypted or Suspended Volumes",
        detail:
          "Identify laptops where BitLocker protection is off or awaiting key backup.",
      },
      {
        title: "Re-Scan & Archive Posture Evidence",
        detail:
          "Import verified encrypted snapshots into `/endpointradar/app` for audit logs.",
      },
    ],
    remediationAndLimits: {
      heading: "Transparent Privilege Reporting",
      remediation:
        "Escrow BitLocker recovery keys securely in your directory or MDM before enabling volume encryption, keep UEFI Secure Boot locked with firmware passwords where required, and archive elevated EndpointRadar (EDR) JSON scans for audit verification.",
      scopeLimit:
        "BitLocker status queries require administrator elevation on Windows; standard-user scans accurately report `unknown` with explicit privilege warnings rather than assuming compliance.",
    },
    faqs: [
      {
        question: "Why did BitLocker show `unknown` when I ran EndpointRadar as a normal user?",
        answer:
          "Windows restricts BitLocker volume status queries to administrators. Run elevated (or via admin WinRM) to read exact encryption status.",
      },
      {
        question: "Does EndpointRadar (EDR) collect BitLocker recovery keys?",
        answer:
          "No. It checks encryption posture status only and never extracts or transmits recovery keys.",
      },
      {
        question: "Can we verify Secure Boot across contractor Windows laptops?",
        answer:
          "Yes, run the standalone Apache-2.0 CLI during onboarding checks.",
      },
    ],
    relatedSlugs: ["legal-endpoint-endpointradar-edr", "contractor-laptop-endpointradar-edr", "standard-vs-admin-endpointradar-edr"],
  },
  {
    slug: "legacy-smb-service-endpointradar-edr",
    productId: "endpointradar",
    category: "Tech Stacks",
    breadcrumbLabel: "Legacy SMB & Service Posture",
    title: "Legacy Service & Port Posture: EndpointRadar EDR",
    description:
      "Detect exposed SMB, RDP, and legacy Windows listeners alongside firewall posture using EndpointRadar (EDR) local and WinRM audits.",
    eyebrow: "EndpointRadar (EDR) · Service Hardening",
    h1: "Spotting Exposed SMB, RDP, and Legacy Service Listeners with EndpointRadar (EDR)",
    lead: "Identify unnecessary file-sharing, remote desktop, and legacy port bindings on Windows endpoints before lateral movement happens.",
    updated: "2026-11-25",
    overview: {
      heading: "Reducing Lateral Movement Surface on Workstations and Servers",
      summary:
        "Workstations rarely need open SMB (445), NetBIOS (139), RPC (135), or unrestricted RDP (3389) listeners reachable over Public or untrusted Private networks—yet legacy imaging scripts leave them listening on `0.0.0.0`.",
      context:
        "EndpointRadar (EDR) pairs socket-to-PID port enumeration with Windows Firewall profile checks and autorun persistence reviews so IT teams spot exposed lateral-movement ports quickly. Pinpointing whether port 445 or 3389 is shielded by active firewall profiles speeds endpoint hardening across branch offices.",
    },
    keyChecks: [
      {
        title: "SMB, RDP & Legacy Port Visibility",
        detail:
          "Enumerates active TCP/UDP listeners including ports 135, 139, 445, and 3389 tied directly to owning process IDs and executable names.",
        signal: "Clear port, protocol, and wildcard-bind classification",
      },
      {
        title: "Firewall Exposure Cross-Check",
        detail:
          "Displays Domain, Private, and Public firewall states right next to listening service ports.",
        signal: "Immediate context on whether host firewalls guard exposed services",
      },
      {
        title: "Startup Service & Persistence Review",
        detail:
          "Inventories autorun scripts and scheduled tasks that may relaunch legacy remote-support daemons.",
        signal: "Persistence trail tied to unauthorized services",
      },
    ],
    workflowSteps: [
      {
        title: "Scan Endpoints via Local CLI or WinRM",
        detail:
          "Collect socket and firewall telemetry across workstations and Windows servers.",
      },
      {
        title: "Audit Exposed 445/3389 Listeners",
        detail:
          "Disable unnecessary SMBv1/file sharing on laptops and restrict RDP to bastion/VPN IPs.",
      },
      {
        title: "Verify Hardened Posture",
        detail:
          "Re-run scan and compare before/after records in `/endpointradar/app`.",
      },
    ],
    remediationAndLimits: {
      heading: "Hardening Against Lateral Movement",
      remediation:
        "Block inbound SMB (445), NetBIOS, and RDP (3389) on Public and untrusted Private workstation profiles, enforce Network Level Authentication, and disable legacy SMBv1 features cleanly.",
      scopeLimit:
        "Host socket-to-PID checks verify local listening state and firewall profiles rather than actively exploiting SMB or RDP services over the network; pair with network segmentation.",
    },
    faqs: [
      {
        question: "Why check port 445 and 3389 from the host rather than a network scanner?",
        answer:
          "Host-side EndpointRadar (EDR) sees both the listening socket and the exact local firewall profile state regardless of NAT or VPN.",
      },
      {
        question: "Does EndpointRadar (EDR) disable SMBv1 automatically?",
        answer:
          "No, EndpointRadar reports telemetry read-only so administrators apply configuration changes safely via GPO or MDM.",
      },
      {
        question: "Can we export findings in SARIF 2.1.0?",
        answer:
          "Yes, pass `--format sarif` to the EndpointRadar CLI.",
      },
    ],
    relatedSlugs: ["wildcard-socket-endpointradar-edr", "firewall-drift-endpointradar-edr", "pre-engagement-hygiene-endpointradar-edr"],
  },
  {
    slug: "standard-vs-admin-endpointradar-edr",
    productId: "endpointradar",
    category: "Tech Stacks",
    breadcrumbLabel: "Privilege Transparency",
    title: "Standard vs Admin EDR Scans: EndpointRadar",
    description:
      "Understand how EndpointRadar (EDR) handles standard-user vs. administrator privileges—never hiding visibility gaps behind fake clean passes.",
    eyebrow: "EndpointRadar (EDR) · Honest Telemetry",
    h1: "Privilege Transparency in EndpointRadar (EDR): Standard User vs. Admin",
    lead: "See exactly which EDR telemetry fields succeed unprivileged and which report explicit `unknown` warnings without admin rights.",
    updated: "2026-11-29",
    overview: {
      heading: "Why Fail-Loud Privilege Warnings Matter in Endpoint Tools",
      summary:
        "Many lightweight endpoint scripts run as a standard user, fail silently when Windows denies access to BitLocker or elevated process command lines, and output a misleading green '0 issues found' summary.",
      context:
        "EndpointRadar (EDR) distinguishes missing privileges explicitly: standard-user runs still inspect user-owned processes, sockets, and HKCU persistence while marking elevated-only fields like BitLocker as `unknown` with structured warnings.",
    },
    keyChecks: [
      {
        title: "Explicit `unknown` State Marking",
        detail:
          "Sets restricted posture fields (such as BitLocker or system command lines) to `unknown` rather than false `ok`.",
        signal: "Clear `warnings` array explaining which checks needed elevation",
      },
      {
        title: "Non-Elevated Baseline Value",
        detail:
          "Still captures user-level processes, listening sockets, HKCU Run keys, Defender summary, and FIM on user directories.",
        signal: "Useful unprivileged triage when admin rights aren't available yet",
      },
      {
        title: "Full Elevated Posture Mode",
        detail:
          "Unlocks cross-user command lines, BitLocker state, and system-wide scheduled task actions when run elevated or via admin WinRM.",
        signal: "Complete host telemetry without privilege blind spots",
      },
    ],
    workflowSteps: [
      {
        title: "Choose Privilege Level Matching Task",
        detail:
          "Use standard-user scans for quick user-space checks, or elevate for full fleet posture audits.",
      },
      {
        title: "Inspect `warnings` Field in JSON Output",
        detail:
          "Review any logged permission constraints before treating an audit as complete.",
      },
      {
        title: "Re-Run Elevated When Compliance Evidence Requires It",
        detail:
          "Ensure BitLocker and full command lines show verified states for audit artifacts.",
      },
    ],
    remediationAndLimits: {
      heading: "Honesty Over Cosmetic Green Dashboards",
      remediation:
        "Always inspect the `warnings` block in EndpointRadar (EDR) JSON outputs and run elevated local or WinRM administrator collection whenever formal compliance or incident posture evidence is required.",
      scopeLimit:
        "OS kernel boundaries intentionally prevent standard users from inspecting other users' elevated process arguments or BitLocker volume protection status cleanly.",
    },
    faqs: [
      {
        question: "Can a non-admin user run EndpointRadar (EDR) at all?",
        answer:
          "Yes, standard users can run the CLI on user-accessible processes, sockets, HKCU persistence, and user FIM paths—and EndpointRadar clearly flags anything requiring admin elevation.",
      },
      {
        question: "What requires administrator elevation on Windows?",
        answer:
          "Reading elevated process command lines belonging to SYSTEM/other users and querying BitLocker encryption status typically require admin privileges.",
      },
      {
        question: "Are privilege warnings included in the browser workspace?",
        answer:
          "Yes, `/endpointradar/app` surfaces scan warnings alongside posture and detection findings.",
      },
    ],
    relatedSlugs: ["secure-boot-bitlocker-endpointradar-edr", "winrm-agentless-endpointradar-edr", "audit-readiness-endpointradar-edr"],
  },
  {
    slug: "sarif-export-endpointradar-edr",
    productId: "endpointradar",
    category: "Tech Stacks",
    breadcrumbLabel: "SARIF 2.1.0 Export",
    title: "SARIF 2.1.0 EDR Exports in EndpointRadar",
    description:
      "Export EndpointRadar (EDR) LOLBin, socket, persistence, and FIM findings as standard SARIF 2.1.0 JSON for security pipelines and audits.",
    eyebrow: "EndpointRadar (EDR) · Open Standards",
    h1: "Exporting EndpointRadar (EDR) Findings in SARIF 2.1.0 Format",
    lead: "Generate schema-compliant SARIF 2.1.0 outputs from endpoint telemetry alongside EndpointRadar workspace JSON.",
    updated: "2026-11-30",
    overview: {
      heading: "Interoperable Endpoint Telemetry Without Vendor Lock-In",
      summary:
        "Proprietary binary agent logs trap security teams inside one console. When responders want to correlate endpoint LOLBin hits, socket exposures, persistence items, and FIM drift inside existing security viewers or CI/audit archives, open standards matter.",
      context:
        "EndpointRadar (EDR) natively exports both workspace-compatible JSON (for `/endpointradar/app`) and OASIS SARIF 2.1.0 directly from its Apache-2.0 Python CLI without requiring paid export add-ons or proprietary converters. Security engineering teams feed deterministic rule IDs and MITRE ATT&CK references into standard SARIF viewers or archival audit pipelines.",
    },
    keyChecks: [
      {
        title: "SARIF 2.1.0 Schema Compliance",
        detail:
          "Serializes deterministic rules, MITRE ATT&CK metadata, severity levels, and host or file locations into standard SARIF 2.1.0 runs.",
        signal: "Valid SARIF 2.1.0 JSON ready for any compatible viewer",
      },
      {
        title: "Workspace JSON Compatibility",
        detail:
          "Produces JSON directly consumable by `/endpointradar/app` (up to 100 scan records compared free in-browser).",
        signal: "Dual-format flexibility for humans and tooling",
      },
      {
        title: "Deterministic Rule IDs",
        detail:
          "Assigns stable rule identifiers across LOLBin, socket, persistence, FIM, and Windows posture checks.",
        signal: "Consistent cross-scan tracking and suppression",
      },
    ],
    workflowSteps: [
      {
        title: "Run Scan With `--format sarif`",
        detail:
          "Execute `python open-source/endpointradar-edr/src/endpointradar_edr scan --format sarif --output edr.sarif`.",
      },
      {
        title: "Archive or Inspect in SARIF Viewers",
        detail:
          "Load SARIF results into internal security dashboards or engineering issue trackers.",
      },
      {
        title: "Pair JSON Runs With Tab-Local Workspace",
        detail:
          "Export JSON when comparing host posture side-by-side inside `/endpointradar/app`.",
      },
    ],
    remediationAndLimits: {
      heading: "Open Formats Built From Day One",
      remediation:
        "Version-control sanitized baseline rule IDs, pair SARIF 2.1.0 outputs with engineering review workflows, and archive JSON/SARIF snapshots alongside incident closure tickets so security and compliance trails stay consistent.",
      scopeLimit:
        "The free `/endpointradar/app` browser workspace imports EndpointRadar JSON scan schemas specifically; pass `--format json` when comparing up to 100 endpoint snapshots in-browser.",
    },
    faqs: [
      {
        question: "Why does EndpointRadar (EDR) support SARIF 2.1.0?",
        answer:
          "SARIF 2.1.0 is an OASIS standard allowing teams to consume EDR rule findings in standard security viewers without custom parsers.",
      },
      {
        question: "Can we output both JSON and SARIF from the CLI?",
        answer:
          "Yes, specify `--format json` for browser workspace comparison or `--format sarif` for SARIF 2.1.0.",
      },
      {
        question: "Is SARIF export restricted to the paid Managed plan?",
        answer:
          "No—it is built straight into the free Apache-2.0 open-source Python CLI.",
      },
    ],
    relatedSlugs: ["engineering-dev-endpointradar-edr", "apache2-cli-endpointradar-edr", "tab-workspace-endpointradar-edr"],
  },
  {
    slug: "winrm-agentless-endpointradar-edr",
    productId: "endpointradar",
    category: "Deployment & Regional",
    breadcrumbLabel: "Agentless WinRM Mode",
    title: "Agentless WinRM Windows EDR: EndpointRadar",
    description:
      "Collect EndpointRadar (EDR) LOLBin, persistence, socket, and Windows posture telemetry remotely over WinRM without deploying kernel agents.",
    eyebrow: "EndpointRadar (EDR) · Agentless Collection",
    h1: "Agentless Remote Windows EDR Collection Over WinRM",
    lead: "Run EndpointRadar (EDR) against remote Windows workstations and servers over WinRM without pre-installing persistent endpoint drivers.",
    updated: "2026-12-01",
    overview: {
      heading: "Fast Remote Triage When Deploying Agents Takes Weeks",
      summary:
        "During M&A due diligence, rapid incident response, or MSP client onboarding, teams often need telemetry from Windows hosts immediately—long before a permanent MDM or persistent kernel agent rollout can be tested and approved.",
      context:
        "EndpointRadar (EDR) supports agentless WinRM collection alongside local Python CLI execution, pulling LOLBin detections, socket-to-PID mappings, startup persistence, and Windows posture snapshots into JSON and SARIF cleanly. Responders sweep dozens of domain-joined servers over authenticated HTTPS WinRM without leaving persistent services behind.",
    },
    keyChecks: [
      {
        title: "Zero Persistent Kernel Footprint",
        detail:
          "Collects telemetry over authorized WinRM sessions without leaving background services or kernel drivers behind.",
        signal: "Clean point-in-time remote collection artifact",
      },
      {
        title: "Full Windows Posture & Persistence",
        detail:
          "Captures Defender, Tamper Protection, firewall profiles, patch age, Run keys, scheduled tasks, and listening sockets.",
        signal: "Unified host posture + EDR telemetry snapshot",
      },
      {
        title: "Centralized Browser Workspace Diffing",
        detail:
          "Pulls collected JSON files back to your analyst machine for 100-record tab-local comparison.",
        signal: "Multi-host fleet visibility from a single analyst station",
      },
    ],
    workflowSteps: [
      {
        title: "Verify Authorized WinRM Management Scope",
        detail:
          "Confirm administrative WinRM/HTTPS access is permitted on your internal Windows subnet.",
      },
      {
        title: "Collect Remote JSON Snapshots",
        detail:
          "Run EndpointRadar (EDR) collection across target Windows hosts cleanly.",
      },
      {
        title: "Inspect & Compare in `/endpointradar/app`",
        detail:
          "Load collected host snapshots into the browser workspace to triage anomalies.",
      },
    ],
    remediationAndLimits: {
      heading: "Securing WinRM Management Paths",
      remediation:
        "Restrict WinRM (ports 5985/5986) strictly to encrypted HTTPS transport, enforce Kerberos or certificate authentication, and allow WinRM connections exclusively from dedicated administrative jump hosts.",
      scopeLimit:
        "Agentless WinRM mode requires existing WinRM reachability and valid administrative credentials inside managed subnets; it provides point-in-time EDR telemetry rather than a 24/7 blocking driver.",
    },
    faqs: [
      {
        question: "Does WinRM mode require opening WinRM to the public internet?",
        answer:
          "Never expose WinRM publicly. Use WinRM strictly inside internal management networks, VPNs, or jump hosts over HTTPS.",
      },
      {
        question: "What if WinRM is disabled on remote traveling laptops?",
        answer:
          "Run the standalone zero-dependency Python CLI directly on the laptop locally and import the resulting JSON.",
      },
      {
        question: "Can MSPs use WinRM mode across client domains?",
        answer:
          "Yes, provided client authorization and administrative WinRM access exist inside the client management network.",
      },
    ],
    relatedSlugs: ["msp-fleet-endpointradar-edr", "tab-workspace-endpointradar-edr", "hybrid-office-endpointradar-edr"],
  },
  {
    slug: "tab-workspace-endpointradar-edr",
    productId: "endpointradar",
    category: "Deployment & Regional",
    breadcrumbLabel: "100-Record Browser Workspace",
    title: "100-Record EDR Workspace Free: EndpointRadar",
    description:
      "Import up to 100 EndpointRadar (EDR) JSON scan records free into your browser workspace—filter findings and compare host drift tab-locally.",
    eyebrow: "EndpointRadar (EDR) · Browser Workspace",
    h1: "Inspecting and Comparing Up to 100 EDR Scans Free in Browser Workspace",
    lead: "Load EndpointRadar (EDR) CLI JSON exports straight into `/endpointradar/app` to filter LOLBins, sockets, and posture drift tab-locally.",
    updated: "2026-11-30",
    overview: {
      heading: "Visual Triage Without Mandatory Cloud Telemetry Ingestion",
      summary:
        "Command-line JSON output is great for automation, but human responders need sortable tables, severity filters, and side-by-side host comparisons—without paying enterprise SIEM ingest fees just to review 30 laptops.",
      context:
        "The free EndpointRadar (EDR) browser workspace (`/endpointradar/app`) lets you import up to 100 JSON scan records directly inside your browser tab to filter findings and compare drift locally.",
    },
    keyChecks: [
      {
        title: "Tab-Local JSON Ingestion (Up to 100 Scans)",
        detail:
          "Parses EndpointRadar CLI JSON scans directly in browser memory for instant filtering without cloud storage.",
        signal: "Zero-cost visual triage for up to 100 endpoint snapshots",
      },
      {
        title: "Severity & Category Filtering",
        detail:
          "Filters across LOLBin detections, wildcard sockets, persistence items, FIM drift, and Windows posture warnings.",
        signal: "Fast spotlight on highest-risk endpoints",
      },
      {
        title: "Cross-Scan Posture Comparison",
        detail:
          "Compares successive snapshots from the same machine or across different hosts in one fleet.",
        signal: "Clear visibility into newly introduced listeners or persistence",
      },
    ],
    workflowSteps: [
      {
        title: "Generate JSON Scans via Python CLI",
        detail:
          "Run `endpointradar_edr scan --format json --output host1.json` on target machines.",
      },
      {
        title: "Import Into `/endpointradar/app`",
        detail:
          "Drop up to 100 JSON scan files into the free EndpointRadar browser workspace.",
      },
      {
        title: "Move to EndpointRadar Managed for Retention",
        detail:
          "Move to EndpointRadar Managed (₹399/mo or US$3.99/mo, or yearly, after a 7-day free trial) when teams need a persistent shared workspace.",
      },
    ],
    remediationAndLimits: {
      heading: "Privacy-First Free Workspace Design",
      remediation:
        "Export sanitized JSON summaries for incident or audit tickets before closing your tab-local `/endpointradar/app` browser workspace session.",
      scopeLimit:
        "The free EndpointRadar (EDR) browser workspace holds up to 100 imported records tab-locally in browser memory rather than retaining long-term telemetry inside a multi-tenant cloud database.",
    },
    faqs: [
      {
        question: "Is the 100-record EndpointRadar (EDR) browser workspace really free?",
        answer:
          "Yes, importing and comparing up to 100 CLI JSON scan records in `/endpointradar/app` is free.",
      },
      {
        question: "What does EndpointRadar Managed add over the free tier?",
        answer:
          "EndpointRadar Managed (₹399/mo or US$3.99/mo, or ₹2,999 / US$29.99 a year, after a 7-day free trial) adds a shared workspace (beta) where enrolled devices upload their scans, with alerts and teammates. Automatic scheduled scans are still in beta.",
      },
      {
        question: "Do I need an internet connection to run the underlying CLI scans?",
        answer:
          "No, the Apache-2.0 CLI runs completely offline and writes local JSON files you can import later.",
      },
    ],
    relatedSlugs: ["apache2-cli-endpointradar-edr", "multi-host-diff-endpointradar-edr", "sarif-export-endpointradar-edr"],
  },
  {
    slug: "apache2-cli-endpointradar-edr",
    productId: "endpointradar",
    category: "Deployment & Regional",
    breadcrumbLabel: "Apache-2.0 Open-Source CLI",
    title: "Apache-2.0 Python EDR CLI: EndpointRadar",
    description:
      "Inspect and run BugSnaps' open-source EndpointRadar (EDR) Python package locally under Apache-2.0—zero mandatory external dependencies.",
    eyebrow: "EndpointRadar (EDR) · Open-Source Package",
    h1: "Inside the Apache-2.0 EndpointRadar (EDR) Open-Source Python Package",
    lead: "Audit every detection rule, run built-in `unittest` suites, and collect host EDR telemetry locally with zero proprietary black boxes.",
    updated: "2026-12-01",
    overview: {
      heading: "Verifiable Open-Source EDR Telemetry You Can Read Line by Line",
      summary:
        "Security teams rightly distrust opaque proprietary endpoint binaries they cannot read or verify before executing on sensitive developer, finance, or executive workstations.",
      context:
        "Living locally at `open-source/endpointradar-edr/`, EndpointRadar (EDR) is licensed under Apache-2.0 (`LICENSE` included at both repository root and package level), built in clean Python 3.9+ standard library with comprehensive unit tests covering rules, FIM, and posture checks. Internal security teams review every collector and regex rule before authorizing host execution.",
    },
    keyChecks: [
      {
        title: "Readable `rules.py` & Collectors",
        detail:
          "Inspect exact MITRE ATT&CK LOLBin patterns, socket parsers, persistence collectors, and FIM logic directly in Python source.",
        signal: "100% auditable code with zero obfuscated binaries",
      },
      {
        title: "Self-Contained `unittest` Test Suite",
        detail:
          "Includes local unit tests verifying rules, FIM tamper checks, SARIF schema, and posture parsing offline.",
        signal: "Reproducible local test verification via `python -m unittest`",
      },
      {
        title: "Zero Mandatory Third-Party Deps",
        detail:
          "Runs cleanly on Python 3.9+ stdlib (`psutil` optional), avoiding supply-chain bloat.",
        signal: "Minimal footprint suitable for restricted systems",
      },
    ],
    workflowSteps: [
      {
        title: "Run the Package Unit Tests First",
        detail:
          "Execute `python -m unittest discover -s open-source/endpointradar-edr/tests -v` to confirm clean local checks.",
      },
      {
        title: "Run a Safe Non-Saving Scan",
        detail:
          "Test `python open-source/endpointradar-edr/src/endpointradar_edr scan --format json --no-save --quiet --output scan.json`.",
      },
      {
        title: "Explore `/open-source` & `/community`",
        detail:
          "Review contribution tracks for adding new MITRE ATT&CK rules and test fixtures.",
      },
    ],
    remediationAndLimits: {
      heading: "Transparent Open-Source Boundaries",
      remediation:
        "Review `pyproject.toml`, `README.md`, `rules.py`, and `LICENSE` in `open-source/endpointradar-edr/` and run the built-in unit test suite locally before packaging internally for your fleet.",
      scopeLimit:
        "The Apache-2.0 open-source CLI covers local and WinRM point-in-time Endpoint Detection and Response telemetry and Windows posture rather than kernel-mode continuous blocking.",
    },
    faqs: [
      {
        question: "What license governs the EndpointRadar (EDR) Python package?",
        answer:
          "It is licensed under the permissive Apache License, Version 2.0 (`LICENSE` in both repository root and `open-source/endpointradar-edr/`).",
      },
      {
        question: "Does EndpointRadar (EDR) require `pip install` of dozens of packages?",
        answer:
          "No. Python 3.9+ standard library is sufficient out of the box (`psutil` is strictly optional).",
      },
      {
        question: "Where is the package documented on the website?",
        answer:
          "Both `/open-source` and `/endpointradar` document installation, CLI flags, capabilities, and limitations.",
      },
    ],
    relatedSlugs: ["python-stdlib-endpointradar-edr", "sarif-export-endpointradar-edr", "tab-workspace-endpointradar-edr"],
    guideLinks: [
      { label: "Open-source EDR docs", href: "/open-source" },
    ],
  },
  {
    slug: "incident-responder-endpointradar-edr",
    productId: "endpointradar",
    category: "Team Roles",
    breadcrumbLabel: "Incident First Responders",
    title: "First-Responder EDR Triage: EndpointRadar",
    description:
      "Capture volatile LOLBin processes, open sockets, startup persistence, and Windows posture in one rapid snapshot with EndpointRadar (EDR).",
    eyebrow: "EndpointRadar (EDR) · Incident Response",
    h1: "First-Responder Host Triage with EndpointRadar (EDR)",
    lead: "Grab a fast, non-destructive JSON snapshot of running processes, listening ports, persistence, and Defender state during early IR.",
    updated: "2026-12-01",
    overview: {
      heading: "Getting Clear Host Facts in the First 5 Minutes of an Incident",
      summary:
        "When an employee clicks a phishing attachment or an unusual outbound alert fires on a host without a heavy enterprise EDR agent installed, responders need fast, repeatable host facts before volatile processes exit.",
      context:
        "EndpointRadar (EDR) runs directly from read-only media or an admin WinRM session with zero pip installs, capturing LOLBin command lines, socket-to-PID mappings, Registry/Task persistence, and Windows Defender posture in seconds.",
    },
    keyChecks: [
      {
        title: "Volatile Process & LOLBin Capture",
        detail:
          "Records active command lines and matches PowerShell, `certutil`, `bitsadmin`, and `mshta` rules immediately.",
        signal: "Timestamped process evidence before rebooting or isolating",
      },
      {
        title: "Active Listener & Persistence Snapshot",
        detail:
          "Captures listening TCP/UDP sockets mapped to PIDs alongside Run keys and scheduled tasks.",
        signal: "Fast view of C2 listeners or reboot survival mechanisms",
      },
      {
        title: "Defender & Tamper State Check",
        detail:
          "Confirms whether an attacker disabled Windows Defender or firewall profiles during intrusion.",
        signal: "Security control tampering clues in the same JSON artifact",
      },
    ],
    workflowSteps: [
      {
        title: "Execute Elevated Telemetry Snapshot Before Reboot",
        detail:
          "Run `endpointradar_edr scan --format json --output ir-host.json` to preserve active state.",
      },
      {
        title: "Check FIM Drift If Baselines Exist",
        detail:
          "Run `fim check` against pre-established baselines on sensitive directories.",
      },
      {
        title: "Pair With PhishLens If Intrusion Started via Email",
        detail:
          "Analyze the originating link and `.eml` headers with PhishLens to close the initial vector.",
      },
    ],
    remediationAndLimits: {
      heading: "Triage Before Full Disk Forensics",
      remediation:
        "Preserve the EndpointRadar (EDR) JSON snapshot, FIM comparison outputs, and originating phishing `.eml` exhibit before wiping, isolating, or re-imaging compromised endpoints.",
      scopeLimit:
        "EndpointRadar (EDR) captures user-space and WinRM host telemetry cleanly without altering state, rather than acquiring full RAM memory dumps or raw disk forensic images.",
    },
    faqs: [
      {
        question: "Should responders reboot a suspected compromised Windows machine before scanning?",
        answer:
          "No—capture volatile running processes and listening sockets with EndpointRadar (EDR) before rebooting whenever safe to do so.",
      },
      {
        question: "Can responders run EndpointRadar (EDR) from read-only media using `--no-save`?",
        answer:
          "Yes, pass `--no-save` and `--output` to write the JSON artifact directly to your designated response folder.",
      },
      {
        question: "Does EndpointRadar (EDR) isolate network adapters automatically?",
        answer:
          "No. It is non-destructive collection telemetry; responders apply containment actions manually.",
      },
    ],
    relatedSlugs: ["powershell-lolbin-endpointradar-edr", "registry-persistence-endpointradar-edr", "airgapped-host-endpointradar-edr"],
  },
  {
    slug: "audit-readiness-endpointradar-edr",
    productId: "endpointradar",
    category: "Compliance & Audit Readiness",
    breadcrumbLabel: "Endpoint Audit Evidence",
    title: "Endpoint Posture Audit Prep: EndpointRadar EDR",
    description:
      "Gather verifiable Defender, firewall, BitLocker, Secure Boot, and patch-age evidence across workstations using EndpointRadar (EDR).",
    eyebrow: "EndpointRadar (EDR) · Audit Readiness",
    h1: "Collecting Verifiable Workstation Posture Evidence with EndpointRadar (EDR)",
    lead: "Produce repeatable JSON and SARIF 2.1.0 snapshots proving encryption, AV, firewall, and patch controls across employee laptops.",
    updated: "2026-11-28",
    overview: {
      heading: "Replacing Screenshots With Structured JSON Endpoint Evidence",
      summary:
        "During SOC 2 readiness or ISO 27001 preparation, engineering teams frequently ask employees for manual screenshots of Windows Security and BitLocker dialogs—a slow, inconsistent workflow that misses privilege gaps.",
      context:
        "EndpointRadar (EDR) outputs timestamped JSON and SARIF 2.1.0 posture evidence covering Windows Defender, Tamper Protection, firewall profiles, BitLocker, Secure Boot, and OS patch lag with transparent privilege markers. Compliance leads review fleet exceptions objectively in `/endpointradar/app` before formal external audit sampling begins.",
    },
    keyChecks: [
      {
        title: "Uniform Control Verification Schema",
        detail:
          "Captures Defender, firewall, BitLocker, Secure Boot, and hotfix recency in identical JSON fields per laptop.",
        signal: "Machine-verifiable evidence replacing ad-hoc screenshots",
      },
      {
        title: "Privilege & Unknown Guardrails",
        detail:
          "Ensures un-elevated runs flag `unknown` transparently rather than fabricating passing checks.",
        signal: "Honest audit artifacts auditors can trust",
      },
      {
        title: "100-Host Fleet Comparison",
        detail:
          "Lets security leads review up to 100 endpoint snapshots side-by-side inside `/endpointradar/app`.",
        signal: "Quick spotting of outlier laptops ahead of audit sampling",
      },
    ],
    workflowSteps: [
      {
        title: "Run Elevated Scans Across Sampled Fleet",
        detail:
          "Collect elevated local or WinRM telemetry so BitLocker and full posture fields populate.",
      },
      {
        title: "Fix Non-Compliant Laptops First",
        detail:
          "Resolve overdue Windows patches, disabled firewalls, or missing encryption before audit kickoff.",
      },
      {
        title: "Archive Dated JSON/SARIF Artifacts",
        detail:
          "Store dated posture exports in your compliance evidence folder alongside remediation notes.",
      },
    ],
    remediationAndLimits: {
      heading: "Supporting Readiness Without Overstating Compliance",
      remediation:
        "Include both initial configuration drift scans and post-remediation follow-up JSON/SARIF exports in your compliance repository to demonstrate active endpoint governance.",
      scopeLimit:
        "EndpointRadar (EDR) provides technical host posture evidence to support SOC 2 or ISO 27001 readiness; it does not certify compliance or replace external audits on its own.",
    },
    faqs: [
      {
        question: "Does EndpointRadar (EDR) certify our company's SOC 2 or ISO 27001 compliance?",
        answer:
          "No. It produces factual endpoint posture evidence that supports internal readiness and auditor sampling.",
      },
      {
        question: "Why use JSON exports instead of employee screenshots?",
        answer:
          "JSON captures exact timestamps, privilege warnings, and consistent fields across every sampled endpoint without manual screenshot errors.",
      },
      {
        question: "Can we use EndpointRadar with MyPentest for pre-audit prep?",
        answer:
          "Yes. They are sold separately: MyPentest covers web/API pentesting and EndpointRadar covers endpoint posture, each with its own 7-day free trial.",
      },
    ],
    relatedSlugs: ["legal-endpoint-endpointradar-edr", "standard-vs-admin-endpointradar-edr", "secure-boot-bitlocker-endpointradar-edr"],
  },
  {
    slug: "multi-host-diff-endpointradar-edr",
    productId: "endpointradar",
    category: "Team Roles",
    breadcrumbLabel: "Multi-Host Baseline Diffing",
    title: "Multi-Host EDR Baseline Diff: EndpointRadar",
    description:
      "Compare up to 100 EndpointRadar (EDR) JSON scan records in the browser workspace to spot new persistence, sockets, and posture drift.",
    eyebrow: "EndpointRadar (EDR) · Fleet Comparison",
    h1: "Multi-Host EDR Baseline Diffing in the EndpointRadar (EDR) Workspace",
    lead: "Spot outlier workstations, newly opened listening ports, and startup persistence changes across up to 100 imported JSON records free.",
    updated: "2026-11-29",
    overview: {
      heading: "Finding the One Weird Laptop by Comparing Against Fleet Baselines",
      summary:
        "Investigating a single workstation in isolation makes it hard to tell whether a listening port or scheduled task is standard IT software or an intrusion artifact. Comparing hosts side-by-side makes anomalies jump out.",
      context:
        "EndpointRadar (EDR) structures every scan into uniform JSON records so `/endpointradar/app` can filter findings and compare up to 100 endpoint snapshots side-by-side directly inside your local browser session.",
    },
    keyChecks: [
      {
        title: "Cross-Host Socket & Persistence Outliers",
        detail:
          "Compares open ports and autorun keys across laptops from the same role or image to highlight outliers.",
        signal: "Unusual Run keys or listeners unique to one machine",
      },
      {
        title: "Before-and-After Time Comparison",
        detail:
          "Loads yesterday's baseline alongside today's scan for the same host to spot newly introduced changes.",
        signal: "Delta visibility across patch cycles or suspected events",
      },
      {
        title: "Posture Consistency Matrix",
        detail:
          "Surfaces which machines drifted on Defender, Tamper Protection, firewall profiles, or Windows patches.",
        signal: "Fleet-wide hygiene exceptions in one view",
      },
    ],
    workflowSteps: [
      {
        title: "Collect Uniform JSON Scans Across Hosts",
        detail:
          "Run `endpointradar_edr scan --format json` across a team or department.",
      },
      {
        title: "Load Up to 100 Files Into `/endpointradar/app`",
        detail:
          "Import collected JSON files tab-locally with zero cloud setup.",
      },
      {
        title: "Investigate Outliers & Save Clean Baselines",
        detail:
          "Triage anomalous persistence or ports first, then archive clean baselines.",
      },
    ],
    remediationAndLimits: {
      heading: "Lightweight Fleet Diffing Without a SIEM",
      remediation:
        "Maintain golden baseline scans per department workstation image (engineering, finance, support) so outlier listening ports, Run keys, or patch lag jump out immediately.",
      scopeLimit:
        "Tab-local browser storage caps free `/endpointradar/app` imports at 100 records; larger fleets can move to EndpointRadar Managed or diff structured JSON snapshots locally.",
    },
    faqs: [
      {
        question: "How many scans can I compare in the free EndpointRadar (EDR) workspace?",
        answer:
          "Up to 100 imported JSON scan records per tab-local workspace session.",
      },
      {
        question: "Are imported JSON files uploaded to a shared public server?",
        answer:
          "No, the `/endpointradar/app` workspace processes imported records locally in your browser.",
      },
      {
        question: "Can we script automated JSON diffing across hundreds of servers?",
        answer:
          "Yes, because the Apache-2.0 CLI emits clean structured JSON, teams can also diff snapshots in Python scripts.",
      },
    ],
    relatedSlugs: ["tab-workspace-endpointradar-edr", "scheduled-tasks-endpointradar-edr", "msp-fleet-endpointradar-edr"],
  },
  {
    slug: "remote-team-endpointradar-edr",
    productId: "endpointradar",
    category: "Deployment & Regional",
    breadcrumbLabel: "Distributed Remote Teams",
    title: "Remote Team Laptop EDR Audits: EndpointRadar",
    description:
      "Check security posture and EDR telemetry across remote employee Windows laptops with EndpointRadar (EDR)—zero-dependency Python CLI.",
    eyebrow: "EndpointRadar (EDR) · Remote Workforces",
    h1: "EndpointRadar (EDR) Checks for Distributed and Remote Teams",
    lead: "Verify firewall profiles, Defender Tamper Protection, patch lag, and persistence on remote laptops without VPN-dependent consoles.",
    updated: "2026-11-26",
    overview: {
      heading: "Checking Laptop Hygiene When Employees Work Everywhere",
      summary:
        "Remote startups and distributed companies often rely on employee laptops scattered across home networks and coworking Wi-Fi without on-premise Active Directory or continuous enterprise EDR contracts.",
      context:
        "EndpointRadar (EDR) gives distributed teams an open-source Apache-2.0 Python CLI that runs cleanly on each laptop (or over WinRM when VPN-connected) and imports up to 100 host snapshots into the free browser workspace. Remote IT teams verify Public Wi-Fi firewall profiles, BitLocker state, and recent OS patches without mandating heavy cloud consoles.",
    },
    keyChecks: [
      {
        title: "Public Wi-Fi Firewall & Socket Safety",
        detail:
          "Confirms Windows Public Firewall stays active and no unnecessary `0.0.0.0` services listen on coffee-shop networks.",
        signal: "Actionable exposure check for off-office laptops",
      },
      {
        title: "BitLocker & Patch Recency",
        detail:
          "Verifies full-disk encryption and recent Windows updates to mitigate lost-laptop and known-CVE risks.",
        signal: "Clear pass/drift indicators for remote IT onboarding",
      },
      {
        title: "LOLBin & Persistence Screening",
        detail:
          "Checks active commands and startup entries after remote staff handle unfamiliar links or installers.",
        signal: "Fast user-space EDR telemetry anywhere",
      },
    ],
    workflowSteps: [
      {
        title: "Include EndpointRadar CLI in Remote IT Kit",
        detail:
          "Verify laptops locally during onboarding and quarterly check-ins.",
      },
      {
        title: "Review JSON Output in `/endpointradar/app`",
        detail:
          "Compare remote laptop posture records cleanly in the browser workspace.",
      },
      {
        title: "Pair With PhishLens & MyPentest",
        detail:
          "Lean remote teams can add PhishLens and MyPentest; each is sold separately with its own 7-day free trial.",
      },
    ],
    remediationAndLimits: {
      heading: "Practical Remote Endpoint Governance",
      remediation:
        "Pair quarterly elevated EndpointRadar (EDR) laptop checks with enforced OS auto-updates, BitLocker disk encryption, Public firewall enforcement, and PhishLens browser link-triage habits across every distributed team member.",
      scopeLimit:
        "Point-in-time CLI posture checks supplement rather than replace continuous 24/7 MDM or kernel EDR telemetry where organizational policy requires real-time remote wipe.",
    },
    faqs: [
      {
        question: "Do remote laptops need corporate VPN connectivity to run EndpointRadar (EDR)?",
        answer:
          "No, the Python CLI runs offline locally on the laptop and writes JSON/SARIF locally.",
      },
      {
        question: "Can remote employees use EndpointRadar (EDR) alongside PhishLens?",
        answer:
          "Yes—PhishLens checks suspicious links before clicking, while EndpointRadar (EDR) inspects host processes, sockets, and persistence.",
      },
      {
        question: "How much does EndpointRadar Managed cost?",
        answer:
          "₹399/mo or ₹2,999/year in India, or US$3.99/mo or US$29.99/year elsewhere, after a 7-day free trial.",
      },
    ],
    relatedSlugs: ["hybrid-office-endpointradar-edr", "contractor-laptop-endpointradar-edr", "firewall-drift-endpointradar-edr"],
  },
  {
    slug: "contractor-laptop-endpointradar-edr",
    productId: "endpointradar",
    category: "Deployment & Regional",
    breadcrumbLabel: "Contractor Laptop Onboarding",
    title: "Contractor Laptop EDR Screening: EndpointRadar",
    description:
      "Verify contractor Windows laptops before granting repo or cloud access using EndpointRadar (EDR)—zero persistent agents left behind.",
    eyebrow: "EndpointRadar (EDR) · Third-Party Access",
    h1: "Pre-Onboarding Security Screening for Contractor Laptops with EndpointRadar (EDR)",
    lead: "Verify encryption, Defender, firewalls, patch age, and clean persistence on contractor hosts without forcing invasive permanent agents.",
    updated: "2026-11-27",
    overview: {
      heading: "Checking Third-Party Devices Before Granting Production Access",
      summary:
        "External contractors, freelancers, and agency engineers routinely push back against installing corporate kernel-level MDM agents on their own hardware—yet granting Git or cloud access to an unpatched, unencrypted, malware-infected machine creates major risk.",
      context:
        "EndpointRadar (EDR)'s Apache-2.0 Python CLI lets contractors run a transparent, auditable point-in-time posture and EDR check (`--no-save`) and share the resulting JSON posture snapshot before onboarding. Engineering leads confirm encryption, firewall rules, and OS patch recency without installing invasive persistent kernel drivers on external devices.",
    },
    keyChecks: [
      {
        title: "Zero Persistent Footprint (`--no-save`)",
        detail:
          "Runs from open-source Python source and exits cleanly without installing background services or kernel drivers.",
        signal: "Contractor-friendly point-in-time posture verification",
      },
      {
        title: "Baseline Hygiene Gate",
        detail:
          "Verifies Secure Boot, BitLocker, Windows Defender, firewall profiles, and Windows patch recency.",
        signal: "Objective readiness evidence before issuing SSH/VPN keys",
      },
      {
        title: "Suspicious Persistence & Socket Check",
        detail:
          "Screens contractor machines for pre-existing LOLBin activity, unexpected `0.0.0.0` listeners, or sketchy Run keys.",
        signal: "Early warning against compromised contractor environments",
      },
    ],
    workflowSteps: [
      {
        title: "Share Auditable Apache-2.0 CLI With Contractor",
        detail:
          "Point contractors to `open-source/endpointradar-edr/` so they can inspect the exact Python script.",
      },
      {
        title: "Run Elevated Posture & EDR Check",
        detail:
          "Have them run `scan --format json --no-save --output onboarding.json` and review warnings.",
      },
      {
        title: "Verify Green Posture in Workspace",
        detail:
          "Import onboarding JSON into `/endpointradar/app` before provisioning repository or cloud credentials.",
      },
    ],
    remediationAndLimits: {
      heading: "Trust But Verify Without Heavy MDM Friction",
      remediation:
        "Require elevated scans during contractor onboarding so BitLocker status isn't masked as `unknown`, verify firewall profiles, and rotate temporary SSH/VPN access keys promptly at contract end.",
      scopeLimit:
        "Onboarding verification reflects host state at scan time; keep sensitive production workloads behind bastion VDI and least-privilege IAM.",
    },
    faqs: [
      {
        question: "Why do contractors prefer EndpointRadar (EDR) over corporate kernel agents?",
        answer:
          "They can read every line of Apache-2.0 Python code, run it once on-demand, and leave zero persistent background services on personal hardware.",
      },
      {
        question: "Can contractors verify the script isn't exfiltrating personal files?",
        answer:
          "Yes—the source is fully auditable under `open-source/endpointradar-edr/` and outputs a local JSON file the contractor reviews first.",
      },
      {
        question: "Does this work on macOS and Linux contractor laptops too?",
        answer:
          "Yes, processes, sockets, persistence, and FIM run cross-platform, with Windows posture checks specific to Windows.",
      },
    ],
    relatedSlugs: ["remote-team-endpointradar-edr", "secure-boot-bitlocker-endpointradar-edr", "windows-patch-lag-endpointradar-edr"],
  },
  {
    slug: "hybrid-office-endpointradar-edr",
    productId: "endpointradar",
    category: "Deployment & Regional",
    breadcrumbLabel: "Hybrid Office Fleets",
    title: "Hybrid Office Fleet EDR Telemetry: EndpointRadar",
    description:
      "Combine in-office WinRM collection and remote CLI JSON scans across hybrid Windows teams with EndpointRadar (EDR) and its 100-record workspace.",
    eyebrow: "EndpointRadar (EDR) · Hybrid Fleets",
    h1: "Unified EndpointRadar (EDR) Visibility Across Hybrid Office and Remote Fleets",
    lead: "Use agentless WinRM on office subnets and local Python CLI off-network—analyzing all results in one EndpointRadar (EDR) workspace.",
    updated: "2026-11-28",
    overview: {
      heading: "Bridging On-Premise Subnets and Off-VPN Laptops",
      summary:
        "Hybrid teams split their workweek between managed office LANs—where WinRM admin sweeps work effortlessly—and home or travel networks where laptops sit outside direct WinRM reach behind NAT routers.",
      context:
        "Because EndpointRadar (EDR) produces the exact same JSON schema in both agentless WinRM mode and standalone local CLI execution, IT teams merge office and remote snapshots seamlessly in `/endpointradar/app` without writing custom translators. Security leads spot whether Domain firewall rules hold at headquarters while Public profiles fail off-network.",
    },
    keyChecks: [
      {
        title: "Identical Schema Across Local & WinRM",
        detail:
          "Outputs consistent process, socket, persistence, FIM, and Windows posture fields regardless of collection method.",
        signal: "Seamless fleet comparison across office and remote hosts",
      },
      {
        title: "Profile-Aware Firewall Checks",
        detail:
          "Catches laptops whose Domain profile is active at work while Public/Private profiles drifted off-site.",
        signal: "All three Windows firewall profiles checked per scan",
      },
      {
        title: "MITRE ATT&CK LOLBin Correlation",
        detail:
          "Runs identical deterministic LOLBin rules across all hybrid endpoints.",
        signal: "Uniform triage standard across every office location",
      },
    ],
    workflowSteps: [
      {
        title: "Sweep Office Hosts via WinRM",
        detail:
          "Collect point-in-time telemetry across connected office Windows machines.",
      },
      {
        title: "Collect Remote JSON Exports Locally",
        detail:
          "Gather local CLI scans from traveling or off-VPN team members.",
      },
      {
        title: "Compare Full Fleet in `/endpointradar/app`",
        detail:
          "Load up to 100 combined scans into the browser workspace or move to EndpointRadar Managed.",
      },
    ],
    remediationAndLimits: {
      heading: "Consistent Posture Regardless of Location",
      remediation:
        "Audit both in-office desktops and traveling hybrid laptops under the exact same EndpointRadar (EDR) baseline ruleset and JSON comparison workflow so off-VPN machines never turn into posture blind spots.",
      scopeLimit:
        "Point-in-time local and WinRM collection provides verifiable host snapshots rather than real-time streaming kernel telemetry or automated network isolation.",
    },
    faqs: [
      {
        question: "Do WinRM scans and local CLI scans use the same JSON format?",
        answer:
          "Yes, both produce identical EndpointRadar (EDR) JSON records for unified workspace comparison.",
      },
      {
        question: "Can hybrid teams upgrade to centralized managed features?",
        answer:
          "Yes. EndpointRadar Managed (₹399/mo or US$3.99/mo, or yearly) starts with a 7-day free trial.",
      },
      {
        question: "Does EndpointRadar (EDR) require cloud internet access on the scanned workstation?",
        answer:
          "No, telemetry collection runs completely locally or on internal WinRM networks.",
      },
    ],
    relatedSlugs: ["winrm-agentless-endpointradar-edr", "remote-team-endpointradar-edr", "firewall-drift-endpointradar-edr"],
  },
  {
    slug: "airgapped-host-endpointradar-edr",
    productId: "endpointradar",
    category: "Deployment & Regional",
    breadcrumbLabel: "Air-Gapped Host Inspection",
    title: "Air-Gapped Host EDR & FIM Checks: EndpointRadar",
    description:
      "Run EndpointRadar (EDR) LOLBin, persistence, socket, and SHA-256 FIM checks on air-gapped Windows/Linux hosts using Python 3.9+ stdlib.",
    eyebrow: "EndpointRadar (EDR) · Offline & Air-Gapped",
    h1: "Air-Gapped and Offline Endpoint Inspection with EndpointRadar (EDR)",
    lead: "Deploy zero-dependency Apache-2.0 Python EDR and SHA-256 FIM checks in restricted or offline environments without PyPI or cloud uplinks.",
    updated: "2026-11-30",
    overview: {
      heading: "Reliable EDR Telemetry Where Internet Access Is Prohibited",
      summary:
        "Lab testbeds, industrial control jump stations, OT workstations, and secure research hosts cannot phone home to cloud EDR consoles or download dozens of third-party PyPI wheels across external networks due to isolation policies.",
      context:
        "EndpointRadar (EDR) runs purely on Python 3.9+ standard library (`open-source/endpointradar-edr/`), making offline deployment, `unittest` self-verification, SHA-256 FIM, LOLBin detection, and JSON/SARIF export straightforward in strict air-gapped environments. Responders transfer approved source bundles via verified offline media, validate integrity with built-in tests, and collect tamper-aware telemetry without touching external networks.",
    },
    keyChecks: [
      {
        title: "100% Offline Execution",
        detail:
          "Makes zero outbound DNS, HTTP, or cloud license calls during local CLI telemetry collection, persistence inspection, or FIM verification.",
        signal: "Verified air-gapped compatibility",
      },
      {
        title: "Offline SHA-256 FIM Drift Tracking",
        detail:
          "Initializes and checks SHA-256 baselines locally across sensitive OT/lab directories.",
        signal: "Cryptographic tamper evidence stored cleanly on local media",
      },
      {
        title: "Local `unittest` Integrity Check",
        detail:
          "Operators can verify all CLI modules and detection rules offline via `python -m unittest discover`.",
        signal: "Self-verifying open-source package",
      },
    ],
    workflowSteps: [
      {
        title: "Verify Package Checksums & Unit Tests Offline",
        detail:
          "Copy `open-source/endpointradar-edr/` via approved media and run local unit tests.",
      },
      {
        title: "Run Scan With `--no-save --quiet`",
        detail:
          "Write JSON or SARIF telemetry directly to approved offline inspection storage.",
      },
      {
        title: "Analyze Offline or on Isolated Station",
        detail:
          "Review findings in offline JSON/SARIF tools without ever connecting the host externally.",
      },
    ],
    remediationAndLimits: {
      heading: "Built for Strict Isolation Requirements",
      remediation:
        "Store SHA-256 FIM baseline manifests and exported scan reports on write-protected or off-host media so local host compromise cannot silently alter integrity records across isolated OT or lab endpoints.",
      scopeLimit:
        "Managed cloud features in EndpointRadar Managed require network connectivity, whereas the Apache-2.0 Python CLI and `fim` checks operate 100% offline in air-gapped environments.",
    },
    faqs: [
      {
        question: "Does EndpointRadar (EDR) CLI make any network calls to BugSnaps servers?",
        answer:
          "No. The open-source Python CLI operates completely offline with zero phone-home telemetry.",
      },
      {
        question: "What minimum Python version is needed on air-gapped hosts?",
        answer:
          "Python 3.9+ using standard library only.",
      },
      {
        question: "Can we verify FIM tampering offline too?",
        answer:
          "Yes, both `fim init` and `fim check`—including directory-replacement tamper checks—run locally offline.",
      },
    ],
    relatedSlugs: ["python-stdlib-endpointradar-edr", "fim-sha256-endpointradar-edr", "apache2-cli-endpointradar-edr"],
  },
  {
    slug: "python-stdlib-endpointradar-edr",
    productId: "endpointradar",
    category: "Deployment & Regional",
    breadcrumbLabel: "Zero-Dependency Python CLI",
    title: "Zero-Dependency Python EDR Setup: EndpointRadar",
    description:
      "Deploy EndpointRadar (EDR) on Python 3.9+ using standard library only—no pip dependency trees, no native compiler, and Apache-2.0 licensed.",
    eyebrow: "EndpointRadar (EDR) · Lightweight Footprint",
    h1: "Why EndpointRadar (EDR) Uses Zero-Dependency Python 3.9+ Stdlib",
    lead: "Eliminate third-party supply-chain dependency sprawl, compiler issues, and runtime C-extension build errors when rolling out endpoint telemetry scripts across fleets.",
    updated: "2026-11-27",
    overview: {
      heading: "Minimal Footprint for Maximum Operational Trust",
      summary:
        "Security utilities that pull 40 transitive packages from PyPI create supply-chain review headaches, license compliance questions, and runtime breakage on locked-down Windows or Linux servers lacking native compilers, build headers, or external internet access.",
      context:
        "EndpointRadar (EDR) keeps its entire core detection, socket, persistence, FIM, and Windows posture engine strictly in Python 3.9+ standard library (`psutil` optional), keeping fleet deployment trivial and transparent under Apache-2.0. Without C-compiler toolchains, fragile native wheels, or deep third-party PyPI trees, IT teams verify source behavior via `unittest` and run cleanly across locked-down hosts.",
    },
    keyChecks: [
      {
        title: "Zero Transitive Supply-Chain Risk",
        detail:
          "Runs process, LOLBin, socket-to-PID, persistence, FIM, and Windows posture collectors reliably without pulling third-party runtime dependencies.",
        signal: "Clean `pyproject.toml` free of opaque dependency trees",
      },
      {
        title: "Optional `psutil` Enhancement",
        detail:
          "Works out-of-the-box with stdlib/OS utilities and cleanly leverages `psutil` if already present.",
        signal: "Graceful capability without hard install failures",
      },
      {
        title: "Built-In `unittest` Suite",
        detail:
          "Tests run via standard `python -m unittest` without requiring `pytest` installation.",
        signal: "Instant verification on any stock Python 3.9+ environment",
      },
    ],
    workflowSteps: [
      {
        title: "Confirm Python 3.9+ on Target",
        detail:
          "Check `python --version` on Windows, Linux, or macOS.",
      },
      {
        title: "Run Unit Tests Immediately",
        detail:
          "Execute `python -m unittest discover -s open-source/endpointradar-edr/tests -v`.",
      },
      {
        title: "Collect Telemetry Directly",
        detail:
          "Run `scan --format json` or `fim init` with zero `pip install` steps.",
      },
    ],
    remediationAndLimits: {
      heading: "Simplicity Means Faster Audits",
      remediation:
        "Keep internal endpoint security utilities lightweight, dependency-free, and source-auditable, especially when scripts execute with elevated local or WinRM administrator privileges across finance, developer, or sensitive production-support endpoints.",
      scopeLimit:
        "User-space Python stdlib execution avoids kernel drivers, intentionally trading continuous real-time syscall interception for broad OS portability, auditable source behavior, and zero-footprint point-in-time host audits.",
    },
    faqs: [
      {
        question: "Do I have to install `psutil` to use EndpointRadar (EDR)?",
        answer:
          "No. `psutil` is strictly optional; core telemetry works with Python 3.9+ standard library alone.",
      },
      {
        question: "Why avoid third-party dependencies in an endpoint security CLI?",
        answer:
          "Fewer external packages mean zero dependency-confusion exposure and instant portability to restricted servers.",
      },
      {
        question: "Can we inspect the full package structure before running it?",
        answer:
          "Yes, browse `open-source/endpointradar-edr/` and `/open-source` for architecture and command references.",
      },
    ],
    relatedSlugs: ["apache2-cli-endpointradar-edr", "airgapped-host-endpointradar-edr", "sarif-export-endpointradar-edr"],
  },
  {
    slug: "pre-engagement-hygiene-endpointradar-edr",
    productId: "endpointradar",
    category: "Deployment & Regional",
    breadcrumbLabel: "Pre-Engagement Endpoint Check",
    title: "Pre-Pentest Host Hygiene via EndpointRadar EDR",
    description:
      "Baseline Windows servers and tester workstations with EndpointRadar (EDR) before penetration tests—check sockets, patches, and FIM.",
    eyebrow: "EndpointRadar (EDR) · Pre-Engagement Hygiene",
    h1: "Establishing Clean Host Baselines Before Security Engagements with EndpointRadar (EDR)",
    lead: "Verify jump boxes, tester laptops, and Windows targets have clean FIM, firewall, and socket baselines before engagements start.",
    updated: "2026-11-26",
    overview: {
      heading: "Knowing What Changed—Before and After an Assessment",
      summary:
        "When teams prepare jump hosts, consultant laptops, or Windows lab environments for security assessments, separating pre-existing host misconfigurations from engagement test artifacts saves hours of post-test investigation.",
      context:
        "EndpointRadar (EDR) captures pre-engagement socket listeners, persistence entries, Defender/firewall posture, and SHA-256 FIM baselines in minutes so teams hold a verifiable before-and-after record. Consultants and internal platform owners compare pre-test and post-test JSON outputs to prove zero leftover tools or unintended host configuration drift.",
    },
    keyChecks: [
      {
        title: "Pre-Engagement Socket & Persistence Baseline",
        detail:
          "Records existing listening ports and autorun tasks on Windows hosts prior to testing.",
        signal: "Clean reference snapshot inside `/endpointradar/app`",
      },
      {
        title: "SHA-256 FIM Before & After Checks",
        detail:
          "Initializes `fim init` on key directories before engagements and confirms clean cleanup afterward with `fim check`.",
        signal: "Verifiable restoration proof post-engagement",
      },
      {
        title: "Tester Workstation Hygiene",
        detail:
          "Ensures consultant or AppSec laptops running client tests enforce BitLocker, firewall rules, and patched OS builds.",
        signal: "Verified workstation posture before handling sensitive reports",
      },
    ],
    workflowSteps: [
      {
        title: "Capture Pre-Engagement Snapshot",
        detail:
          "Run `endpointradar_edr scan` and `fim init` on jump boxes or authorized Windows lab hosts.",
      },
      {
        title: "Conduct Authorized Security Testing",
        detail:
          "Run separate web/API tests with MyPentest or manual testing within agreed scope.",
      },
      {
        title: "Verify Post-Engagement Cleanliness",
        detail:
          "Compare follow-up scans and `fim check` results to confirm zero lingering test artifacts.",
      },
    ],
    remediationAndLimits: {
      heading: "Disciplined Operational Hygiene",
      remediation:
        "Keep assessment workstations encrypted and firewalled, baseline target jump hosts cleanly, and verify systems return to baseline state after engagements close.",
      scopeLimit:
        "EndpointRadar (EDR) audits endpoint processes, sockets, persistence, FIM, and Windows posture independently of MyPentest's web and API vulnerability scanning engine.",
    },
    faqs: [
      {
        question: "Does EndpointRadar (EDR) scan web apps like MyPentest?",
        answer:
          "No. EndpointRadar (EDR) handles endpoint telemetry, persistence, FIM, and Windows posture, while MyPentest handles web and API security testing.",
      },
      {
        question: "Can consultants compare tester laptop posture across a team?",
        answer:
          "Yes, import up to 100 JSON records into `/endpointradar/app` free or use EndpointRadar Managed.",
      },
      {
        question: "Is there a bundle covering EndpointRadar and MyPentest together?",
        answer:
          "No. Each tool is sold on its own, each paid plan with its own 7-day free trial.",
      },
    ],
    relatedSlugs: ["legacy-smb-service-endpointradar-edr", "fim-sha256-endpointradar-edr", "multi-host-diff-endpointradar-edr"],
  },
];
