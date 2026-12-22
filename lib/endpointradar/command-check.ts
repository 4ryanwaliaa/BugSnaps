/*
 * Reads a command someone was told to paste into Run, PowerShell or Terminal,
 * and says in plain words what it would do. Pure and local: the command is
 * never run and never sent anywhere.
 */
import { COMMAND_RULES, PROCESS_RULES, SEVERITY_ORDER, type Severity } from "./detections";

export const MAX_COMMAND = 10_000;

export interface CommandFinding { id: string; title: string; severity: Severity; why: string; fix: string; mitre: string; hidden: boolean }
export interface CommandResult {
  verdict: "stop" | "danger" | "caution" | "none";
  findings: CommandFinding[];
  /** Text that was scrambled inside the command, unscrambled. */
  decoded: string | null;
  /** Web addresses in it, as plain text. */
  addresses: string[];
  /** Tools it uses, explained. */
  tools: { name: string; meaning: string }[];
}

const TOOLS: [RegExp, string, string][] = [
  [/\b(?:powershell|pwsh)(?:\.exe)?\b/i, "PowerShell", "Windows' built-in tool for running commands. It can change almost anything on a PC."],
  [/\bcmd(?:\.exe)?\b/i, "cmd", "The older Windows command window."],
  [/\bmshta(?:\.exe)?\b/i, "mshta", "Runs a web page as if it were a program. Rarely needed today."],
  [/\b(?:iex|invoke-expression)\b/i, "iex", "Runs whatever text it is given as a command."],
  [/\b(?:irm|iwr|invoke-restmethod|invoke-webrequest)\b/i, "irm / iwr", "Downloads something from a web address."],
  [/\b(?:curl|wget)(?:\.exe)?\b/i, "curl / wget", "Downloads something from a web address."],
  [/\bmsiexec(?:\.exe)?\b/i, "msiexec", "Installs a program."],
  [/\bcertutil(?:\.exe)?\b/i, "certutil", "A certificate tool that can also download and decode files."],
  [/\brundll32(?:\.exe)?\b/i, "rundll32", "Runs code from inside a DLL file."],
  [/\bregsvr32(?:\.exe)?\b/i, "regsvr32", "Registers a DLL file with Windows."],
  [/\bschtasks(?:\.exe)?\b/i, "schtasks", "Schedules something to run later."],
  [/\breg(?:\.exe)?\s+(?:add|delete)\b/i, "reg", "Changes the Windows registry, where settings are kept."],
  [/\bosascript\b/i, "osascript", "Runs a script on a Mac. It can show password boxes."],
  [/\bsudo\b/i, "sudo", "Runs the command with full control of the computer."],
  [/-w(?:indowstyle)?\s+h(?:idden)?\b/i, "Hidden window", "Keeps you from seeing that it is running."],
  [/-(?:ep|ex\w*)\s+bypass\b/i, "ExecutionPolicy Bypass", "Skips the Windows setting that blocks downloaded scripts."],
];

/** Readable text only: a wrong guess at the encoding gives mostly symbols. */
function readable(value: string): string | null {
  const clean = value.replace(/\0+$/, "");
  if (clean.length < 4) return null;
  const printable = [...clean].filter((char) => /[\x20-\x7e\r\n\t]/.test(char)).length;
  return printable / [...clean].length > 0.9 ? clean : null;
}

function unscramble(command: string): string | null {
  const found = /(?:-e(?:c|nc|ncodedcommand)?\s+|frombase64string\(\s*['"]|echo\s+['"]?)([A-Za-z0-9+/]{16,}={0,2})/i.exec(command);
  if (!found) return null;
  try {
    const bytes = Uint8Array.from(atob(found[1]), (char) => char.charCodeAt(0));
    // PowerShell's -EncodedCommand is UTF-16; most other uses are UTF-8.
    return readable(new TextDecoder("utf-16le").decode(bytes)) ?? readable(new TextDecoder("utf-8").decode(bytes));
  } catch {
    return null;
  }
}

function matches(command: string, hidden: boolean): CommandFinding[] {
  const found: CommandFinding[] = COMMAND_RULES.filter((rule) => rule.pattern.test(command))
    .map(({ id, title, severity, why, fix, mitre }) => ({ id, title, severity, why, fix, mitre, hidden }));
  const has = (id: string) => found.some((finding) => finding.id === id);
  // The process rules expect a program name; here any word could be one.
  const words = command.split(/[\s;|&()"'`]+/).filter(Boolean);
  for (const rule of PROCESS_RULES) {
    if (rule.id === "ER-PROC-011") continue; // It is about where a program already runs from.
    const powershell = rule.mitre === "T1059.001"; // The command may be typed into PowerShell itself.
    if (rule.command && !rule.command.test(command)) continue;
    if (!powershell && !words.some((word) => rule.target.test(word))) continue;
    // Already said better by a command rule.
    if (rule.id === "ER-PROC-002" && (has("ER-CMD-102") || has("ER-CMD-108"))) continue;
    if (rule.id === "ER-PROC-009" && (has("ER-CMD-102") || has("ER-CMD-109"))) continue;
    found.push({
      id: rule.id, mitre: rule.mitre, hidden,
      title: rule.id === "ER-PROC-001" ? "It hides its window or scrambles its instructions" : rule.title,
      severity: SEVERITY_ORDER[rule.severity] < 1 && powershell ? "HIGH" : rule.severity,
      why: rule.why,
      fix: "Don't run it unless you know exactly who made it and why.",
    });
  }
  return has("ER-CMD-102") ? found.filter((finding) => finding.id !== "ER-CMD-110") : found;
}

export function checkCommand(input: string): CommandResult {
  const command = input.trim().slice(0, MAX_COMMAND);
  const decoded = unscramble(command);
  const outer = matches(command, false);
  const inner = decoded ? matches(decoded, true).filter((finding) => !outer.some((known) => known.id === finding.id)) : [];
  const findings = [...outer, ...inner].sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);
  const all = decoded ? `${command}\n${decoded}` : command;
  const serious = findings.filter((finding) => finding.severity === "CRITICAL" || finding.severity === "HIGH");
  return {
    // Two separate serious signs together are treated like one critical sign.
    verdict: serious.some((finding) => finding.severity === "CRITICAL") || serious.length > 1 ? "stop" : serious.length ? "danger" : findings.length ? "caution" : "none",
    findings,
    decoded,
    addresses: [...new Set(all.match(/\bhttps?:\/\/[^\s"'`<>|)]+/gi) ?? [])].slice(0, 10),
    tools: TOOLS.filter(([pattern]) => pattern.test(all)).map(([, name, meaning]) => ({ name, meaning })),
  };
}
