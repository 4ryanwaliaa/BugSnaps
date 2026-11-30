"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2, FileText, Lock, LockKeyhole, Mail, RotateCcw, ScanSearch } from "lucide-react";
import type { LookupResult } from "@/lib/email-exposure/types";
import { EMAIL_EXPOSURE_PRICE_INR, formatPrice } from "@/lib/plans";
import { Attribution, BreachHeader, DataChip, DomainCard, SummaryCard, panel } from "./parts";
import { PasswordCheck } from "./password-check";

const REPORT_PATH = "/email-breach-check/report";
const PRICE = formatPrice(EMAIL_EXPOSURE_PRICE_INR, "INR");

const premium = [
  "Every breach explained in plain words, with what to do for each",
  "A step-by-step fix list, ordered by what matters most",
  "What your public Gravatar profile reveals to strangers",
  "A printable report you can keep or share",
];

export function ExposureChecker() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LookupResult | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/email-breach-check/api/lookup", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email }),
        cache: "no-store",
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof data.error === "string" ? data.error : "The check couldn’t be completed.");
      setResult(data as LookupResult);
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : "The check couldn’t be completed.");
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setResult(null);
    setError(null);
    setEmail("");
  }

  return (
    <div className="space-y-5">
      <form onSubmit={submit} className="rounded-3xl border border-white/10 bg-[#0d1419]/80 p-4 sm:p-6">
        <label htmlFor="exposure-email" className="flex items-center gap-2 text-sm font-medium text-zinc-200"><Mail className="h-4 w-4 text-cyan-300" aria-hidden="true" /> Email address</label>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input id="exposure-email" type="email" inputMode="email" autoComplete="email" required maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="min-h-12 min-w-0 flex-1 rounded-xl border border-white/10 bg-black/30 px-4 text-base text-zinc-100 placeholder:text-zinc-600 focus:border-cyan-300/50 focus:outline-none sm:text-sm" />
          <button disabled={busy} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-cyan-300 px-5 text-sm font-semibold text-[#061015] hover:bg-cyan-200 disabled:opacity-60">{busy ? "Checking…" : <>Check for breaches <ScanSearch className="h-4 w-4" aria-hidden="true" /></>}</button>
        </div>
        <p className="mt-3 flex gap-2 text-xs leading-relaxed text-zinc-500"><LockKeyhole className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" /> We don’t store the address. Only a scrambled hash of it is sent to LeakCheck for the search, and its domain to Cloudflare DNS.</p>
        {error && <p role="alert" className="mt-3 rounded-xl border border-amber-400/25 bg-amber-400/[.06] p-3.5 text-sm text-amber-100">{error}</p>}
      </form>

      {result && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <h2 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">What we found</h2>
            <button type="button" onClick={reset} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-sm text-zinc-400 hover:bg-white/5 hover:text-zinc-200"><RotateCcw className="h-4 w-4" aria-hidden="true" /> Check another</button>
          </div>
          <SummaryCard email={result.email} summary={result.summary} />

          {result.summary.dataTypes.length > 0 && (
            <section aria-labelledby="types-title" className={panel}>
              <p className="font-mono text-[10px] uppercase tracking-[.16em] text-zinc-500">What leaked</p>
              <h3 id="types-title" className="mt-2 text-base font-semibold text-white">Kinds of data exposed with this address</h3>
              <div className="mt-4 flex flex-wrap gap-2">{result.summary.dataTypes.map((t) => <DataChip key={t.name} name={t.name} count={t.count} />)}</div>
              <p className="mt-3 text-xs text-zinc-500">Red means act now, amber means be careful. These are the types of data, not the values; nobody can see your actual leaked details here.</p>
            </section>
          )}

          {result.breaches.length > 0 && (
            <section aria-labelledby="breaches-title" className={panel}>
              <p className="font-mono text-[10px] uppercase tracking-[.16em] text-zinc-500">Breaches · newest first</p>
              <h3 id="breaches-title" className="mt-2 text-base font-semibold text-white">{result.breaches.length} {result.breaches.length === 1 ? "breach includes" : "breaches include"} this address</h3>
              <ul className="mt-4 divide-y divide-white/[.06]">
                {result.breaches.map((b) => (
                  <li key={b.name} className="py-4 first:pt-0 last:pb-0">
                    <BreachHeader breach={b} />
                    {b.dataClasses.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5 sm:pl-[3.25rem]">{b.dataClasses.map((d) => <DataChip key={d} name={d} />)}</div>}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="upsell-title" className="overflow-hidden rounded-2xl border border-cyan-300/25 bg-gradient-to-br from-cyan-300/[.08] via-transparent to-violet-400/[.07] p-5 sm:p-7">
            <div className="flex items-start gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-300/25 bg-cyan-300/10 text-cyan-200"><Lock className="h-5 w-5" aria-hidden="true" /></span><div><p className="font-mono text-[10px] uppercase tracking-[.16em] text-cyan-300">Full report · {PRICE} for 30 days</p><h3 id="upsell-title" className="mt-1.5 text-lg font-semibold text-white">Is this your email? Get your full report.</h3></div></div>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">{premium.map((item) => <li key={item} className="flex gap-2 text-sm leading-relaxed text-zinc-300"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />{item}</li>)}</ul>
            <p className="mt-4 text-xs leading-relaxed text-zinc-400">To protect people from being looked up by strangers, the full report only opens for the email you sign in with. You prove it’s yours by signing in with Google or verifying your email.</p>
            {/* A full page load: the report page needs its own security policy for sign-in. */}
            <a href={REPORT_PATH} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-[#061015] hover:bg-zinc-200"><FileText className="h-4 w-4" aria-hidden="true" /> Open my full report <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
          </section>

          {result.domain && <DomainCard facts={result.domain} />}
          {result.hiddenSensitive > 0 && <p className="text-xs leading-relaxed text-zinc-500">{result.hiddenSensitive} more {result.hiddenSensitive === 1 ? "breach is" : "breaches are"} on sensitive sites (such as dating or adult sites). To protect people, those only appear in the owner’s own full report.</p>}
          <Attribution source={result.source} />
        </div>
      )}

      <PasswordCheck />
    </div>
  );
}
