"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CheckCircle2, FileText, Fingerprint, Loader2, Lock, LockKeyhole, Mail, RotateCcw, ScanSearch, Sparkles } from "lucide-react";
import type { LookupResult } from "@/lib/email-exposure/types";
import { EMAIL_EXPOSURE_PERIOD_DAYS, EMAIL_EXPOSURE_PRICE_INR, formatPrice } from "@/lib/plans";
import { Attribution, DomainCard } from "./parts";
import { PasswordCheck } from "./password-check";
import { BreachInbox, DataTypeGrid, ExposureDashboard, HashReveal, LeakTimeline } from "./visuals";

const REPORT_PATH = "/email-breach-check/report";
const PRICE = formatPrice(EMAIL_EXPOSURE_PRICE_INR, "INR");
/** The scan animation shows for at least this long; real results are never held back beyond it. */
const MIN_SCAN_MS = 900;

const premium = [
  "Every breach on your email, including sensitive sites hidden from the free check",
  "A step-by-step fix list, ordered by what matters most",
  "What your public Gravatar profile shows to strangers",
  "A printable report you can keep",
];

const SAMPLE_FIXES = [
  { tone: "bg-rose-400", title: "Change the passwords from these breaches" },
  { tone: "bg-rose-400", title: "Turn on two-step verification for your email" },
  { tone: "bg-amber-400", title: "Protect your phone number from SIM swaps" },
  { tone: "bg-zinc-500", title: "Delete accounts you no longer use" },
];

const STEPS = [
  "Turning your email into a SHA-256 hash",
  "Searching LeakCheck’s breach database with the hash",
  "Reading your email domain’s SPF and DMARC records",
];

export function ExposureChecker({ intro, aside }: { intro?: ReactNode; aside?: ReactNode }) {
  const reduce = useReducedMotion();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LookupResult | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (result) resultsRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, [result, reduce]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setResult(null);
    const started = Date.now();
    let next: LookupResult | null = null;
    let failure: string | null = null;
    try {
      const response = await fetch("/email-breach-check/api/lookup", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email }),
        cache: "no-store",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof data.error === "string" ? data.error : "The check couldn’t be completed.");
      next = data as LookupResult;
    } catch (err) {
      failure = err instanceof Error ? err.message : "The check couldn’t be completed.";
    }
    const wait = MIN_SCAN_MS - (Date.now() - started);
    if (wait > 0 && !reduce) await new Promise((r) => setTimeout(r, wait));
    setResult(next);
    setError(failure);
    setBusy(false);
  }

  function reset() {
    setResult(null);
    setError(null);
    setEmail("");
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }

  return (
    <div>
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-center lg:gap-14 xl:grid-cols-[minmax(0,1fr)_420px]">
        <div className="min-w-0">
          {intro}
          <form onSubmit={submit} className="ebc-ring mt-8 rounded-3xl bg-[#0b1318]/95 p-4 shadow-[0_20px_80px_-20px_rgb(34_211_238/.25)] sm:p-5">
            <label htmlFor="exposure-email" className="flex items-center justify-between gap-2 px-1 text-sm font-medium text-zinc-200">
              <span className="flex items-center gap-2"><Mail className="h-4 w-4 text-cyan-300" aria-hidden="true" /> Your email address</span>
              <span className="font-mono text-[10px] uppercase tracking-[.16em] text-emerald-300/80">Free · no sign-up</span>
            </label>
            <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
              <div className="relative min-w-0 flex-1">
                <input id="exposure-email" type="email" inputMode="email" autoComplete="email" required maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@gmail.com" className="h-14 w-full rounded-2xl border border-white/10 bg-black/40 px-4 font-mono text-base text-zinc-100 placeholder:font-sans placeholder:text-zinc-600 focus:border-cyan-300/60 focus:outline-none focus:ring-4 focus:ring-cyan-300/10" />
                {busy && <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"><span className="ebc-beam absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-cyan-300/25 to-transparent" /></span>}
              </div>
              <button disabled={busy} className="group relative inline-flex h-14 items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-cyan-300 via-sky-300 to-violet-300 px-6 text-sm font-bold text-[#061015] shadow-[0_0_30px_rgb(34_211_238/.35)] transition-transform hover:scale-[1.02] active:scale-[.98] disabled:opacity-70 disabled:hover:scale-100">
                {busy ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Scanning…</> : <>Scan my email <ScanSearch className="h-4 w-4 transition-transform group-hover:rotate-12" aria-hidden="true" /></>}
              </button>
            </div>
            <p className="mt-3 flex gap-2 px-1 text-xs leading-relaxed text-zinc-500"><LockKeyhole className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" /> We never store your address. Only a scrambled hash of it goes to LeakCheck for the search, and its domain to Cloudflare DNS.</p>

            <AnimatePresence initial={false}>
              {busy && (
                <motion.div key="steps" initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden" aria-live="polite">
                  <ol className="mt-4 space-y-2 rounded-2xl border border-white/[.07] bg-black/30 p-4">
                    {STEPS.map((step, i) => (
                      <motion.li key={step} initial={reduce ? false : { opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.22 }} className="flex items-center gap-2.5 text-xs text-zinc-300">
                        <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-cyan-300" aria-hidden="true" /> {step}
                      </motion.li>
                    ))}
                  </ol>
                </motion.div>
              )}
            </AnimatePresence>
            {result && !busy && (
              <div className="mt-4 flex flex-col gap-1 rounded-2xl border border-emerald-400/20 bg-emerald-400/[.05] p-3.5 text-xs leading-relaxed text-zinc-400 sm:flex-row sm:items-center sm:gap-2">
                <span className="flex shrink-0 items-center gap-1.5 text-emerald-300"><Fingerprint className="h-3.5 w-3.5" aria-hidden="true" /> All LeakCheck saw:</span>
                <HashReveal value={result.queriedHash} />
                <span className="text-zinc-500">· not your email</span>
              </div>
            )}
            {error && <p role="alert" className="mt-4 rounded-2xl border border-amber-400/25 bg-amber-400/[.06] p-3.5 text-sm text-amber-100">{error}</p>}
          </form>
        </div>
        {aside}
      </div>

      {result && (
        <div ref={resultsRef} className="scroll-mt-24 space-y-5 pt-12 sm:pt-16">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[.2em] text-cyan-300">Scan complete</p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">What we found</h2>
            </div>
            <button type="button" onClick={reset} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-white/10 px-3 text-sm text-zinc-300 hover:bg-white/5"><RotateCcw className="h-4 w-4" aria-hidden="true" /> Check another email</button>
          </div>

          <ExposureDashboard email={result.email} summary={result.summary} breaches={result.breaches} />
          <LeakTimeline breaches={result.breaches} />
          <DataTypeGrid dataTypes={result.summary.dataTypes} />
          <BreachInbox breaches={result.breaches} />
          {result.hiddenSensitive > 0 && <p className="flex gap-2 rounded-2xl border border-white/[.07] bg-white/[.02] p-4 text-sm leading-relaxed text-zinc-400"><Lock className="mt-0.5 h-4 w-4 shrink-0 text-violet-300" aria-hidden="true" /><span><strong className="text-zinc-200">{result.hiddenSensitive} more {result.hiddenSensitive === 1 ? "breach is" : "breaches are"} hidden.</strong> They’re on sensitive sites, such as dating or adult sites. To protect people, they only appear in the owner’s own full report.</span></p>}

          <Upsell />

          {result.domain && <DomainCard facts={result.domain} />}
          <Attribution source={result.source} />
        </div>
      )}

      <div className="pt-12 sm:pt-16"><PasswordCheck /></div>
    </div>
  );
}

function Upsell() {
  return (
    <section aria-labelledby="upsell-title" className="ebc-ring relative overflow-hidden rounded-3xl bg-[#0a1015]">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-violet-500/20 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-cyan-400/15 blur-3xl" />
      <div className="relative grid gap-8 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-center lg:gap-12">
        <div>
          <p className="inline-flex items-center gap-1.5 rounded-full border border-violet-300/25 bg-violet-300/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[.16em] text-violet-200"><Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Full report</p>
          <h3 id="upsell-title" className="mt-4 text-2xl font-semibold tracking-tight text-white sm:text-3xl">Is this your email? <span className="ebc-shimmer-text">Get the whole picture.</span></h3>
          <p className="mt-4 flex items-baseline gap-2"><span className="text-5xl font-semibold tracking-tight text-white">{PRICE}</span><span className="text-sm text-zinc-400">for {EMAIL_EXPOSURE_PERIOD_DAYS} days · one-time, doesn’t renew</span></p>
          <ul className="mt-5 space-y-2.5">{premium.map((item) => <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-zinc-300"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />{item}</li>)}</ul>
          {/* A full page load: the report page needs its own security policy for sign-in. */}
          <a href={REPORT_PATH} className="group mt-6 inline-flex h-12 items-center gap-2 rounded-2xl bg-white px-6 text-sm font-bold text-[#061015] shadow-[0_0_40px_rgb(255_255_255/.15)] transition-transform hover:scale-[1.02]"><FileText className="h-4 w-4" aria-hidden="true" /> Open my full report <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" /></a>
          <p className="mt-4 max-w-xl text-xs leading-relaxed text-zinc-500">The full report only opens for the email you sign in with, so nobody can pull one on someone else. Sign in with Google or verify your email to prove it’s yours.</p>
        </div>
        <div aria-hidden="true" className="relative rounded-2xl border border-white/10 bg-black/40 p-4">
          <div className="flex items-center justify-between"><p className="text-sm font-semibold text-zinc-200">Your fix list</p><span className="rounded-md border border-amber-300/40 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest text-amber-200">Sample</span></div>
          <ul className="mt-3 space-y-2">
            {SAMPLE_FIXES.map((fix, i) => (
              <li key={fix.title} className={`flex items-center gap-2.5 rounded-xl border border-white/[.07] bg-white/[.03] p-3 ${i > 1 ? "blur-[3px]" : ""}`}>
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-white/20" />
                <span className={`h-2 w-2 shrink-0 rounded-full ${fix.tone}`} />
                <span className="text-xs text-zinc-300">{fix.title}</span>
              </li>
            ))}
          </ul>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex h-28 items-end justify-center rounded-b-2xl bg-gradient-to-t from-[#0a1015] via-[#0a1015]/80 to-transparent pb-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-3 py-1.5 text-xs text-zinc-200"><Lock className="h-3.5 w-3.5" aria-hidden="true" /> Unlocks with the full report</span>
          </div>
        </div>
      </div>
    </section>
  );
}
