"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ArrowRight, BookmarkPlus, Check, CheckCircle2, ChevronDown, Copy, Globe, Loader2, Mail, Network, RotateCcw, ShieldCheck } from "lucide-react";
import { SeverityPill } from "@/components/mypentest/severity";
import { SecurityBadgeEmbed } from "@/components/security-check/growth-widgets";
import { cleanTarget, newAssessmentUrl, routes } from "@/lib/mypentest";
import { trackEvent } from "@/lib/analytics";
import { SAVE_SITE_KEY, mySitesUrl } from "@/lib/my-sites/types";
import { cn } from "@/lib/utils";
import type { Category, Grade, SecurityCheckReport } from "@/lib/domain-intel/report";
import type { ToolSample } from "@/lib/security-check-pages";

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

function CopySnippetButton({ text, label = "Copy fix" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={onCopy}
      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-foreground transition-colors hover:border-accent/50 hover:text-accent"
      aria-label={copied ? "Copied snippet to clipboard" : `${label} to clipboard`}
    >
      {copied ? <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
      {copied ? "Copied" : label}
    </button>
  );
}

export function InstantSecurityCheck({
  focus,
  sample,
  className,
  autoRunFromQuery = true,
  heading = "Enter your website",
}: {
  /** Which group of results to open first on a tool page. */
  focus?: Category;
  /** Sanitized RFC 2606 example output shown before a user submits a domain. */
  sample?: ToolSample;
  className?: string;
  autoRunFromQuery?: boolean;
  heading?: string;
}) {
  const [ready, setReady] = useState(false);
  const running = useRef<AbortController | null>(null);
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
    running.current?.abort();
    const controller = new AbortController();
    running.current = controller;
    const timeout = window.setTimeout(() => controller.abort(), 45000);
    setError("");
    setReport(null);
    setLoading(true);
    setStep(0);
    trackEvent("security_check_submit", { focus: focus ?? "all" });
    try {
      const response = await fetch(`/api/security-check?domain=${encodeURIComponent(host)}`, { cache: "no-store", signal: controller.signal });
      const body = await response.json().catch(() => ({}));
      if (running.current !== controller) return;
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
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "auto", block: "start" }));
    } catch {
      if (running.current !== controller) return;
      setError(controller.signal.aborted ? "This check timed out. Please retry or check another domain." : "We couldn’t finish the check. Check your connection and try again.");
      trackEvent("security_check_error", { status: 0 });
    } finally {
      window.clearTimeout(timeout);
      if (running.current === controller) {
        running.current = null;
        setLoading(false);
      }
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
    setReady(true);
    if (!autoRunFromQuery) return;
    const domain = new URLSearchParams(window.location.search).get("domain");
    if (domain) {
      setValue(domain);
      void run(domain);
    }
    // Only on first load: later edits to the box are the visitor's.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => {
    running.current?.abort();
    running.current = null;
  }, []);

  const shown = report ? report.findings.filter((f) => filter === "all" || f.category === filter) : [];
  const shownPasses = report ? report.passes.filter((p) => filter === "all" || p.category === filter) : [];

  return (
    <div className={cn("check-workspace w-full", className)}>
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
        <div className="scan-box glass flex items-center gap-1.5 rounded-full p-1.5 pl-5 transition-shadow focus-within:border-accent/40 focus-within:shadow-[0_0_0_4px_rgb(59_130_246/0.12)] max-sm:flex-col max-sm:items-stretch max-sm:rounded-3xl max-sm:p-2">
          <Globe className="h-[18px] w-[18px] flex-none text-muted-2 max-sm:hidden" aria-hidden="true" />
          <input
            id={`${errorId}-input`}
            ref={inputRef}
            disabled={!ready || loading}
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
            disabled={!ready || loading}
            className="inline-flex h-11 flex-none items-center justify-center gap-2 rounded-full bg-primary px-6 text-[15px] font-medium text-white transition-colors hover:bg-accent disabled:cursor-wait disabled:opacity-80"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
            {loading ? "Checking…" : "Check my site free"}
            {!loading ? <ArrowRight className="h-4 w-4" aria-hidden="true" /> : null}
          </button>
        </div>
        <p id={errorId} role="alert" className="mt-2.5 empty:hidden pl-1 text-[13.5px] text-critical">
          {error}
        </p>
        <p className="mt-3 pl-1 text-[13px] text-muted-2">
          No sign-up needed. We check public DNS, email settings, certificates and headers.
        </p>
      </form>

      {loading ? (
        <div className="check-progress">
          <div role="status"><Loader2 className="animate-spin" size={21} /> Checking {value}</div>
          <p>Included in this check</p>
          <strong key={step}>{STEPS[step]}</strong>
          <button type="button" onClick={() => {
            running.current?.abort();
            running.current = null;
            setLoading(false);
            requestAnimationFrame(() => inputRef.current?.focus());
          }}>Cancel check</button>
        </div>
      ) : null}

      {report ? (
        <div ref={resultRef} className="report-surface mt-8 scroll-mt-24 rounded-3xl border border-white/[0.08] bg-surface p-5 sm:p-7" aria-live="polite">
          <div className="flex flex-wrap items-center gap-5">
            <div
              className={cn("report-grade", GRADE_STYLE[report.grade])}
              role="img"
              aria-label={`Grade ${report.grade}, score ${report.score} out of 100`}
            >
              <svg viewBox="0 0 100 100" aria-hidden>
                <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" opacity=".13" strokeWidth="6" />
                <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" pathLength="100" strokeDasharray="100" strokeDashoffset={100 - report.score} />
              </svg>
              <span className="text-4xl font-semibold leading-none">{report.grade}</span>
              <span className="mt-1 font-mono text-[11px]">{report.score}/100</span>
            </div>
            <div className="min-w-[11rem] flex-1">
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

          <SaveReportCta domain={report.domain} />
          <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter results">
            {(["all", "website", "email", "dns"] as Filter[]).map((key) => {
              const count = key === "all" ? report.findings.length : report.findings.filter((f) => f.category === key).length;
              const Icon = key === "all" ? ShieldCheck : CATEGORY[key].icon;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={filter === key}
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
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <p className="min-w-0 flex-1">
                          <span className="font-medium text-foreground">How to fix: </span>
                          {finding.remediation}
                        </p>
                        <CopySnippetButton text={finding.remediation} label="Copy fix" />
                      </div>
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

          {/* Next steps placed right after the findings & copy-paste fixes, when trust and intent peak */}
          <div className="mt-7 space-y-3 border-t border-white/[0.08] pt-6">
            <FullScanCta domain={report.domain} />
            <SecurityBadgeEmbed domain={report.domain} grade={report.grade} score={report.score} />
          </div>
        </div>
      ) : null}

      {!report && !loading && sample ? (
        <div className="check-example mt-8 rounded-3xl border border-white/[0.08] bg-surface/85 p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div
                className={cn("flex h-16 w-16 flex-none flex-col items-center justify-center rounded-2xl border", GRADE_STYLE[sample.grade])}
                role="img"
                aria-label={`Sample grade ${sample.grade}, score ${sample.score} out of 100`}
              >
                <span className="text-3xl font-semibold leading-none">{sample.grade}</span>
                <span className="mt-1 font-mono text-[11px]">{sample.score}/100</span>
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
                  Example only · no scan performed
                </p>
                <h2 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
                  {sample.domain}
                </h2>
                <p className="mt-1 text-xs text-muted sm:text-sm">{sample.summary}</p>
              </div>
            </div>
            <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[11px] text-muted-2">
              Enter your domain above to see your results
            </span>
          </div>

          <ul className="mt-5 space-y-2.5">
            {sample.findings.map((finding) => (
              <li key={finding.title} className="rounded-2xl border border-white/[0.07] bg-background/40 p-4">
                <div className="flex flex-wrap items-start gap-2.5">
                  <SeverityPill severity={finding.severity} className="mt-0.5" />
                  <p className="min-w-0 flex-1 text-sm font-medium text-foreground">{finding.title}</p>
                </div>
                <p className="mt-2.5 break-words rounded-lg bg-black/30 px-3 py-1.5 font-mono text-[12px] text-muted-2">
                  {finding.evidence}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-muted sm:text-[13px]">
                  <span className="font-medium text-foreground">Fix: </span>
                  {finding.remediation}
                </p>
              </li>
            ))}
          </ul>

          <div className="mt-4 rounded-2xl border border-white/[0.06] bg-background/25 p-4">
            <p className="text-xs font-medium text-success">
              <CheckCircle2 className="mr-1.5 inline h-3.5 w-3.5" aria-hidden="true" />
              Example passing checks
            </p>
            <ul className="mt-2 space-y-1 text-xs text-muted sm:text-[13px]">
              {sample.passes.map((pass) => (
                <li key={pass}>• {pass}</li>
              ))}
            </ul>
          </div>

          <div className="mt-5 rounded-2xl border border-accent/20 bg-background/50 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-2">
                  {sample.remediationSnippet.language}
                </p>
                <h3 className="mt-0.5 text-sm font-semibold text-foreground">
                  {sample.remediationSnippet.label}
                </h3>
              </div>
              <CopySnippetButton text={sample.remediationSnippet.code} label="Copy snippet" />
            </div>
            <pre className="mt-3 overflow-x-auto rounded-xl border border-white/[0.06] bg-black/40 p-3.5 font-mono text-[12px] leading-relaxed text-zinc-200">
              <code>{sample.remediationSnippet.code}</code>
            </pre>
            <p className="mt-2.5 text-xs leading-relaxed text-muted-2">{sample.remediationSnippet.note}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** The small first step: keep this result. It needs an account, but no proof that the site is yours. */
function SaveReportCta({ domain, className }: { domain: string; className?: string }) {
  return (
    <div className={cn("save-result", className)}>
      <div className="min-w-0 flex-1 basis-64">
        <p className="text-[15px] font-semibold text-foreground">Keep a baseline for {domain}</p>
        <p className="mt-1 text-sm leading-relaxed text-muted">
          Sign in with Google, GitHub or email. Save up to 5 sites for free, then recheck after a fix to see what changed.
        </p>
      </div>
      <a
        href={mySitesUrl(domain)}
        onClick={() => {
          // The page that opens saves this domain once the visitor is signed in. A link alone can't.
          try { sessionStorage.setItem(SAVE_SITE_KEY, domain); } catch { /* It is filled in there instead. */ }
          trackEvent("security_check_save_click", {});
        }}
        className="site-button site-button-primary min-h-12 px-5 text-sm max-sm:w-full"
      >
        <BookmarkPlus className="h-4 w-4" aria-hidden="true" /> Sign in &amp; save report
      </a>
    </div>
  );
}

/** The step from "what anyone can see" to an authorised test of the app. */
export function FullScanCta({ domain, className }: { domain: string; className?: string }) {
  return (
    <div className={cn("rounded-2xl border border-accent/25 bg-primary/[0.14] p-5", className)}>
      <p className="text-[15px] font-semibold text-foreground">This only checked the outside of {domain}.</p>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">
        Many breaches start inside the app - broken logins, leaky APIs, exposed <code className="font-mono text-xs">.env</code> secrets, injection, or one customer reading another&apos;s data (BOLA/IDOR). MyPentest runs 62 non-destructive checks after you prove the site is yours with one small file or DNS record. Your first scan is free, with no card: medium and low findings are shown in full, critical and high ones are only counted. The 3-day free trial has 2 full scans that show them all.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
        <a
          href={newAssessmentUrl(domain)}
          onClick={() => trackEvent("security_check_full_scan_click", {})}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-white hover:bg-accent"
        >
          Run 1 free pentest (no card) <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
        <a href="/mypentest/app/billing" className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-blue-400/30 bg-[#93c4ff]/10 px-4 text-sm font-medium text-blue-300 hover:bg-[#93c4ff] hover:text-[#0b1020]">
          Start 3-day full trial (2 scans)
        </a>
        <a href={routes.exampleReport} className="text-sm text-accent hover:underline">
          See an example full report
        </a>
      </div>
    </div>
  );
}
