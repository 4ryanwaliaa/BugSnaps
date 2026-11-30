/* Presentational pieces shared by the public checker and the full report. */
import { AlertTriangle, CheckCircle2, CircleHelp, ShieldAlert, ShieldCheck, XCircle } from "lucide-react";
import { riskFor } from "@/lib/email-exposure/advice";
import type { Breach, CheckState, DomainFacts, ExposureSummary } from "@/lib/email-exposure/types";

export const panel = "rounded-2xl border border-white/[.08] bg-gradient-to-b from-white/[.045] to-white/[.015] p-5 sm:p-6";

const LEVEL = {
  none: { label: "No known breaches", tone: "border-emerald-400/25 bg-emerald-400/[.06]", icon: "text-emerald-300 border-emerald-400/25 bg-emerald-400/10", Icon: ShieldCheck },
  low: { label: "Low exposure", tone: "border-cyan-400/25 bg-cyan-400/[.05]", icon: "text-cyan-300 border-cyan-400/25 bg-cyan-400/10", Icon: ShieldCheck },
  medium: { label: "Medium exposure", tone: "border-amber-400/25 bg-amber-400/[.05]", icon: "text-amber-300 border-amber-400/25 bg-amber-400/10", Icon: ShieldAlert },
  high: { label: "High exposure", tone: "border-rose-400/25 bg-rose-400/[.06]", icon: "text-rose-300 border-rose-400/25 bg-rose-400/10", Icon: ShieldAlert },
} as const;

const RISK_CHIP = {
  high: "border-rose-400/30 bg-rose-400/10 text-rose-200",
  medium: "border-amber-400/30 bg-amber-400/10 text-amber-200",
  low: "border-white/10 bg-white/[.04] text-zinc-300",
} as const;

export function formatDate(value: string | null) {
  if (!value) return "Unknown";
  if (/^\d{4}-\d{2}$/.test(value)) {
    const month = new Date(`${value}-01T00:00:00Z`);
    return Number.isNaN(month.getTime()) ? value : month.toLocaleDateString("en-IN", { year: "numeric", month: "short", timeZone: "UTC" });
  }
  const date = new Date(`${value.slice(0, 10)}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
}

export function DataChip({ name, count }: { name: string; count?: number }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs ${RISK_CHIP[riskFor(name)]}`}>
      {name}
      {count !== undefined && count > 1 && <span className="font-mono text-[10px] opacity-70">×{count}</span>}
    </span>
  );
}

export function SummaryCard({ email, summary }: { email: string; summary: ExposureSummary }) {
  const level = LEVEL[summary.level];
  return (
    <section aria-label="Exposure summary" className={`overflow-hidden rounded-2xl border ${level.tone}`}>
      <div className="flex min-w-0 gap-4 p-5 sm:p-6">
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${level.icon}`}><level.Icon className="h-5 w-5" aria-hidden="true" /></span>
        <div className="min-w-0">
          <p className="break-all font-mono text-[11px] text-zinc-400">{email}</p>
          <h3 className="mt-1.5 text-xl font-semibold tracking-tight text-white sm:text-2xl">{level.label}</h3>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-300">{summary.reason}</p>
        </div>
      </div>
      <dl className="grid grid-cols-2 text-sm sm:grid-cols-4">
        <Stat label="Breaches" value={String(summary.breachCount)} />
        {summary.passwordsExposed === null
          ? <Stat label="Password leaked" value={summary.passwordLeaked ? "Yes" : "No"} />
          : <Stat label="With passwords" value={String(summary.passwordsExposed)} />}
        <Stat label="First breach" value={summary.firstBreach ? formatDate(summary.firstBreach) : "None"} />
        <Stat label="Latest breach" value={summary.latestBreach ? formatDate(summary.latestBreach) : "None"} />
      </dl>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-t border-white/[.07] px-5 py-3.5 sm:px-6">
      <dt className="text-xs text-zinc-500">{label}</dt>
      <dd className="mt-1 font-semibold text-zinc-100">{value}</dd>
    </div>
  );
}

export function BreachHeader({ breach }: { breach: Breach }) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[.05] font-mono text-sm font-semibold text-zinc-200">{breach.title.slice(0, 1).toUpperCase()}</span>
      <div className="min-w-0">
        <p className="font-semibold text-zinc-100">{breach.title}</p>
        <p className="mt-0.5 text-xs text-zinc-500">
          {breach.domain ? <span className="break-all">{breach.domain} · </span> : null}
          {breach.breachDate ? formatDate(breach.breachDate) : "Date not reported"}
          {breach.pwnCount > 0 ? ` · ${breach.pwnCount.toLocaleString("en-IN")} accounts` : null}
        </p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {breach.verified === false && <Flag>Unverified</Flag>}
          {breach.fabricated && <Flag>Likely fabricated</Flag>}
          {breach.spamList && <Flag>Combined list</Flag>}
          {breach.malware && <Flag>Malware</Flag>}
          {breach.stealerLog && <Flag>Stealer log</Flag>}
        </div>
      </div>
    </div>
  );
}

function Flag({ children }: { children: string }) {
  return <span className="rounded-md border border-white/10 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-zinc-400">{children}</span>;
}

const STATE = {
  pass: { Icon: CheckCircle2, tone: "text-emerald-400" },
  warn: { Icon: AlertTriangle, tone: "text-amber-400" },
  fail: { Icon: XCircle, tone: "text-rose-400" },
  unknown: { Icon: CircleHelp, tone: "text-zinc-500" },
} as const;

function Check({ state, title, detail, record }: { state: CheckState; title: string; detail: string; record?: string | null }) {
  const { Icon, tone } = STATE[state];
  return (
    <li className="flex gap-3 rounded-xl border border-white/[.07] bg-white/[.02] p-4">
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${tone}`} aria-hidden="true" />
      <div className="min-w-0">
        <p className="text-sm font-medium text-zinc-100">{title}</p>
        <p className="mt-1 text-xs leading-relaxed text-zinc-400">{detail}</p>
        {record && <p className="mt-2 break-all font-mono text-[11px] leading-relaxed text-zinc-500">{record}</p>}
      </div>
    </li>
  );
}

export function DomainCard({ facts }: { facts: DomainFacts }) {
  const mailbox = facts.disposable
    ? "This looks like a throwaway inbox service."
    : facts.provider
      ? `${facts.freeProvider ? "A personal mailbox at" : "Mail for this domain is handled by"} ${facts.provider}.`
      : "A custom domain with its own mail servers.";
  return (
    <section aria-labelledby="domain-title" className={panel}>
      <p className="font-mono text-[10px] uppercase tracking-[.16em] text-zinc-500">Email domain</p>
      <h3 id="domain-title" className="mt-2 text-base font-semibold text-white">Can someone fake mail from <span className="break-all font-mono text-cyan-200">{facts.domain}</span>?</h3>
      <p className="mt-2 text-sm leading-relaxed text-zinc-400">{mailbox} {facts.freeProvider ? "Big providers protect their own domain, so this mostly matters for custom domains." : ""}</p>
      <ul className="mt-4 space-y-2">
        <Check state={facts.mx.state} title="Receives email (MX)" detail={facts.mx.state === "pass" ? `Mail servers: ${facts.mx.hosts.slice(0, 3).join(", ")}${facts.mx.hosts.length > 3 ? "…" : ""}` : facts.mx.state === "fail" ? "No mail servers are listed, so this address probably can’t receive email." : "The DNS lookup didn’t answer."} />
        <Check state={facts.spf.state} title="Approved senders (SPF)" detail={facts.spf.detail} record={facts.spf.record} />
        <Check state={facts.dmarc.state} title="Spoofing policy (DMARC)" detail={facts.dmarc.detail} record={facts.dmarc.record} />
      </ul>
    </section>
  );
}

/** LeakCheck's one condition for its free API is a visible "Powered by LeakCheck" link. */
export function Attribution({ source }: { source: { name: string; url: string } }) {
  return (
    <p className="text-xs leading-relaxed text-zinc-500">
      Powered by <a href={source.url} className="text-zinc-300 underline-offset-2 hover:underline" rel="noopener">{source.name}</a>. A clean result doesn’t prove an address was never exposed.
    </p>
  );
}
