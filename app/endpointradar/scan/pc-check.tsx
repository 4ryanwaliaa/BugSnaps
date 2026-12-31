"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import type { User } from "firebase/auth";
import { Check, ClipboardPaste, Eye, Loader2, Lock, MonitorSmartphone, Share2 } from "lucide-react";
import { BugSnapsSignIn } from "@/components/auth/bugsnaps-sign-in";
import { CopyButton } from "@/components/endpointradar/finding-ui";
import { ToolSubscriptionPanel } from "@/components/pricing/tool-subscription-panel";
import { trackEvent } from "@/lib/analytics";
import { readAllowance, spendCheck } from "@/lib/endpointradar/pc-check-client";
import { FREE_CHECKS_PER_MONTH, type CheckAllowance, type CheckBlock } from "@/lib/endpointradar/pc-check-limits";
import { analyseSnapshot, COLLECTOR_COMMAND, COLLECTOR_PARTS, parseSnapshot, SAMPLE_SNAPSHOT, type PcResult, type PcSnapshot } from "@/lib/endpointradar/pc-snapshot";
import { onUser, signOutUser } from "@/lib/firebase-auth";
import type { Region } from "@/lib/plans";
import { cn } from "@/lib/utils";
import { PcResultView } from "./pc-result";

type View = { name: "steps" } | { name: "gate"; code: CheckBlock; message: string } | { name: "result"; result: PcResult; sample: boolean };

const UNLIMITED: CheckAllowance = { plan: "paid", limit: null, remaining: null };

/** "1 January": when the monthly count starts again. It follows UTC, like the counter. */
function nextMonth(): string {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)).toLocaleDateString(undefined, { day: "numeric", month: "long", timeZone: "UTC" });
}

function allowanceText(allowance: CheckAllowance): string {
  if (allowance.remaining === null) return "Unlimited checks";
  if (allowance.plan === "guest") return allowance.remaining ? "1 free check, no account needed" : "Free check used";
  return `${allowance.remaining} of ${allowance.limit} free checks left this month`;
}

/** Where someone with this allowance starts: at the steps, or at what they need first. */
function opening(allowance: CheckAllowance | null): View {
  if (allowance?.remaining !== 0) return { name: "steps" };
  return { name: "gate", code: allowance.plan === "guest" ? "sign_in" : "upgrade", message: "" };
}

export function PcCheck({ region }: { region: Region }) {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [allowance, setAllowance] = useState<CheckAllowance | null>(null);
  const [view, setView] = useState<View>({ name: "steps" });
  const [copied, setCopied] = useState(false);
  const [returned, setReturned] = useState(false);
  const [pasted, setPasted] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  /** A snapshot that was read but not shown yet, with its number for the counter. Only ever in memory. */
  const waiting = useRef<{ check: string; snapshot: PcSnapshot } | null>(null);
  const working = useRef(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Reached without a full page load, this page has the previous page's
    // security policy, which blocks sign-in and checkout. Load it properly.
    const loaded = performance.getEntriesByType("navigation")[0]?.name ?? window.location.href;
    if (!new URL(loaded, window.location.href).pathname.startsWith("/endpointradar/scan")) {
      window.location.replace(window.location.href);
      return;
    }
    let stop: (() => void) | undefined;
    let gone = false;
    onUser((next) => { if (!gone) setUser(next); })
      .then((off) => { if (gone) off(); else stop = off; })
      .catch(() => { if (!gone) setUser(null); });
    return () => { gone = true; stop?.(); };
  }, []);

  /** Counts the waiting snapshot and shows it, or says what is needed first. */
  const show = useCallback(async () => {
    const next = waiting.current;
    if (!next || working.current) return;
    working.current = true;
    setBusy(true);
    setError("");
    try {
      const answer = await spendCheck(next.check);
      if (answer.kind === "wait") {
        setError(answer.message);
        return;
      }
      setAllowance(answer.allowance);
      if (answer.kind === "blocked") {
        trackEvent("pc_check_limit", { step: answer.code });
        setView({ name: "gate", code: answer.code, message: answer.message });
        return;
      }
      trackEvent("pc_check_result", { plan: answer.allowance?.plan ?? "unknown" });
      waiting.current = null;
      setPasted("");
      setView({ name: "result", result: analyseSnapshot(next.snapshot), sample: false });
    } finally {
      working.current = false;
      setBusy(false);
    }
  }, []);

  // Signing in or out changes the allowance. A result that was waiting for the sign-in opens by itself.
  const uid = user === undefined ? undefined : (user?.uid ?? null);
  useEffect(() => {
    if (uid === undefined) return;
    let gone = false;
    setUnlocked(false);
    if (uid && waiting.current) {
      void show();
      return;
    }
    void readAllowance().then((next) => {
      if (gone) return;
      setAllowance(next);
      setView((now) => (now.name === "result" ? now : opening(next)));
    });
    return () => { gone = true; };
  }, [uid, show]);

  const read = useCallback((text: string) => {
    setError("");
    try {
      waiting.current = { check: crypto.randomUUID(), snapshot: parseSnapshot(text) };
    } catch (err) {
      waiting.current = null;
      setError(err instanceof Error ? err.message : "That couldn't be read. Run the line again.");
      return;
    }
    void show();
  }, [show]);

  // Ctrl+V works anywhere on the page, not only in the box.
  const onSteps = view.name === "steps";
  useEffect(() => {
    if (!onSteps) return;
    const paste = (event: ClipboardEvent) => {
      if ((event.target as HTMLElement | null)?.closest?.("input, textarea")) return;
      const text = event.clipboardData?.getData("text") ?? "";
      if (!text) return;
      event.preventDefault();
      read(text);
    };
    window.addEventListener("paste", paste);
    return () => window.removeEventListener("paste", paste);
  }, [onSteps, read]);

  // Back from PowerShell: point at the last step.
  useEffect(() => {
    if (!copied) return;
    const back = () => setReturned(true);
    window.addEventListener("focus", back);
    return () => window.removeEventListener("focus", back);
  }, [copied]);

  async function pasteFromClipboard() {
    let text: string;
    try {
      text = await navigator.clipboard.readText();
    } catch {
      setError("Your browser didn't share the clipboard. Click the box above and press Ctrl+V.");
      box.current?.querySelector("textarea")?.focus();
      return;
    }
    read(text);
  }

  function startAgain() {
    waiting.current = null;
    setPasted("");
    setError("");
    setCopied(false);
    setReturned(false);
    setView(unlocked ? { name: "steps" } : opening(allowance));
    box.current?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  function example() {
    trackEvent("pc_check_example");
    setError("");
    setView({ name: "result", result: analyseSnapshot(SAMPLE_SNAPSHOT), sample: true });
  }

  /** The plan panel says the paid features are open. */
  const onAccess = useCallback((access: boolean) => {
    if (!access) return;
    setUnlocked(true);
    setAllowance(UNLIMITED);
    // If our copy of the plan lags behind, the counter asks the payment provider again.
    if (waiting.current) void show();
    else setView({ name: "steps" });
  }, [show]);

  const step = returned ? 3 : copied ? 2 : 1;

  return (
    <div ref={box} className="scroll-mt-24">
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm">
        <p role="status" className="inline-flex items-center gap-2 text-slate-300">
          {allowance && (
            <>
              <span aria-hidden="true" className={cn("h-2 w-2 rounded-full", allowance.remaining === 0 ? "bg-amber-300" : "bg-teal-300")} />
              {allowanceText(allowance)}
            </>
          )}
        </p>
        {user && (
          <p className="flex min-w-0 flex-wrap gap-x-4 gap-y-1 text-slate-400">
            <span className="max-w-[14rem] truncate">{user.email ?? "Signed in"}</span>
            <a href="/endpointradar/managed" className="text-teal-200 hover:underline">Plan</a>
            <button type="button" onClick={() => void signOutUser()} className="hover:text-accent">Sign out</button>
          </p>
        )}
      </div>

      {unlocked && view.name !== "gate" && (
        <p role="status" className="er-rise mt-3 rounded-xl border border-teal-300/35 bg-teal-300/[0.08] px-4 py-3 text-sm leading-relaxed text-teal-50">
          Your plan is open, so checks are unlimited. See the charge date or cancel on <a href="/endpointradar/managed" className="font-medium underline underline-offset-2">your plan page</a>.
        </p>
      )}

      <div className="mt-3 rounded-3xl border border-white/10 bg-surface p-4 sm:p-7">
        {view.name === "steps" && (
          <>
            <OnAPhone />
            <ol className="space-y-7">
              <Step number={1} now={step} title="Copy this line">
                <div className="mt-3 rounded-xl border border-white/10 bg-surface-2 p-3">
                  <code className="block max-h-24 overflow-y-auto whitespace-pre-wrap break-all text-xs leading-5 text-teal-50/80" tabIndex={0} aria-label="The line to copy">{COLLECTOR_COMMAND}</code>
                </div>
                <CopyButton
                  value={COLLECTOR_COMMAND}
                  done="Copied. Now open PowerShell"
                  onCopied={() => { setCopied(true); setReturned(false); setError(""); trackEvent("pc_check_copy"); }}
                  onRefused={() => setError("Your browser didn't allow copying. Select the line in step 1 and press Ctrl+C.")}
                  className="er-button er-button-main mt-3"
                >
                  Copy the line
                </CopyButton>
                <details className="mt-3 text-sm text-slate-300">
                  <summary className="cursor-pointer py-1 text-teal-200">What does it do? Is it safe?</summary>
                  <p className="mt-2 leading-relaxed">Good question to ask. Scammers also tell people to paste commands. This one only reads, and changes nothing but your clipboard:</p>
                  <dl className="mt-3 space-y-2">
                    {COLLECTOR_PARTS.map((part) => (
                      <div key={part.code} className="sm:flex sm:gap-4">
                        <dt className="font-mono text-xs leading-6 text-teal-100 sm:w-44 sm:flex-none">{part.code}</dt>
                        <dd className="leading-relaxed text-slate-300">{part.meaning}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-3 leading-relaxed">There is no web address in it, so it can&apos;t send or download anything. You can also put it through our <a href="/suspicious-command-checker" className="text-teal-200 underline underline-offset-2">command checker</a>.</p>
                </details>
              </Step>
              <Step number={2} now={step} title="Run it in PowerShell">
                <p className="mt-1 text-sm leading-relaxed text-slate-300">
                  Open the Start menu, type <strong className="font-semibold text-foreground">PowerShell</strong> and open it. Press <kbd>Ctrl</kbd> <kbd>V</kbd>, then <kbd>Enter</kbd>. After a few seconds it says <strong className="font-semibold text-foreground">Done</strong>.
                </p>
              </Step>
              <Step number={3} now={step} title="Paste the result here">
                <p className="mt-1 text-sm leading-relaxed text-slate-300">
                  {returned ? "Welcome back. If PowerShell said Done, your result is on the clipboard." : "The line puts the result on your clipboard."}
                </p>
                <label className="mt-3 block text-sm text-slate-400">
                  Click the box and press Ctrl+V
                  <textarea
                    value={pasted}
                    onChange={(event) => setPasted(event.target.value)}
                    onPaste={(event) => {
                      const text = event.clipboardData.getData("text");
                      if (!text) return;
                      event.preventDefault();
                      read(text);
                    }}
                    spellCheck={false}
                    autoComplete="off"
                    className="mt-2 block h-16 w-full resize-none rounded-xl border border-white/15 bg-surface-2 p-3 font-mono text-base text-slate-200 outline-none transition-colors focus:border-teal-300/60 sm:text-xs"
                  />
                </label>
                <div className="mt-3 flex flex-wrap gap-3">
                  {pasted.trim() && <button type="button" onClick={() => read(pasted)} disabled={busy} className="er-button er-button-main">Read this result</button>}
                  <button type="button" onClick={() => void pasteFromClipboard()} disabled={busy} className={cn("er-button", step === 3 && !pasted.trim() && "er-button-main")}>
                    {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ClipboardPaste className="h-4 w-4" aria-hidden="true" />}
                    {busy ? "Reading your result…" : "Paste it for me"}
                  </button>
                </div>
              </Step>
            </ol>
            {error && <Problem>{error}</Problem>}
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-4 text-sm">
              <button type="button" onClick={example} className="inline-flex min-h-11 items-center gap-2 font-medium text-teal-200 hover:underline"><Eye className="h-4 w-4" aria-hidden="true" />See an example result first</button>
              <span className="inline-flex items-center gap-2 text-slate-400"><Lock className="h-4 w-4 flex-none" aria-hidden="true" />Read in this tab. Never uploaded.</span>
            </div>
          </>
        )}

        {view.name === "gate" && (
          <Gate code={view.code} message={view.message} held={waiting.current !== null} busy={busy} error={error} region={region} onAccess={onAccess} onExample={example} onRetry={() => void show()} />
        )}

        {view.name === "result" && (
          <>
            <PcResultView key={view.sample ? "example" : "mine"} result={view.result} sample={view.sample} onAgain={startAgain} />
            {!view.sample && allowance && allowance.remaining !== null && <NextCheck allowance={allowance} onNext={startAgain} />}
          </>
        )}
      </div>
    </div>
  );
}

function Problem({ children }: { children: ReactNode }) {
  return <p role="alert" className="er-rise mt-5 rounded-xl border border-amber-300/35 bg-amber-400/[0.08] px-4 py-3 text-sm leading-relaxed text-amber-100">{children}</p>;
}

function Step({ number, now, title, children }: { number: number; now: number; title: string; children: ReactNode }) {
  const done = number < now;
  return (
    <li className="flex gap-3.5 sm:gap-4" aria-current={number === now ? "step" : undefined}>
      <span
        className={cn(
          "flex h-8 w-8 flex-none items-center justify-center rounded-full border text-sm font-semibold transition-colors duration-300",
          done ? "border-teal-300 bg-primary text-white" : number === now ? "border-teal-300/70 bg-teal-300/15 text-teal-100" : "border-white/15 bg-white/[0.03] text-slate-400",
        )}
      >
        {done ? <><Check className="h-4 w-4" aria-hidden="true" /><span className="sr-only">Step {number}, done</span></> : number}
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="pt-0.5 text-lg font-semibold">{title}</h2>
        {children}
      </div>
    </li>
  );
}

/** Phones can't run the line, so help people get this page onto the PC. */
function OnAPhone() {
  const [note, setNote] = useState("");
  async function send() {
    const url = `${window.location.origin}/endpointradar/scan`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Check my PC", url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setNote("Link copied. Paste it in a message to yourself.");
    } catch (err) {
      if ((err as Error).name !== "AbortError") setNote(`Open ${url} on your PC.`);
    }
  }
  return (
    <div className="mb-6 rounded-xl border border-sky-400/25 bg-sky-400/[0.07] px-4 py-3.5 text-sm text-sky-50 lg:hidden">
      <p className="flex gap-2.5 leading-relaxed"><MonitorSmartphone className="mt-0.5 h-4 w-4 flex-none" aria-hidden="true" />This check runs on a Windows PC. On a phone? Send yourself this page and open it there.</p>
      <button type="button" className="er-button mt-3" onClick={() => void send()}><Share2 className="h-4 w-4" aria-hidden="true" />Send to my PC</button>
      <p className="mt-3 leading-relaxed">Were you told to paste a command? <a href="/suspicious-command-checker" className="font-medium underline underline-offset-2">Check it right here on your phone</a>.</p>
      <p role="status" className="mt-2 break-words text-[13px] empty:hidden">{note}</p>
    </div>
  );
}

/** After a result: what is left, and what comes after that. */
function NextCheck({ allowance, onNext }: { allowance: CheckAllowance; onNext: () => void }) {
  const guest = allowance.plan === "guest";
  const left = allowance.remaining ?? 0;
  return (
    <aside className="mt-7 rounded-2xl border border-teal-300/35 bg-teal-300/[0.08] p-5 text-sm leading-relaxed text-slate-200">
      <p className="text-base font-semibold text-foreground">
        {guest ? "Unlock 3 free PC checks every month — 1-click Google sign-in" : left ? `${left} free ${left === 1 ? "check" : "checks"} left this month` : "That was your last free check this month"}
      </p>
      <p className="mt-1.5 text-slate-300">
        {guest
          ? `Fixed something and want to re-verify? A free BugSnaps account gives you ${FREE_CHECKS_PER_MONTH} Windows PC checks a month, plus 1 free MyPentest website scan. No card needed.`
          : left
            ? "Use another check after fixing an issue, or run it on another Windows PC you own."
            : `You get ${FREE_CHECKS_PER_MONTH} more on ${nextMonth()}. Need unlimited checks or a multi-PC workspace now? Try EndpointRadar Managed free for 3 days, or buy a 7-day / 30-day one-time pass with no renewal.`}
      </p>
      <div className="mt-3.5 flex flex-wrap items-center gap-3">
        {(guest || !left) && (
          <button type="button" onClick={onNext} className="er-button er-button-main">
            {guest ? "Continue free with Google or email" : "Start 3-day trial or 7-day pass"}
          </button>
        )}
        <Link href="/compare/windows-edr-posture-tools" className="text-xs font-medium text-teal-200 underline underline-offset-2 hover:text-accent">
          Compare EndpointRadar vs Wazuh, Fibratus &amp; Sysmon →
        </Link>
      </div>
    </aside>
  );
}

function Gate({ code, message, held, busy, error, region, onAccess, onExample, onRetry }: {
  code: CheckBlock;
  message: string;
  /** A pasted result is waiting in this tab. */
  held: boolean;
  busy: boolean;
  error: string;
  region: Region;
  onAccess: (access: boolean) => void;
  onExample: () => void;
  onRetry: () => void;
}) {
  const signIn = code === "sign_in";
  return (
    <section aria-labelledby="pc-gate-title">
      <h2 id="pc-gate-title" className="text-2xl font-semibold tracking-tight">
        {signIn ? `Get ${FREE_CHECKS_PER_MONTH} free checks a month` : `You've used your ${FREE_CHECKS_PER_MONTH} free checks this month`}
      </h2>
      <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-slate-300">
        {signIn
          ? `${message || "You've used the check that works without an account."} A free account gives you ${FREE_CHECKS_PER_MONTH} every month. No card.`
          : `You get ${FREE_CHECKS_PER_MONTH} more on ${nextMonth()}. Need one now? The 3-day free trial or a one-time pass opens unlimited checks straight away.`}
      </p>
      {held && (
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-teal-100">
          {signIn
            ? "The result you pasted is still in this tab. It opens as soon as you sign in."
            : "The result you pasted is still in this tab and opens when your plan starts. If you pay on PayPal's own page, you'd paste it again afterwards."}
        </p>
      )}
      {busy && <p role="status" className="mt-4 flex items-center gap-2 text-sm text-slate-300"><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />Opening your result…</p>}
      {error && <Problem>{error} {held && <button type="button" onClick={onRetry} className="underline underline-offset-2">Try again</button>}</Problem>}
      {signIn
        ? <BugSnapsSignIn place="pc_check" product="the PC check" note="Your PC's result stays in this tab." initialMode="signup" className="mt-6" />
        : <ToolSubscriptionPanel product="endpointradar" region={region} onAccess={onAccess} className="mt-6" />}
      <button type="button" onClick={onExample} className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-teal-200 hover:underline"><Eye className="h-4 w-4" aria-hidden="true" />See an example result</button>
    </section>
  );
}
