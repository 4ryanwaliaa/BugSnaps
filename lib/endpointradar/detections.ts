/*
 * EndpointRadar's detection rules, for the browser.
 *
 * The ER-PROC, ER-NET and ER-PERS rules mirror the open-source Python scanner
 * (open-source/endpointradar-edr/src/endpointradar_edr/rules.py). Both run over
 * the same fixtures in scripts/check-endpointradar-browser.cjs, which fails if
 * they disagree, so change them together. The ER-CMD rules and everything about
 * wording and context live only here.
 *
 * Pure functions with no imports: nothing in this file can send data anywhere.
 */

export type Severity = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | "INFO";
export const SEVERITY_ORDER: Record<Severity, number> = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3, INFO: 4 };

export interface ProcessRecord { pid: number; ppid: number; name: string; path: string; command: string }
export interface ListenerRecord { protocol: string; address: string; port: number; pid: number; processName: string }
export interface StartupRecord { name: string; command: string; location: string }

export interface Rule {
  id: string;
  title: string;
  severity: Severity;
  mitre: string;
  /** What it means, in plain words. */
  why: string;
  /** What to do about it, in plain words. */
  fix: string;
}

interface ProcessRule extends Rule { target: RegExp; command: RegExp | null }

const POWERSHELL = /(?:^|[\\/])(?:powershell|pwsh)(?:\.exe)?$/i;

export const PROCESS_RULES: ProcessRule[] = [
  {
    id: "ER-PROC-001", severity: "HIGH", mitre: "T1059.001",
    title: "PowerShell is running a hidden or scrambled command",
    why: "PowerShell was started with its command encoded or its window hidden. Some admin and developer tools do this. Malware does it so you can't see what is running.",
    fix: "Look at which program started it. If you don't recognise that program, disconnect from the internet and run a full antivirus scan.",
    target: POWERSHELL,
    command: /(?:^|\s)(?:-enc(?:odedcommand)?\b|-ec\b|-e\s+[A-Za-z0-9+/=]{8,}|-w(?:indowstyle)?[\s=]+hidden\b|-nop(?:rofile)?\s+.*?(?:-ec\b|-enc(?!oding)|iex|downloadstring|frombase64string))/i,
  },
  {
    id: "ER-PROC-002", severity: "CRITICAL", mitre: "T1059.001",
    title: "PowerShell is set to download or unpack code and run it",
    why: "The command uses PowerShell features that fetch or decode code and run it straight away, without saving a file your antivirus could check first.",
    fix: "If you didn't start this yourself, disconnect from the internet, run a full antivirus scan, then change your important passwords from another device.",
    target: POWERSHELL,
    command: /(?:downloadstring|downloadfile|invoke-expression|\biex\b|frombase64string|net\.webclient|bitstransfer)/i,
  },
  {
    id: "ER-PROC-003", severity: "HIGH", mitre: "T1105",
    title: "A Windows certificate tool is being used to download or decode a file",
    why: "certutil is meant for certificates. Attackers use it to download or unpack files because Windows already trusts it.",
    fix: "Unless an administrator is working on certificates, close it and check the file it wrote with your antivirus.",
    target: /(?:^|[\\/])certutil(?:\.exe)?$/i,
    command: /(?:-urlcache|-split|-decode|-decodehex|-encode)/i,
  },
  {
    id: "ER-PROC-004", severity: "HIGH", mitre: "T1218.005",
    title: "An old Windows script runner is opening a web page or script",
    why: "mshta runs web pages as if they were programs. Few ordinary apps still use it this way, and fake \"verify you are human\" pages often do.",
    fix: "Close it. If you just followed instructions from a website, disconnect from the internet and run a full antivirus scan.",
    target: /(?:^|[\\/])mshta(?:\.exe)?$/i,
    command: /(?:https?:\/\/|vbscript:|javascript:)/i,
  },
  {
    id: "ER-PROC-005", severity: "HIGH", mitre: "T1218.011",
    title: "rundll32 is running a script or a file from a risky place",
    why: "rundll32 normally loads parts of Windows. Here it points to a script, a web address or a temporary folder.",
    fix: "Find the file it points to and scan it. Remove it if you don't recognise it.",
    target: /(?:^|[\\/])rundll32(?:\.exe)?$/i,
    command: /(?:javascript:|vbscript:|https?:\/\/|\\users\\public\\|\\appdata\\local\\temp\\)/i,
  },
  {
    id: "ER-PROC-006", severity: "HIGH", mitre: "T1218.010",
    title: "regsvr32 is loading a script",
    why: "regsvr32 normally registers parts of installed programs. Loading a script from the web this way is a known trick to get around blocking.",
    fix: "Close it, note the address in the command, and run a full antivirus scan.",
    target: /(?:^|[\\/])regsvr32(?:\.exe)?$/i,
    command: /(?:\/i:https?:\/\/|scrobj\.dll)/i,
  },
  {
    id: "ER-PROC-007", severity: "MEDIUM", mitre: "T1197",
    title: "A background download was set up with bitsadmin",
    why: "bitsadmin downloads files quietly in the background. Some installers use it, and so does malware.",
    fix: "Check what is being downloaded and whether you started that installer.",
    target: /(?:^|[\\/])bitsadmin(?:\.exe)?$/i,
    command: /(?:\/transfer|\/addfile|\/create)/i,
  },
  {
    id: "ER-PROC-008", severity: "MEDIUM", mitre: "T1047",
    title: "A program was started through WMI",
    why: "Starting programs through Windows management tools hides which program really started them. IT tools do this too.",
    fix: "On a work PC, ask IT whether they did this. On your own PC, find out which program started it.",
    target: /(?:^|[\\/])wmic(?:\.exe)?$/i,
    command: /process\s+call\s+create/i,
  },
  {
    id: "ER-PROC-009", severity: "HIGH", mitre: "T1059.004",
    title: "A script is downloaded and run in one step",
    why: "The command downloads something and runs it at once, so nobody sees what it does first. Some real installers work this way, and so do attackers.",
    fix: "Only do this for a source you trust. Open the address in a browser and read the script first.",
    target: /(?:^|[\\/])(?:sh|bash|zsh|dash|curl|wget)$/i,
    command: /(?:(?:curl|wget)\s+[^|]+\|\s*(?:sh|bash|zsh)|base64\s+-d[^|]*\|\s*(?:sh|bash)|\/dev\/tcp\/\d+\.\d+\.\d+\.\d+\/\d+)/i,
  },
  {
    id: "ER-PROC-010", severity: "CRITICAL", mitre: "T1059",
    title: "A command that hands control of the computer to someone else",
    why: "This matches a reverse shell: it connects out to another computer and lets that computer type commands on this one.",
    fix: "Disconnect from the internet now. Then get help from someone who handles security incidents before you use this computer again.",
    target: /.*/i,
    command: /(?:\b(?:nc|ncat|netcat)\b[^\n]*\s-e\s+(?:\/bin\/(?:ba)?sh|cmd\.exe)|python[23]?\s+-c\s+['"].*?socket\.socket.*?subprocess)/i,
  },
  {
    id: "ER-PROC-011", severity: "MEDIUM", mitre: "T1204.002",
    title: "A program is running from a temporary folder",
    why: "Installed programs live in Program Files or AppData. Installers and updaters run from temporary folders for a few minutes, and malware often does too.",
    fix: "If you aren't installing or updating something, close it and scan the file.",
    target: /^(?:\/tmp\/|\/dev\/shm\/|\/var\/tmp\/|.*\\users\\public\\|.*\\temp\\.*?\.(?:exe|bat|vbs|ps1|hta)(?:$|\s|["']))/i,
    command: null,
  },
];

interface PortRule extends Omit<Rule, "title"> { service: string }
export const RISKY_PORTS: Record<number, PortRule> = {
  21: { id: "ER-NET-021", severity: "MEDIUM", mitre: "T1021", service: "File transfer (FTP)", why: "FTP sends passwords and files without encryption.", fix: "Turn it off if you don't use it, or switch to SFTP." },
  23: { id: "ER-NET-023", severity: "HIGH", mitre: "T1021", service: "Telnet", why: "Telnet lets people control this PC without encryption.", fix: "Turn the Telnet service off." },
  445: { id: "ER-NET-445", severity: "HIGH", mitre: "T1021.002", service: "Windows file sharing", why: "File sharing can be reached from other devices.", fix: "Turn file sharing off if you don't use it, and keep Windows Firewall on." },
  2375: { id: "ER-NET-2375", severity: "CRITICAL", mitre: "T1610", service: "Docker without a password", why: "Anyone who can reach this port can take over the PC through Docker.", fix: "In Docker Desktop settings, turn off \"Expose daemon on tcp://localhost:2375 without TLS\"." },
  3389: { id: "ER-NET-3389", severity: "HIGH", mitre: "T1021.001", service: "Remote Desktop", why: "Remote Desktop lets people sign in to this PC from another device, and attackers guess passwords against it.", fix: "If you don't use it, open Settings, System, Remote Desktop and turn it off. If you do, never open it to the internet." },
  5900: { id: "ER-NET-5900", severity: "HIGH", mitre: "T1021.005", service: "Screen sharing (VNC)", why: "Someone on your network could view or control this screen.", fix: "Close the VNC program if you don't use it, or set a strong password." },
  5985: { id: "ER-NET-5985", severity: "MEDIUM", mitre: "T1021.006", service: "Remote management (WinRM)", why: "It lets another computer run commands on this one with the right password. It is off by default on home PCs.", fix: "If you or your IT team didn't turn it on, open PowerShell as administrator and run: Disable-PSRemoting -Force, then stop the Windows Remote Management service." },
  6379: { id: "ER-NET-6379", severity: "HIGH", mitre: "T1190", service: "A Redis database", why: "Redis often has no password, so other devices could read or change its data.", fix: "Set it to listen on 127.0.0.1 only and turn on a password." },
  27017: { id: "ER-NET-27017", severity: "HIGH", mitre: "T1190", service: "A MongoDB database", why: "Other devices on the network can reach this database.", fix: "Set it to listen on 127.0.0.1 only and turn on sign-in." },
};

const STARTUP_PATH = /(?:%temp%|%appdata%|\\users\\public\\|\\appdata\\local\\temp\\|\/tmp\/|\/dev\/shm\/|\/var\/tmp\/)/i;
const STARTUP_COMMAND = /(?:powershell[^\n]*(?:-enc(?!oding)|-w\s+hidden|downloadstring|iex)|mshta\b|wscript\b|cscript\b|rundll32[^\n]*javascript:|(?:curl|wget)\s+[^\n]*\|\s*(?:sh|bash))/i;

export const STARTUP_RULES: Record<"path" | "command", Rule> = {
  path: {
    id: "ER-PERS-001", severity: "MEDIUM", mitre: "T1547.001",
    title: "Something starts with Windows from a temporary or shared folder",
    why: "Programs you installed rarely start from these folders. Malware uses them because it can write there without permission.",
    fix: "Open Task Manager, choose Startup apps, and switch it off if you don't recognise it. Then scan the file.",
  },
  command: {
    id: "ER-PERS-002", severity: "HIGH", mitre: "T1547.001",
    title: "A script starts every time Windows starts",
    why: "This startup item runs a script tool instead of a normal program. That is a common way for malware to come back after a restart.",
    fix: "Open Task Manager, choose Startup apps, and switch it off if you don't recognise it. Then run a full antivirus scan.",
  },
};

/** Rules a process record matches: the program, then its command line. */
export function matchProcess(process: Pick<ProcessRecord, "name" | "path" | "command">): ProcessRule[] {
  const subject = process.path || process.command.replace(/^["' ]+/, "") || process.name;
  return PROCESS_RULES.filter((rule) =>
    (rule.target.test(subject) || rule.target.test(process.name)) && (rule.command === null || rule.command.test(process.command)));
}

export function matchStartup(entry: StartupRecord): Rule | null {
  if (!entry.command) return null;
  if (STARTUP_COMMAND.test(entry.command)) return STARTUP_RULES.command;
  return STARTUP_PATH.test(entry.command) || STARTUP_PATH.test(entry.location) ? STARTUP_RULES.path : null;
}

export function isLoopback(address: string): boolean {
  return /^127\./.test(address) || address === "::1" || address.toLowerCase() === "localhost";
}

export function matchListener(listener: Pick<ListenerRecord, "address" | "port">): PortRule | null {
  return isLoopback(listener.address) ? null : RISKY_PORTS[listener.port] ?? null;
}

/* ── Rules for a command someone was told to paste ─────────────── */

interface CommandRule extends Rule { pattern: RegExp }

export const COMMAND_RULES: CommandRule[] = [
  {
    id: "ER-CMD-101", severity: "CRITICAL", mitre: "T1204.004",
    title: "It pretends to be a \"prove you're human\" check",
    why: "Real CAPTCHAs never ask you to run a command. Text like this is added so the command looks harmless when you paste it.",
    fix: "Close the website that gave you this. Don't run it.",
    pattern: /(?:captcha|cloudflare|not\s+a\s+robot|human\s+verif|verif(?:y|ication)[^\n]{0,24}(?:human|\bid\b|code|hash)|ray\s*id\s*[:#])/i,
  },
  {
    id: "ER-CMD-102", severity: "HIGH", mitre: "T1059.001",
    title: "It downloads code from the internet and runs it straight away",
    why: "Whoever controls that web address decides what happens on your computer, and you can't see it first. Some well-known installers work this way too, so what matters is whose address it is.",
    fix: "Don't run it unless you know exactly who made it and why. If you must, open the address in a browser and read it first.",
    pattern: /(?:(?:\b(?:irm|iwr|curl|wget|invoke-restmethod|invoke-webrequest)\b|downloadstring)[^\n]*\|\s*(?:iex|invoke-expression|cmd|powershell|pwsh)\b|(?:\biex\b|invoke-expression)[\s(&$"'{]*[^\n]*(?:\b(?:irm|iwr|curl|wget|invoke-restmethod|invoke-webrequest)\b|downloadstring|https?:\/\/))/i,
  },
  {
    id: "ER-CMD-103", severity: "CRITICAL", mitre: "T1562.001",
    title: "It weakens or switches off your antivirus",
    why: "It changes Microsoft Defender's settings so that harmful files are ignored.",
    fix: "Don't run it. If you already did, open Windows Security, Virus & threat protection, Manage settings, and remove any exclusions you didn't add.",
    pattern: /(?:(?:add|set)-mppreference[^\n]*-(?:exclusion|disable)|disableantispyware|\b(?:sc|net1?)(?:\.exe)?\s+(?:stop|config|delete)\s+windefend)/i,
  },
  {
    id: "ER-CMD-104", severity: "CRITICAL", mitre: "T1490",
    title: "It deletes your backups or recovery options",
    why: "Ransomware does this so you can't get your files back.",
    fix: "Don't run it.",
    pattern: /(?:vssadmin(?:\.exe)?\s+delete\s+shadows|shadowcopy\s+delete|wbadmin(?:\.exe)?\s+delete|bcdedit[^\n]*recoveryenabled\s+no)/i,
  },
  {
    id: "ER-CMD-105", severity: "HIGH", mitre: "T1218.007",
    title: "It installs a program directly from a web address",
    why: "The installer runs without you downloading or checking it first.",
    fix: "Get the program from its official website instead.",
    pattern: /msiexec(?:\.exe)?[^\n]*(?:https?:\/\/|\\\\[a-z0-9.-]+\\)/i,
  },
  {
    id: "ER-CMD-106", severity: "HIGH", mitre: "T1053.005",
    title: "It sets something to run again by itself",
    why: "It adds a scheduled task or a startup entry, so it keeps running after a restart.",
    fix: "Only allow this for software you chose to install.",
    pattern: /(?:schtasks(?:\.exe)?\s+\/create|register-scheduledtask|currentversion\\run(?:once)?\b)/i,
  },
  {
    id: "ER-CMD-107", severity: "HIGH", mitre: "T1136.001",
    title: "It adds a user or gives someone administrator rights",
    why: "A new account can let someone back in later.",
    fix: "Don't run it unless you are setting up that account yourself.",
    pattern: /(?:\bnet1?(?:\.exe)?\s+(?:user\s+\S+\s+\S+[^\n]*\/add|localgroup\s+[^\n]*\/add)|new-localuser|add-localgroupmember)/i,
  },
  {
    id: "ER-CMD-108", severity: "HIGH", mitre: "T1027",
    title: "It hides what it really does",
    why: "The command is scrambled on purpose. People who want to help you have no reason to hide a command from you.",
    fix: "Don't run it. Ask the person for a plain version, and treat them as a risk if they won't give one.",
    pattern: /(?:\[char\]\s*\(?\s*(?:0x)?\d+[^\n]*\[char\]|(?:\w\^){4,}|frombase64string|-(?:join|bxor)\b[^\n]*\[char|(?:'\s*\+\s*'[^']{0,6}){4,})/i,
  },
  {
    id: "ER-CMD-109", severity: "HIGH", mitre: "T1059.002",
    title: "On a Mac, it runs a hidden script or asks for your password",
    why: "Fake Mac installers use this to show a password box that looks real, then steal your saved passwords.",
    fix: "Don't run it and don't type your password.",
    pattern: /(?:osascript\s+-e|dscl\s+\.\s+-?authonly|base64\s+(?:-d|--decode)[^|]*\|\s*(?:sh|bash|zsh|osascript))/i,
  },
  {
    id: "ER-CMD-110", severity: "MEDIUM", mitre: "T1105",
    title: "It downloads something from the internet",
    why: "Downloading isn't harmful by itself. What matters is who runs that address and what happens to the file next.",
    fix: "Check the address carefully. If you don't know the site, don't run it.",
    pattern: /(?:\b(?:curl|wget|irm|iwr|invoke-webrequest|invoke-restmethod|start-bitstransfer)(?:\.exe)?\b[^\n]*(?:https?:\/\/|\b[a-z0-9-]+\.[a-z]{2,}\/)|downloadfile\s*\()/i,
  },
];
