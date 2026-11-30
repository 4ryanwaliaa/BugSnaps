"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ArrowRight, CheckCircle2, ChevronDown, Globe, Loader2, Mail, Network, RotateCcw, ShieldCheck } from "lucide-react";
import { SeverityPill } from "@/components/mypentest/severity";
import { cleanTarget, newAssessmentUrl, routes } from "@/lib/mypentest";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import type { Category, Grade, SecurityCheckReport } from "@/lib/domain-intel/report";

/**
 * The instant, no-sign-up security check. Type a domain, get a graded report
 * of what anyone can see from outside in a few seconds, then one click into
 * the free MyPentest scan for the parts only an authorised test can reach.
 */

const STEPS = ["Reading public DNS", "Checking email spoofing protection", "Inspecting the TLS certificate", "Reading security headers", "Searching certificate logs"];

const CATEGORY: Record<Category, { label: string; icon: typeof Globe }> = {
  website: { label: "Website", icon: Globe },
  email: { label: "Email", icon: Mail },
  dns: { label: "DNS", icon: Network },
};

const GRADE_STYLE: Record<Grade, string> = {
  A: "border-success/40 bg-success/10 text-success",
  B: "border-low/40 bg-low/10 text-low",
  C: "border-medium/40 bg-medium/10 text-medium",
  D: "border-high/40 bg-high/10 text-high",
  F: "border-critical/40 bg-critical/10 text-critical",
};

type Filter = "all" | Category;

export function InstantSecurityCheck({
  focus,
  className,
  autoRunFromQuery = true,
  heading = "Enter your website",
}: {
  /** Which group of results to open first on a tool page. */
  focus?: Category;
  className?: string;
  autoRunFromQuery?: boolean;
  heading?: string;
}) {
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [report, setReport] = useState<SecurityCheckReport | null>(null);
  const [filter, setFilter] = useState<Filter>(focus ?? "all");
  const inputRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const errorId = useId();

  const run = useCallback(async (raw: string) => {
    const host = cleanTarget(raw);
    if (!host) {
      setError("Enter a domain like yourcompany.com (no IP addresses or localhost).");
      inputRef.current?.focus();
      return;
    }
    setError("");
    setReport(null);
    setLoading(true);
    setStep(0);
    trackEvent("security_check_submit", { focus: focus ?? "all" });
    try {
      const response = await fetch(`/api/security-check?domain=${encodeURIComponent(host)}`, { cache: "no-store" });
      const body = await response.json().catch(() => ({}));
      if (!response.ok || !body.report) {
        setError(body.error || "The check could not be completed. Please try again.");
        trackEvent("security_check_error", { status: response.status });
        return;
      }
      const next = body.report as SecurityCheckReport;
      setReport(next);
      setFilter(focus ?? "all");
      trackEvent("security_check_result", { grade: next.grade, findings: next.findings.length });
      const url = new URL(window.location.href);
      url.searchParams.set("domain", next.domain);
      window.history.replaceState(null, "", url.toString());
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch {
      setError("The check could not be completed. Check your connection and try again.");
      trackEvent("security_check_error", { status: 0 });
    } finally {
      setLoading(false);
    }
  }, [focus]);

  // Progress copy while the server works; it reflects what the check does,
  // not a measured stage.
  useEffect(() => {
    if (!loading) return;
    const timer = window.setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 1400);
    return () => window.clearInterval(timer);
  }, [loading]);

  useEffect(() => {
    if (!autoRunFromQuery) return;
    const domain = new URLSearchParams(window.location.search).get("domain");
    if (domain) {
      setValue(domain);
      void run(domain);
    }
    // Only on first load: later edits to the box are the visitor's.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shown = report ? report.findings.filter((f) => filter === "all" || f.category === filter) : [];
  const shownPasses = report ? report.passes.filter((p) => filter === "all" || p.category === filter) : [];

  return (
    <div className={cn("w-full", className)}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void run(value);
        }}
        noValidate
        className="w-full"
      >
        <label htmlFor={`${errorId}-input`} className="mb-3 block pl-1 text-sm font-medium text-foreground">
          {heading}
        </label>
        <div className="glass flex items-center gap-1.5 rounded-full p-1.5 pl-5 transition-shadow focus-within:border-accent/40 focus-within:shadow-[0_0_0_4px_rgb(59_130_246/0.12)] max-sm:flex-col max-sm:items-stretch max-sm:rounded-3xl max-sm:p-2">
          <Globe className="h-[18px] w-[18px] flex-none text-muted-2 max-sm:hidden" aria-hidden="true" />
          <input
            id={`${errorId}-input`}
            ref={inputRef}
            type="text"
            inputMode="url"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              if (error) setError("");
            }}
            placeholder="yourcompany.com"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className="h-11 min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-2 max-sm:px-3"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-11 flex-none items-center justify-center gap-2 rounded-full bg-primary px-6 text-[15px] font-medium text-white shadow-[0_0_0_1px_rgb(255_255_255/0.08)_inset,0_8px_24px_-8px_rgb(37_99_235/0.5)] transition-colors hover:bg-accent disabled:cursor-wait disabled:opacity-80"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
            {loading ? "Checking…" : "Check my site free"}
            {!loading ? <ArrowRight className="h-4 w-4" aria-hidden="true" /> : null}
          </button>
        </div>
        <p id={errorId} role="alert" className="mt-2.5 min-h-5 pl-5 text-[13.5px] text-critical">
          {error}
        </p>
        <p className="pl-5 text-[13px] text-muted-2">
          Instant · no sign-up · passive checks only (DNS, email, TLS, headers)
        </p>
      </form>

      {loading ? (
        <div role="status" aria-live="polite" className="mt-6 rounded-2xl border border-white/[0.08] bg-surface p-5 text-sm text-muted">
          <Loader2 className="mr-2 inline h-4 w-4 animate-spin text-accent" aria-hidden="true" />
          {STEPS[step]}… usually under 10 seconds.
        </div>
      ) : null}

      {report ? (
        <div ref={resultRef} className="mt-8 scroll-mt-24 rounded-3xl border border-white/[0.08] bg-surface p-5 sm:p-7" aria-live="polite">
          <div className="flex flex-wrap items-center gap-5">
            <div
              className={cn("flex h-20 w-20 flex-none flex-col items-center justify-center rounded-2xl border", GRADE_STYLE[report.grade])}
              aria-label={`Grade ${report.grade}, score ${report.score} out of 100`}
            >
              <span className="text-4xl font-semibold leading-none">{report.grade}</span>
              <span className="mt-1 font-mono text-[11px]">{report.score}/100</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-2">Passive check result</p>
              <h2 className="mt-1 break-words text-2xl font-semibold tracking-tight">{report.domain}</h2>
              <p className="mt-1 text-sm text-muted">
                {report.findings.filter((f) => f.severity !== "info").length} issue{report.findings.filter((f) => f.severity !== "info").length === 1 ? "" : "s"} to fix ·{" "}
                {report.counts.info} note{report.counts.info === 1 ? "" : "s"} · {report.passes.length} passed
              </p>
            </div>
            <button
              type="button"
              onClick={() => void run(report.domain)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-xs text-muted hover:border-white/20 hover:text-foreground"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Re-check
            </button>
          </div>

          <FullScanCta domain={report.domain} className="mt-6" />

          <div className="mt-7 flex flex-wrap gap-2" role="tablist" aria-label="Filter results">
            {(["all", "website", "email", "dns"] as Filter[]).map((key) => {
              const count = key === "all" ? report.findings.length : report.findings.filter((f) => f.category === key).length;
              const Icon = key === "all" ? ShieldCheck : CATEGORY[key].icon;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={filter === key}
                  onClick={() => setFilter(key)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm transition-colors",
                    filter === key ? "border-accent/50 bg-accent/10 text-foreground" : "border-white/10 text-muted hover:text-foreground",
                  )}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {key === "all" ? "All" : CATEGORY[key].label}
                  <span className="font-mono text-xs text-muted-2">{count}</span>
                </button>
              );
            })}
          </div>

          <ul className="mt-5 space-y-3">
            {shown.length === 0 ? (
              <li className="rounded-2xl border border-success/20 bg-success/[0.05] p-4 text-sm text-muted">
                Nothing to report in this group.
              </li>
            ) : null}
            {shown.map((finding) => (
              <li key={finding.id}>
                <details className="group rounded-2xl border border-white/[0.07] bg-background/40 p-4 open:border-white/[0.12]">
                  <summary className="flex cursor-pointer list-none items-start gap-3">
                    <SeverityPill severity={finding.severity} className="mt-0.5" />
                    <span className="min-w-0 flex-1 text-[15px] font-medium leading-snug">{finding.title}</span>
                    <ChevronDown className="mt-0.5 h-4 w-4 flex-none text-muted-2 transition-transform group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <div className="mt-3 space-y-3 pl-1 text-sm leading-relaxed text-muted">
                    <p>{finding.detail}</p>
                    {finding.evidence ? (
                      <p className="break-words rounded-lg bg-black/30 px-3 py-2 font-mono text-[12.5px] text-muted-2">{finding.evidence}</p>
                    ) : null}
                    {finding.remediation ? (
                      <p>
                        <span className="font-medium text-foreground">How to fix: </span>
                        {finding.remediation}
                      </p>
                    ) : null}
                  </div>
                </details>
              </li>
            ))}
          </ul>

          {shownPasses.length ? (
            <details className="mt-5 rounded-2xl border border-white/[0.06] p-4">
              <summary className="cursor-pointer text-sm font-medium text-success">
                <CheckCircle2 className="mr-1.5 inline h-4 w-4" aria-hidden="true" />
                {shownPasses.length} check{shownPasses.length === 1 ? "" : "s"} passed
              </summary>
              <ul className="mt-3 space-y-2 text-sm text-muted">
                {shownPasses.map((pass) => (
                  <li key={pass.id}>
                    <span className="text-foreground">{pass.title}</span> - {pass.detail}
                  </li>
                ))}
              </ul>
            </details>
          ) : null}

          {report.unchecked.length ? (
            <p className="mt-4 text-xs leading-relaxed text-muted-2">
              Not checked this time: {report.unchecked.join("; ")}. A check that could not run is never counted as a pass or a finding.
            </p>
          ) : null}

          <p className="mt-5 text-xs leading-relaxed text-muted-2">
            How the grade works: start at 100, subtract 40 per critical, 20 per high, 8 per medium and 3 per low issue; notes cost nothing.
            It grades only what is visible from outside - not your application&apos;s code, logins or APIs.
          </p>
        </div>
      ) : null}
    </div>
  );
}

/** The step from "what anyone can see" to an authorised test of the app. */
export function FullScanCta({ domain, className }: { domain: string; className?: string }) {
  return (
    <div className={cn("rounded-2xl border border-accent/25 bg-gradient-to-br from-primary/[0.14] to-transparent p-5", className)}>
      <p className="text-[15px] font-semibold text-foreground">This only checked the outside of {domain}.</p>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">
        Most real breaches come from inside the app - broken logins, leaky APIs, injection, other users&apos; data. A MyPentest scan tests those
        safely after you prove you own the domain. Your first scan is free with no card: medium and low findings are shown in full, and critical
        and high ones are counted so you know whether to dig deeper.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
        <a
          href={newAssessmentUrl(domain)}
          onClick={() => trackEvent("security_check_full_scan_click", {})}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-white hover:bg-accent"
        >
          Run a free pentest scan <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
        <a href={routes.exampleReport} className="text-sm text-accent hover:underline">
          See what a full report looks like
        </a>
      </div>
    </div>
  );
}
