"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, ChevronDown, CircleHelp, RotateCcw, ShieldAlert, ShieldCheck, Trash2, XCircle } from "lucide-react";
import { CopyButton, SeverityChip, severityLabel } from "@/components/endpointradar/finding-ui";
import type { PcFinding, PcResult } from "@/lib/endpointradar/pc-snapshot";
import { cn } from "@/lib/utils";

const keyOf = (finding: PcFinding, index: number) => `${finding.id}:${index}`;
const plural = (n: number, one: string) => `${n.toLocaleString()} ${one}${n === 1 ? "" : "s"}`;

/** The result as text for whoever helps with this PC. Commands are left out: they can contain passwords. */
function summary(result: PcResult): string {
  return [
    `EndpointRadar PC check${result.takenAt ? `, ${new Date(result.takenAt).toLocaleString()}` : ""}`,
    ...result.checks.map((check) => `- ${check.name}: ${check.status === "pass" ? "OK" : check.status === "fail" ? "LOOK AT THIS" : "NOT CHECKED"}. ${check.detail}`),
    "",
    result.findings.length ? "To look at:" : "Nothing on the list was found. That isn't proof the PC is clean.",
    ...result.findings.map((finding, i) => `${i + 1}. [${severityLabel(finding.severity)}] ${finding.title}\n   What to do: ${finding.fix}`),
  ].join("\n");
}

const VERDICT = {
  act: { Icon: ShieldAlert, tone: "border-orange-400/35 bg-orange-500/[0.08]", icon: "text-orange-300" },
  review: { Icon: AlertTriangle, tone: "border-amber-300/30 bg-amber-400/[0.07]", icon: "text-amber-200" },
  clear: { Icon: ShieldCheck, tone: "border-teal-300/35 bg-teal-300/[0.07]", icon: "text-teal-200" },
};
const STATUS = {
  pass: { Icon: CheckCircle2, className: "text-teal-300", label: "OK" },
  fail: { Icon: XCircle, className: "text-orange-300", label: "Look at this" },
  unknown: { Icon: CircleHelp, className: "text-slate-400", label: "Not checked" },
};

export function PcResultView({ result, sample, onAgain }: { result: PcResult; sample: boolean; onAgain: () => void }) {
  const [done, setDone] = useState<string[]>([]);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);

  const { Icon, tone, icon } = VERDICT[result.verdict];
  const total = result.findings.length;
  const title = result.verdict === "act" ? `${plural(total, "thing")} to look at today` : result.verdict === "review" ? `${plural(total, "thing")} worth a look` : "Nothing on our list was found";
  const lead = result.verdict === "act"
    ? "Start with the first one. Each has steps you can follow yourself."
    : result.verdict === "review"
      ? "Nothing urgent. Read each one and decide if it belongs on your PC."
      : "Good news, but not proof the PC is clean. No single check can promise that.";

  return (
    <div>
      {sample && (
        <p className="mb-4 rounded-xl border border-sky-400/30 bg-sky-400/[0.08] px-4 py-3 text-sm leading-relaxed text-sky-100">
          <strong className="font-semibold">Example.</strong> This is a made-up PC whose owner pasted a fake &ldquo;prove you&apos;re human&rdquo; command. It isn&apos;t yours.
        </p>
      )}
      <section aria-labelledby="pc-result-title" className={cn("er-rise rounded-2xl border p-5 sm:p-6", tone)}>
        <div className="flex gap-4">
          <Icon className={cn("mt-1 h-8 w-8 flex-none", icon)} aria-hidden="true" />
          <div className="min-w-0">
            <h2 id="pc-result-title" ref={heading} tabIndex={-1} className="scroll-mt-32 text-2xl font-semibold tracking-tight outline-none sm:text-3xl">{title}</h2>
            <p className="mt-1.5 text-[15px] leading-relaxed text-slate-300">{lead}</p>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Looked at {plural(result.counts.programs, "program")}, {plural(result.counts.listeners, "open port")} and {plural(result.counts.startup, "startup item")}
              {result.takenAt ? `, as they were at ${new Date(result.takenAt).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}` : ""}.
            </p>
          </div>
        </div>
      </section>

      <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
        {result.checks.map((check, index) => {
          const status = STATUS[check.status];
          return (
            <li key={check.name} style={{ animationDelay: `${index * 70}ms` }} className="er-rise flex gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
              <status.Icon className={cn("mt-0.5 h-5 w-5 flex-none", status.className)} aria-hidden="true" />
              <span className="min-w-0 text-sm">
                <span className="font-medium text-foreground">{check.name}</span>
                <span className="sr-only">: {status.label}.</span>
                <span className="mt-0.5 block leading-relaxed text-slate-400">{check.detail}</span>
              </span>
            </li>
          );
        })}
      </ul>

      {total > 0 && (
        <section aria-labelledby="pc-findings-title" className="mt-7">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h3 id="pc-findings-title" className="text-lg font-semibold">What to look at</h3>
            <p role="status" className="text-sm text-slate-400">{done.length} of {total} done</p>
          </div>
          <div aria-hidden="true" className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-teal-300 transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${(done.length / total) * 100}%` }} />
          </div>
          <ol className="mt-4 space-y-3">
            {result.findings.map((finding, index) => {
              const key = keyOf(finding, index);
              const ticked = done.includes(key);
              return (
                <li key={key} className={cn("rounded-2xl border bg-surface transition-colors", ticked ? "border-teal-300/40" : "border-white/10")}>
                  <details open={index === 0} className="group">
                    <summary className="flex cursor-pointer list-none items-start gap-3 px-4 py-4 sm:px-5 [&::-webkit-details-marker]:hidden">
                      <span className="min-w-0 flex-1">
                        <SeverityChip severity={finding.severity} />
                        <span className={cn("mt-2 block font-medium leading-snug", ticked && "text-slate-400")}>{finding.title}{finding.count > 1 ? ` (${finding.count} times)` : ""}</span>
                      </span>
                      <ChevronDown className="mt-1 h-5 w-5 flex-none text-slate-400 transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
                    </summary>
                    <div className="space-y-3 border-t border-white/10 px-4 py-4 text-sm leading-relaxed text-slate-300 sm:px-5">
                      {finding.note && <p className="rounded-lg border border-sky-400/25 bg-sky-400/[0.07] px-3 py-2 text-sky-100">{finding.note}</p>}
                      <p><strong className="font-semibold text-foreground">What it means.</strong> {finding.why}</p>
                      <p><strong className="font-semibold text-foreground">What to do.</strong> {finding.fix}</p>
                      <dl className="space-y-1.5 rounded-lg bg-surface-2 p-3 text-xs">
                        {finding.evidence.map((item) => (
                          <div key={item.label} className="sm:flex sm:gap-3">
                            <dt className="text-slate-400 sm:w-20 sm:flex-none">{item.label}</dt>
                            <dd className="min-w-0 break-all font-mono text-slate-200">{item.value}</dd>
                          </div>
                        ))}
                      </dl>
                      <p className="text-xs text-slate-400">For your IT person: rule {finding.id}, MITRE ATT&amp;CK {finding.mitre}</p>
                    </div>
                  </details>
                  <label className="flex min-h-11 cursor-pointer items-center gap-3 border-t border-white/10 px-4 py-2.5 text-sm text-slate-300 hover:text-accent sm:px-5">
                    <input
                      type="checkbox"
                      className="h-4 w-4 flex-none accent-teal-300"
                      checked={ticked}
                      onChange={() => setDone((all) => (ticked ? all.filter((item) => item !== key) : [...all, key]))}
                    />
                    {ticked ? "Done" : "I've fixed this, or I know what it is"}
                  </label>
                </li>
              );
            })}
          </ol>
          {done.length === total && !sample && (
            <p className="er-rise mt-4 rounded-xl border border-teal-300/35 bg-teal-300/[0.08] px-4 py-3 text-sm text-teal-50">
              That&apos;s all of them. Check again to make sure the fixes worked.
            </p>
          )}
        </section>
      )}

      {result.notes.length > 0 && (
        <details className="mt-4 rounded-2xl border border-white/10 bg-white/[0.02] px-4 py-3.5 text-sm text-slate-300 sm:px-5">
          <summary className="cursor-pointer font-medium text-slate-200">Normal things we also saw ({result.notes.length})</summary>
          {result.notes.map((note) => <p key={note.id} className="mt-3 leading-relaxed"><strong className="font-semibold text-foreground">{note.title}.</strong> {note.why} {note.fix}</p>)}
        </details>
      )}

      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" onClick={onAgain} className="er-button er-button-main">
          {sample ? null : <RotateCcw className="h-4 w-4" aria-hidden="true" />}{sample ? "Check my own PC" : "Check again"}
        </button>
        {!sample && (
          <>
            <CopyButton value={summary(result)} className="er-button">Copy for someone who helps me</CopyButton>
            <button type="button" onClick={onAgain} className="er-button"><Trash2 className="h-4 w-4" aria-hidden="true" />Clear result</button>
          </>
        )}
      </div>
      {!sample && <p className="mt-3 text-sm leading-relaxed text-slate-400">This result is only in this tab. Close the tab and it&apos;s gone. The copied text leaves out commands, because those can contain passwords.</p>}
    </div>
  );
}
