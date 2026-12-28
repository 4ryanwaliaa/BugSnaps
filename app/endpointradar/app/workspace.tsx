"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import Link from "next/link";
import { KevContext } from "./kev-context";
import ClientReport from "./client-report";
import { PcCheckSteps } from "@/components/endpointradar/pc-check-steps";
import { defenderTamperStatus } from "@/lib/endpointradar/defender-tamper";
import { secureBootServicing } from "@/lib/endpointradar/secure-boot-servicing";
import { Activity, ArrowLeft, ArrowUpRight, ChevronDown, CircleHelp, FileJson, Filter, Laptop, LockKeyhole, Radar, Search, Shield, ShieldAlert, Trash2, Upload } from "lucide-react";

export type Finding = { title: string; severity: string; description: string; fix: string };
export type Check = { id: string; status: "pass" | "fail" | "unknown"; evidence: string };
export type Scan = {
  hostname: string; ip: string; level: string; score: number | null; date: string; connection: string;
  findings: Finding[]; warnings: string[]; antivirus: string; defenderTamper: string; firewall: string; patches: string; secureBoot: string; driveEncryption: string; servicingStatus: string; servicingError: string;
  /** Named checks with a plain answer each, when the scan recorded them. */
  checks?: Check[];
};
const MAX_FILE = 5 * 1024 * 1024;
const MAX_RECORDS = 100;
const MAX_FINDINGS = 1000;
// What the PC check produces, for a made-up computer.
const demo: Scan = {
  hostname: "EXAMPLE-PC", ip: "This PC", level: "HIGH", score: null,
  date: "2026-12-14T10:15:00Z", connection: "Example", antivirus: "Enabled", defenderTamper: "Enabled", firewall: "All profiles on", patches: "61 days since last patch", secureBoot: "Enabled", driveEncryption: "Disabled", servicingStatus: "Unknown", servicingError: "Unknown",
  warnings: [],
  checks: [
    { id: "Antivirus", status: "pass", evidence: "Microsoft Defender is on." },
    { id: "Defender tamper protection", status: "pass", evidence: "Other programs cannot switch Defender off." },
    { id: "Virus definitions", status: "pass", evidence: "Updated 0 day(s) ago." },
    { id: "Windows Firewall", status: "pass", evidence: "On for all network types." },
    { id: "Windows updates", status: "fail", evidence: "The last recorded update was 61 days ago." },
    { id: "Windows version", status: "pass", evidence: "Microsoft Windows 11 Pro." },
    { id: "Drive encryption", status: "fail", evidence: "Protection is off or paused for C:" },
    { id: "Secure Boot", status: "pass", evidence: "On." },
    { id: "Permission prompts (UAC)", status: "pass", evidence: "On." },
    { id: "Remote Desktop", status: "fail", evidence: "This PC accepts Remote Desktop connections." },
  ],
  findings: [
    { severity: "HIGH", title: "No Windows update recorded for 61 days", description: "Microsoft normally releases security updates every month. Some updates are not recorded here, so check to be sure.", fix: "Open Settings, choose Windows Update, press Check for updates, and restart if it asks." },
    { severity: "MEDIUM", title: "Your drive is not protected by encryption", description: "If this PC is lost or stolen, someone could read the files on its drive without your password.", fix: "Open Settings, choose Privacy & security, then Device encryption, and turn it on. Save the recovery key somewhere safe first." },
    { severity: "MEDIUM", title: "Remote Desktop is on", description: "It lets people sign in to this PC from another device. That is fine if you use it, and a risk if you do not.", fix: "If you do not use it, open Settings, choose System, then Remote Desktop, and turn it off." },
  ],
};
const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const value = (v: unknown, fallback = "Unknown") => typeof v === "string" && v.trim() ? v.trim().slice(0, 5000) : fallback;
const obj = (v: unknown) => isObject(v) ? v : {};
export function normalize(raw: unknown): Scan {
  if (!isObject(raw) || !Array.isArray(raw.vulnerabilities)) throw new Error("This isn’t an EndpointRadar result file. Choose endpointradar-pc-check.json from your Desktop, or a scan JSON from the EndpointRadar scanner.");
  const findings = raw.vulnerabilities;
  if (findings.length > MAX_FINDINGS) throw new Error(`This record exceeds the ${MAX_FINDINGS} findings limit.`);
  const av = obj(raw.antivirus), firewall = obj(raw.firewall), profiles = obj(firewall.profiles), patches = obj(raw.patches);
  const states = ["Domain", "Private", "Public"].map(name => value(obj(profiles[name]).state).toUpperCase());
  const avStatus = value(av.status);
  const firewallStatus = states.some(s => s === "OFF") ? "Profile off" : states.every(s => s === "ON") ? "All profiles on" : "Unknown";
  const days = patches.days_since_last_patch;
  const protection = obj(raw.device_protection);
  const servicing = secureBootServicing(raw.secure_boot_servicing);
  // Older scan files do not contain these optional checks.
  const protectionState = (entry: unknown) => {
    const state = value(obj(entry).state, "unknown").toLowerCase();
    return state === "enabled" ? "Enabled" : state === "disabled" ? "Disabled" : "Unknown";
  };
  const checks = Array.isArray(raw.posture_checks) ? raw.posture_checks.flatMap((item: unknown): Check[] => {
    const check = obj(item);
    const state = check.status;
    if (typeof check.id !== "string" || (state !== "pass" && state !== "fail" && state !== "unknown")) return [];
    return [{ id: check.id.slice(0, 200), status: state, evidence: value(check.evidence, "").slice(0, 1000) }];
  }).slice(0, 100) : [];
  return {
    ...(checks.length ? { checks } : {}),
    hostname: value(raw.hostname, value(obj(raw.system_info).hostname, "Unnamed endpoint")),
    ip: value(raw.target_ip, value(raw.device_id, "Not provided")),
    level: value(raw.risk_level).toUpperCase(),
    score: typeof raw.risk_score === "number" && Number.isFinite(raw.risk_score) ? raw.risk_score : null,
    date: value(raw.last_scan_at, ""), connection: value(raw.connection_status, "Not provided"),
    antivirus: avStatus === "Unknown" ? "Unknown" : avStatus.toLowerCase().replace(/^./, c => c.toUpperCase()),
    defenderTamper: defenderTamperStatus(av.defender_tamper_protection),
    firewall: firewallStatus,
    patches: typeof days === "number" && Number.isFinite(days) && days >= 0 ? `${days} days since last patch` : "Unknown",
    secureBoot: protectionState(protection.secure_boot), driveEncryption: protectionState(protection.system_drive_encryption), servicingStatus: servicing.status, servicingError: servicing.error,
    warnings: Array.isArray(raw.warnings) ? raw.warnings.filter((item: unknown): item is string => typeof item === "string" && Boolean(item.trim())).slice(0, 20).map((item: string) => item.trim().slice(0, 1000)) : [],
    findings: findings.map((item: unknown) => { const f = obj(item); return { title: value(f.title, "Untitled finding"), severity: value(f.severity, "INFO").toUpperCase(), description: value(f.description, "No description provided."), fix: value(f.fix, "No remediation provided.") }; }),
  };
}
/** Index of the most serious finding, so its fix is open when results appear. */
function topFinding(scan: Scan): number | null {
  let top: number | null = null;
  scan.findings.forEach((f, i) => { if (top === null || (rank[f.severity] ?? 4) < (rank[scan.findings[top].severity] ?? 4)) top = i; });
  return top;
}
const severityColor: Record<string, string> = { CRITICAL: "text-red-300 bg-red-400/10 border-red-400/20", HIGH: "text-orange-300 bg-orange-400/10 border-orange-400/20", MEDIUM: "text-amber-300 bg-amber-400/10 border-amber-400/20", LOW: "text-blue-300 bg-blue-400/10 border-blue-400/20" };
const rank: Record<string, number> = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
// Import identity is intentionally conservative: records must agree on both fields.
// A hostname or address can be reused, so an operator should verify matches.
const deviceKey = (scan: Scan) => `${scan.hostname.trim().toLowerCase()}\u0000${scan.ip.trim().toLowerCase()}`;
const scanTime = (scan: Scan) => { const time = Date.parse(scan.date); return Number.isFinite(time) && time <= Date.now() ? time : null; };
function freshness(scan: Scan) {
  const time = scanTime(scan);
  if (time === null || time > Date.now()) return "Missing or invalid time";
  return Date.now() - time > 7 * 24 * 60 * 60_000 ? "Old result" : "Recent result";
}
function dateLabel(date: string) { const d = new Date(date); return date && !Number.isNaN(d.getTime()) ? d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "Not provided"; }
const panel = "rounded-2xl border border-white/[0.08] bg-[#10141d]";
const button = "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400";
function Badge({ severity }: { severity: string }) { return <span className={`inline-flex rounded-md border px-2 py-1 text-[10px] font-bold tracking-wider ${severityColor[severity] || "border-white/10 bg-white/5 text-zinc-300"}`}>{severity}</span>; }

function Summary({ scan, high, isDemo }: { scan: Scan; high: number; isDemo: boolean }) {
  const total = scan.findings.length;
  const unknown = scan.checks?.filter(c => c.status === "unknown").length ?? 0;
  const first = topFinding(scan);
  return <section className={`mb-5 rounded-2xl border p-5 md:p-6 ${total ? "border-amber-400/25 bg-amber-500/[0.07]" : "border-emerald-400/25 bg-emerald-500/[0.07]"}`} aria-label="Summary">
    <h2 className="text-xl font-semibold">{total ? `${total} thing${total === 1 ? "" : "s"} to fix${high ? `, ${high} of them important` : ""}` : "Nothing to fix in the settings we checked"}</h2>
    <p className="mt-2 text-sm leading-6 text-zinc-300">{first !== null ? <>Start with: <strong className="text-white">{scan.findings[first].title}</strong>. The steps are open below.</> : "Run the check again every month or so, or after a big change to this PC."}{unknown > 0 && ` ${unknown} check${unknown === 1 ? "" : "s"} couldn’t give an answer.`}{!isDemo && freshness(scan) === "Old result" && " This result is more than 7 days old, so run the check again for a current picture."}</p>
  </section>;
}
const checkLook = { fail: { label: "Fix", tone: "text-amber-300" }, unknown: { label: "Unknown", tone: "text-zinc-400" }, pass: { label: "OK", tone: "text-emerald-300" } } as const;
const checkOrder = { fail: 0, unknown: 1, pass: 2 } as const;
function CheckList({ checks }: { checks: Check[] }) {
  return <section className={`${panel} mt-5 p-5 md:p-6`}><h2 className="text-lg font-semibold">What we checked</h2><ul className="mt-4 grid gap-x-8 sm:grid-cols-2">{[...checks].sort((a, b) => checkOrder[a.status] - checkOrder[b.status]).map((check, i) => <li key={i} className="flex gap-4 border-t border-white/[0.06] py-3 text-sm"><span className={`w-16 shrink-0 font-semibold ${checkLook[check.status].tone}`}>{checkLook[check.status].label}</span><span className="min-w-0"><span className="block break-words font-medium text-zinc-100">{check.id}</span><span className="mt-0.5 block break-words text-zinc-400">{check.evidence}</span></span></li>)}</ul></section>;
}

export default function Workspace() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [scan, setScan] = useState<Scan | null>(null);
  const [scans, setScans] = useState<Scan[]>([]);
  const [isDemo, setIsDemo] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [severity, setSeverity] = useState("ALL");
  const [expanded, setExpanded] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const findings = useMemo(() => (scan?.findings || []).map((f, i) => ({...f, i})).filter(f => (severity === "ALL" || f.severity === severity) && `${f.title} ${f.description} ${f.fix}`.toLowerCase().includes(query.toLowerCase())).sort((a, b) => (rank[a.severity] ?? 4) - (rank[b.severity] ?? 4)), [scan, query, severity]);
  const latest = useMemo(() => {
    const byDevice = new Map<string, Scan>();
    for (const [index, record] of scans.entries()) {
      const key = record.hostname === "Unnamed endpoint" || record.ip === "Not provided" || scanTime(record) === null ? `unidentified-${index}` : deviceKey(record), current = byDevice.get(key);
      if (!current || (scanTime(record) ?? -Infinity) > (scanTime(current) ?? -Infinity)) byDevice.set(key, record);
    }
    return [...byDevice.values()];
  }, [scans]);
  const previous = useMemo(() => {
    if (!scan || scanTime(scan) === null || scan.hostname === "Unnamed endpoint" || scan.ip === "Not provided") return null;
    return scans.filter(record => deviceKey(record) === deviceKey(scan) && scanTime(record) !== null && scanTime(record)! < scanTime(scan)!).sort((a, b) => scanTime(b)! - scanTime(a)!)[0] ?? null;
  }, [scan, scans]);
  const newInLaterScan = scan?.findings.filter(f => previous && !previous.findings.some(old => old.title.trim().toLowerCase() === f.title.trim().toLowerCase())) ?? [];
  const missingFromLaterScan = previous?.findings.filter(f => !scan?.findings.some(current => current.title.trim().toLowerCase() === f.title.trim().toLowerCase())) ?? [];
  const clear = () => { setScan(null); setScans([]); setIsDemo(false); setError(""); setQuery(""); setSeverity("ALL"); setExpanded(null); if (fileRef.current) fileRef.current.value = ""; };
  const load = (next: Scan, sample = false) => { setScan(next); if (sample) setScans([next]); setIsDemo(sample); setError(""); setQuery(""); setSeverity("ALL"); setExpanded(topFinding(next)); };
  function onFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]; event.target.value = "";
    if (file) void openFile(file);
  }
  function onDrop(event: DragEvent) {
    event.preventDefault(); setDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) void openFile(file);
  }
  async function openFile(file: File) {
    setError("");
    if (/\.ps1$/i.test(file.name)) { setError("That’s the check itself. Run it first (step 2), then add the result file it saves on your Desktop: endpointradar-pc-check.json"); return; }
    if (file.size > MAX_FILE) { setError("This file is over the 5 MB limit. Export one device at a time and try again."); return; }
    try {
      const raw: unknown = JSON.parse(await file.text());
      const records = Array.isArray(raw) ? raw : [raw];
      if (!records.length || records.length > MAX_RECORDS) throw new Error(`Import a file containing 1 to ${MAX_RECORDS} scan records.`);
      const next = records.map(normalize);
      // Import replaces demo data and otherwise adds records for comparison.
      const all = isDemo ? next : [...scans, ...next];
      if (all.length > MAX_RECORDS) throw new Error(`Keep at most ${MAX_RECORDS} records in this browser session.`);
      setScans(all);
      const imported = [...next].sort((a, b) => (scanTime(b) ?? -Infinity) - (scanTime(a) ?? -Infinity))[0];
      // An older import is historical evidence, not the current posture.
      const sameDevice = imported.hostname !== "Unnamed endpoint" && imported.ip !== "Not provided" && scanTime(imported) !== null
        ? all.filter(record => deviceKey(record) === deviceKey(imported) && scanTime(record) !== null)
        : [imported];
      load([...sameDevice].sort((a, b) => (scanTime(b) ?? -Infinity) - (scanTime(a) ?? -Infinity))[0]);
    } catch (e) { setError(e instanceof SyntaxError ? "We couldn’t read this file. Choose the endpointradar-pc-check.json file from your Desktop and try again." : e instanceof Error ? e.message : "Could not import this file."); }
  }
  // The product page links straight to the example.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("example") === "1") load(demo, true);
    // Once, on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const high = scan?.findings.filter(f => f.severity === "HIGH" || f.severity === "CRITICAL").length ?? 0;
  return <div className="min-h-screen bg-[#090d14] text-zinc-100">
    <header className="border-b border-white/[0.08] bg-[#0d1119]/95"><div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-4 md:px-8">
      <Link href="/endpointradar" className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-500/15 text-blue-400"><Radar size={22} /></span><span><strong className="block text-sm tracking-tight">EndpointRadar</strong><span className="block text-[10px] font-semibold uppercase tracking-[0.15em] text-zinc-500">by BugSnaps</span></span></Link>
      <div className="flex items-center gap-3"><a className="text-sm text-teal-300 hover:underline" href="/endpointradar-console/index.html">Network console</a><Link className="text-xs text-zinc-400 transition hover:text-white" href="/endpointradar">About the product <ArrowUpRight className="inline" size={14}/></Link></div>
    </div></header>
    <main id="main" className="mx-auto max-w-[1440px] px-5 pb-16 pt-8 md:px-8 md:pt-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5"><div><div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-blue-400"><span className="h-1.5 w-1.5 rounded-full bg-blue-400"/> Endpoint security workspace</div><h1 className="text-3xl font-semibold tracking-tight md:text-4xl">{scan ? "Your results" : "Check your Windows PC"}</h1><p className="mt-2 text-sm leading-6 text-zinc-400">{scan ? "What’s fine, what needs a change, and how to change it." : "See if your antivirus, firewall, updates and other safety settings are on, and how to fix the ones that aren’t."}</p></div><div className="flex flex-wrap gap-2"><input ref={fileRef} type="file" accept=".json,application/json" className="hidden" onChange={onFile}/><button onClick={() => fileRef.current?.click()} className={`${button} bg-blue-600 text-white hover:bg-blue-500`}><Upload size={16}/>{scan && !isDemo ? "Add another result" : "Add result file"}</button>{!scans.length && <button onClick={() => load(demo, true)} className={`${button} border border-white/10 bg-white/[0.04] text-zinc-200 hover:bg-white/[0.08]`}><Activity size={16}/>See an example</button>}</div></div>
      <div className="mb-6 flex items-start gap-3 rounded-xl border border-blue-400/15 bg-blue-500/[0.06] px-4 py-3 text-xs leading-5 text-blue-100/80"><LockKeyhole size={16} className="mt-0.5 shrink-0 text-blue-400"/><p><strong className="text-blue-200">Your results stay in this browser tab.</strong> The file isn’t uploaded, and it’s gone when you close the page. No account needed.</p></div>
      {error && <div role="alert" className="mb-5 rounded-xl border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-200">{error}</div>}
      {latest.length > 1 && <section className={`${panel} mb-5 overflow-hidden`} aria-label="Imported devices"><div className="border-b border-white/[0.07] p-5"><h2 className="text-lg font-semibold">Device overview</h2><p className="mt-1 text-xs leading-5 text-zinc-400">Latest dated imported result per identified device. Records with missing identity or scan time are shown separately. Old means more than 7 days; missing or invalid scan times need attention. This view does not detect devices that have not been imported.</p></div><div className="overflow-x-auto"><table className="w-full min-w-[800px] text-left text-xs"><thead className="text-zinc-500"><tr><th className="p-4">Device</th><th className="p-4">Last checked</th><th className="p-4">Freshness</th><th className="p-4">Firewall</th><th className="p-4">Antivirus</th><th className="p-4">Updates</th><th className="p-4">Findings</th></tr></thead><tbody className="divide-y divide-white/[0.06]">{latest.map((device, i) => <tr key={i} className="text-zinc-300"><td className="p-4"><button onClick={() => load(device, isDemo)} className="font-semibold text-blue-300 hover:underline">{device.hostname}</button><span className="mt-1 block text-zinc-500">{device.ip}</span></td><td className="p-4">{dateLabel(device.date)}</td><td className={`p-4 font-semibold ${freshness(device) === "Recent result" ? "text-emerald-300" : "text-amber-300"}`}>{freshness(device)}</td><td className="p-4">{device.firewall}</td><td className="p-4">{device.antivirus}</td><td className="p-4">{device.patches}</td><td className="p-4">{device.findings.length}</td></tr>)}</tbody></table></div></section>}
      {!scan ? <div className="grid items-start gap-5 lg:grid-cols-[1.5fr_1fr]"><section className={`${panel} p-6 md:p-8`} aria-label="How to check this PC">
        <PcCheckSteps lastStep={<><h3 className="font-semibold">Add the result here</h3><div onDragOver={e => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={onDrop} className={`mt-3 rounded-2xl border-2 border-dashed p-6 text-center transition-colors ${dragging ? "border-teal-300 bg-teal-300/10" : "border-white/15 bg-white/[0.02]"}`}><FileJson size={28} className="mx-auto text-teal-200" aria-hidden="true"/><p className="mt-3 text-sm text-slate-200">Drop <code className="break-all text-teal-100">endpointradar-pc-check.json</code> here</p><button onClick={() => fileRef.current?.click()} className={`${button} mt-4 min-h-11 border border-white/15 bg-white/[0.05] hover:bg-white/[0.1]`}><Upload size={16}/>Choose the file</button></div></>}/>
      </section><aside className="space-y-5"><div className={`${panel} p-6`}><h2 className="flex items-center gap-2 text-sm font-semibold"><Shield size={17} className="text-blue-400"/> What it looks at</h2><ul className="mt-4 space-y-2 text-sm leading-6 text-zinc-300">{["Antivirus and virus definitions", "Windows Firewall", "Windows updates and version", "Drive encryption and Secure Boot", "Permission prompts (UAC)", "Remote Desktop"].map(item => <li key={item}>{item}</li>)}</ul><p className="mt-4 text-xs leading-5 text-zinc-400">It’s a one-time look at settings. It doesn’t search for viruses or watch your PC.</p><button onClick={() => load(demo, true)} className="mt-4 min-h-11 text-sm font-semibold text-blue-300 hover:underline">See an example result</button></div>
        <details className={`${panel} p-6`}><summary className="flex cursor-pointer items-center gap-2 text-sm font-semibold"><CircleHelp size={17} className="text-blue-400"/> For IT teams: the full scanner</summary><p className="mt-4 text-sm leading-6 text-zinc-400">The open-source Python scanner also looks at open ports, services and installed software. Install it, run this, then add <code className="text-zinc-200">scan.json</code> here. You can add up to {MAX_RECORDS} results to compare devices.</p><code className="mt-3 block overflow-x-auto rounded-xl border border-white/5 bg-black/30 p-4 text-xs leading-6 text-blue-200">endpointradar scan -f json -o scan.json</code><a href="https://github.com/4ryanwalia/EndpointRadar#installation" target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-blue-400 hover:text-blue-300">Installation instructions <ArrowUpRight size={15}/></a></details></aside></div> : <>
        {isDemo && <div className="mb-5 rounded-xl border border-amber-400/20 bg-amber-500/[0.08] px-4 py-3 text-sm text-amber-200">This is an example, not your PC. <button onClick={clear} className="font-semibold underline">Check my own PC</button></div>}
        {scan.warnings.length > 0 && <section className="mb-5 rounded-xl border border-amber-400/20 bg-amber-500/[0.08] p-4" aria-label="Scan visibility warnings"><h2 className="text-sm font-semibold text-amber-200">Some checks couldn’t be completed</h2><ul className="mt-2 list-inside list-disc space-y-1 text-xs leading-5 text-amber-100/80">{scan.warnings.map((warning, i) => <li key={i}>{warning}</li>)}</ul></section>}
        {previous && <section className={`${panel} mb-5 p-5`}><h2 className="text-sm font-semibold">Comparison with previous scan</h2><p className="mt-2 text-xs leading-5 text-zinc-400">Previous: {dateLabel(previous.date)} · Current: {dateLabel(scan.date)}. Matching uses hostname and address; verify that both records refer to the same device.</p><p className="mt-3 text-sm text-zinc-300">{newInLaterScan.length} newly reported · {missingFromLaterScan.length} previous finding{missingFromLaterScan.length === 1 ? " is" : "s are"} no longer reported{previous.firewall !== scan.firewall ? ` · Firewall: ${previous.firewall} → ${scan.firewall}` : ""}{previous.antivirus !== scan.antivirus ? ` · Antivirus: ${previous.antivirus} → ${scan.antivirus}` : ""}.</p>{missingFromLaterScan.length > 0 && <ul className="mt-3 space-y-2 text-sm text-zinc-400">{missingFromLaterScan.map((f, i) => <li key={i}>• {f.title}</li>)}</ul>}<p className="mt-3 text-xs leading-5 text-amber-200/80">Not reported is not proof of a fix: verify that the later scan checked the same control with comparable permissions and coverage.</p></section>}
        <Summary scan={scan} high={high} isDemo={isDemo} />
        <section className={`${panel} mb-5 overflow-hidden`}><div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] p-5 md:p-6"><div className="flex items-center gap-4"><div className="grid h-12 w-12 place-items-center rounded-xl border border-blue-500/20 bg-blue-500/10 text-blue-400"><Laptop size={23}/></div><div><div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-semibold">{scan.hostname}</h2><Badge severity={scan.level}/></div><p className="mt-1 text-xs text-zinc-500">{scan.ip} <span className="mx-1.5">·</span> {scan.connection} <span className="mx-1.5">·</span> {dateLabel(scan.date)}</p></div></div><button onClick={clear} className={`${button} border border-white/10 text-zinc-400 hover:text-white`}><Trash2 size={15}/>Clear data</button></div>
          <div className="grid gap-px bg-white/[0.06] sm:grid-cols-2 lg:grid-cols-4">{scan.score === null && scan.checks ? <div className="bg-[#10141d] p-5"><p className="text-xs font-medium text-zinc-500">Checks passed</p><p className="mt-3 text-3xl font-semibold">{scan.checks.filter(c => c.status === "pass").length}<span className="text-base font-normal text-zinc-500"> of {scan.checks.length}</span></p><p className="mt-2 text-xs text-zinc-500">On the day you ran it</p></div> : <div className="bg-[#10141d] p-5"><p className="text-xs font-medium text-zinc-500">Risk score</p><div className="mt-3 flex items-baseline gap-2"><span className="text-3xl font-semibold">{scan.score ?? "—"}</span><span className="text-xs text-zinc-500">points</span></div><p className="mt-2 text-xs text-zinc-500">As reported by the scanner. Lower is better.</p></div>}<div className="bg-[#10141d] p-5"><p className="text-xs font-medium text-zinc-500">Findings</p><p className="mt-3 text-3xl font-semibold">{scan.findings.length}</p><p className="mt-2 text-xs text-zinc-500">Across this scan</p></div><div className="bg-[#10141d] p-5"><p className="text-xs font-medium text-zinc-500">High priority</p><p className="mt-3 text-3xl font-semibold text-orange-300">{high}</p><p className="mt-2 text-xs text-zinc-500">High and critical findings</p></div><div className="bg-[#10141d] p-5"><p className="text-xs font-medium text-zinc-500">Scan visibility</p><p className="mt-4 text-sm font-semibold">{scan.connection}</p><p className="mt-3 text-xs text-zinc-500">Point-in-time assessment</p></div></div></section>
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]"><section className={panel}><div className="border-b border-white/[0.07] p-5 md:p-6"><div className="flex flex-wrap items-start justify-between gap-4"><div><h2 className="text-lg font-semibold">What to fix</h2><p className="mt-1 text-xs text-zinc-500">Most serious first. Open one to see how to fix it.</p></div><span className="rounded-full border border-white/10 px-3 py-1 text-xs text-zinc-400">{findings.length} shown</span></div>{scan.findings.length > 5 && <div className="mt-5 flex flex-wrap gap-2"><label className="flex min-w-[180px] flex-1 items-center gap-2 rounded-xl border border-white/10 bg-black/20 px-3 text-zinc-500"><Search size={16}/><span className="sr-only">Search findings</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search findings" className="w-full bg-transparent py-3 text-sm text-white outline-none placeholder:text-zinc-600"/></label><label className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/20 px-3 text-zinc-500"><Filter size={15}/><span className="sr-only">Filter severity</span><select value={severity} onChange={e => setSeverity(e.target.value)} className="bg-transparent py-3 text-sm text-zinc-300 outline-none"><option value="ALL">All severities</option>{["CRITICAL", "HIGH", "MEDIUM", "LOW", "INFO"].map(s => <option key={s} value={s}>{s}</option>)}</select></label></div>}</div>
          <div className="divide-y divide-white/[0.06]">{findings.length ? findings.map(f => <article key={f.i} className="p-5 md:px-6"><button onClick={() => setExpanded(expanded === f.i ? null : f.i)} aria-expanded={expanded === f.i} className="flex w-full items-center gap-3 text-left"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/[0.04] text-zinc-400"><ShieldAlert size={17}/></span><span className="min-w-0 flex-1"><span className="block break-words text-sm font-semibold">{f.title}</span></span><Badge severity={f.severity}/><ChevronDown size={16} className={`shrink-0 text-zinc-500 transition ${expanded === f.i ? "rotate-180" : ""}`}/></button>{expanded === f.i && <div className="ml-12 mt-4 space-y-4 text-sm leading-6 text-zinc-400"><p>{f.description}</p><div className="rounded-xl border border-blue-400/10 bg-blue-500/[0.06] p-4"><p className="mb-1 text-xs font-bold uppercase tracking-wider text-blue-300">How to fix it</p><p className="text-zinc-300">{f.fix}</p></div></div>}</article>) : <p className="p-8 text-center text-sm text-zinc-500">{scan.findings.length ? "No findings match these filters." : "Nothing to fix was found in the settings we checked."}</p>}</div></section>
          <aside className="space-y-5">{!scan.checks && <div className={`${panel} p-5`}><h2 className="flex items-center gap-2 text-sm font-semibold"><Shield size={17} className="text-blue-400"/> Posture snapshot</h2><p className="mt-1 text-xs text-zinc-500">Values reported by the scan</p><div className="mt-5 divide-y divide-white/[0.06]">{[["Antivirus",scan.antivirus],["Defender tamper protection",scan.defenderTamper],["Firewall",scan.firewall],["Patching",scan.patches],["Secure Boot",scan.secureBoot],["System drive protection",scan.driveEncryption]].map(([label, state]) => <div key={label} className="flex justify-between gap-3 py-3 text-xs"><span className="text-zinc-500">{label}</span><span className="text-right text-zinc-200">{state}</span></div>)}</div><p className="mt-3 text-xs leading-5 text-zinc-500">Defender tamper protection applies to Microsoft Defender only; it does not describe third-party products. Unknown means the scan did not establish a status, including older reports without these checks. System drive protection may be disabled because encryption is suspended or the drive is unencrypted. Confirm status on the device. Limited-visibility scans cannot assess every control.</p></div>}<div className="rounded-2xl border border-blue-500/15 bg-blue-500/[0.06] p-5"><h2 className="text-sm font-semibold text-blue-200">What to do next</h2><p className="mt-3 text-sm leading-6 text-zinc-300">Fix the first item, run the check again, and add the new result here to compare the two.</p><a href="/wifi-device-checker" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-blue-300 hover:underline">Check who’s on your Wi-Fi</a></div></aside></div>
        {scan.checks && <CheckList checks={scan.checks} />}
      </>}
      {scans.length > 0 && <div className="mt-5"><ClientReport scans={scans} isDemo={isDemo} /></div>}
      {scan && <section className={`${panel} mt-5 p-5`} aria-label="Secure Boot certificate servicing"><h2 className="text-sm font-semibold">Secure Boot certificate servicing</h2><p className="mt-2 text-sm text-zinc-300">Windows-reported status: {scan.servicingStatus} · Error code: {scan.servicingError}</p><p className="mt-2 text-xs leading-5 text-zinc-400">This is the Windows registry status for 2023 certificate servicing, separate from whether Secure Boot is on. Unknown means the scan did not provide a usable value. A nonzero error merits investigation; this status alone does not establish full protection.</p></section>}
      {scan && <div className="mt-5"><KevContext /></div>}
      <div className="mt-8 flex flex-wrap justify-between gap-3 text-xs text-zinc-500"><Link href="/endpointradar" className="inline-flex items-center gap-1 hover:text-zinc-300"><ArrowLeft size={14}/> Back to EndpointRadar</Link><span>Built by BugSnaps · Point-in-time posture, not continuous monitoring</span></div>
    </main></div>;
}
