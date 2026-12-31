"use client";

import { useState, type FormEvent } from "react";
import { Eye, EyeOff, KeyRound, LockKeyhole } from "lucide-react";
import { checkPassword, type PasswordCheck as Result } from "@/lib/email-exposure/pwned-passwords";
import { panel } from "./parts";

/** Pwned Passwords check: only 5 characters of the password’s hash leave the page. */
export function PasswordCheck() {
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setResult(null);
    const outcome = await checkPassword(password);
    setResult(outcome);
    setBusy(false);
  }

  return (
    <section aria-labelledby="password-title" className={panel}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[.16em] text-zinc-500">Password check</p>
          <h2 id="password-title" className="mt-2 text-base font-semibold text-foreground">Has a password you use leaked?</h2>
        </div>
        <KeyRound className="h-5 w-5 text-violet-300/80" aria-hidden="true" />
      </div>
      <p className="mt-2 text-sm leading-relaxed text-zinc-400">Breaches rarely tell you <em>which</em> password leaked. Type one you use now and we’ll check it against hundreds of millions of leaked passwords.</p>
      <form onSubmit={submit} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <label htmlFor="pw-input" className="sr-only">Password to check</label>
          <input id="pw-input" type={visible ? "text" : "password"} value={password} onChange={(e) => { setPassword(e.target.value); setResult(null); }} autoComplete="off" spellCheck={false} placeholder="A password you use" className="min-h-12 w-full rounded-xl border border-white/10 bg-surface-2 px-4 pr-12 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-violet-300/50 focus:outline-none" />
          <button type="button" onClick={() => setVisible((v) => !v)} aria-label={visible ? "Hide password" : "Show password"} className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/5 hover:text-zinc-200">{visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
        </div>
        <button disabled={busy || !password} className="min-h-12 rounded-xl border border-violet-300/30 bg-violet-300/10 px-5 text-sm font-semibold text-violet-100 hover:bg-violet-300/15 disabled:opacity-50">{busy ? "Checking…" : "Check password"}</button>
      </form>
      {result?.status === "found" && <p role="status" className="mt-3 rounded-xl border border-rose-400/25 bg-rose-400/[.07] p-3.5 text-sm leading-relaxed text-rose-100">This password has appeared <strong>{result.count.toLocaleString("en-US")}</strong> {result.count === 1 ? "time" : "times"} in leaked data. Stop using it everywhere, starting with your email account.</p>}
      {result?.status === "not-found" && <p role="status" className="mt-3 rounded-xl border border-emerald-400/25 bg-emerald-400/[.06] p-3.5 text-sm leading-relaxed text-emerald-100">Not found in known leaks. Good, but still use it on one site only.</p>}
      {result?.status === "error" && <p role="alert" className="mt-3 text-sm text-amber-200">{result.message}</p>}
      <p className="mt-3 flex gap-2 text-xs leading-relaxed text-zinc-500"><LockKeyhole className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" /> Your password never leaves this page. It’s hashed here, and only the first 5 characters of the hash go to Have I Been Pwned’s Pwned Passwords service.</p>
    </section>
  );
}
