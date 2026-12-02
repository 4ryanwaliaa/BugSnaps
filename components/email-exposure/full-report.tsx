"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { User } from "firebase/auth";
import { CheckCircle2, CreditCard, ClipboardList, ExternalLink, FileWarning, Lock, LogOut, MailCheck, Printer, RefreshCw, UserRound } from "lucide-react";
import { friendlyError, idToken, onUser, prepareProviderSignIn, signInEmail, signInGoogle, signOutUser, signUpEmail } from "@/lib/firebase-auth";
import { guidanceFor } from "@/lib/email-exposure/advice";
import { api } from "@/lib/mypentest/api";
import { openCheckout } from "@/lib/mypentest/checkout";
import { EMAIL_EXPOSURE_PERIOD_DAYS, EMAIL_EXPOSURE_PLAN_ID, EMAIL_EXPOSURE_PRICE_INR, formatPrice } from "@/lib/plans";
import type { AccessState, ActionItem, FullReport as Report } from "@/lib/email-exposure/types";
import { Attribution, BreachHeader, DataChip, DomainCard, formatDate, panel } from "./parts";
import { ExposureDashboard, LeakTimeline } from "./visuals";

const API = "/email-breach-check/api/report";

type Phase =
  | { kind: "loading" }
  | { kind: "signed-out" }
  | { kind: "checking"; user: User }
  | { kind: "unverified"; user: User; access: AccessState }
  | { kind: "locked"; user: User; access: AccessState }
  | { kind: "ready"; user: User; access: AccessState; report: Report }
  | { kind: "error"; user: User | null; message: string };

async function call(method: "GET" | "POST", force = false): Promise<{ status: number; data: { access?: AccessState; report?: Report; error?: string } }> {
  const token = await idToken(force);
  if (!token) return { status: 401, data: { error: "Sign in to see your full report." } };
  const response = await fetch(API, { method, headers: { authorization: `Bearer ${token}` }, cache: "no-store" });
  const data = await response.json().catch(() => ({}));
  if (response.status === 401 && !force) return call(method, true);
  return { status: response.status, data };
}

export function FullReport() {
  const [phase, setPhase] = useState<Phase>({ kind: "loading" });

  const load = useCallback(async (user: User, force = false) => {
    setPhase({ kind: "checking", user });
    try {
      if (force) { await user.reload(); await user.getIdToken(true); }
      const first = await call("GET", force);
      const access = first.data.access;
      if (!access) throw new Error(first.data.error ?? "We couldn’t check your account.");
      if (!access.emailVerified) return setPhase({ kind: "unverified", user, access });
      if (!access.premium) return setPhase({ kind: "locked", user, access });
      const built = await call("POST");
      if (built.status === 402 && built.data.access) return setPhase({ kind: "locked", user, access: built.data.access });
      if (!built.data.report || !built.data.access) throw new Error(built.data.error ?? "The report couldn’t be built.");
      setPhase({ kind: "ready", user, access: built.data.access, report: built.data.report });
    } catch (error) {
      setPhase({ kind: "error", user, message: error instanceof Error ? error.message : "Something went wrong." });
    }
  }, []);

  useEffect(() => {
    let stop: (() => void) | undefined;
    let cancelled = false;
    onUser((user) => {
      if (cancelled) return;
      if (user) void load(user);
      else setPhase({ kind: "signed-out" });
    }).then((unsubscribe) => { if (cancelled) unsubscribe(); else stop = unsubscribe; })
      .catch(() => { if (!cancelled) setPhase({ kind: "error", user: null, message: "Couldn’t reach the sign-in service. Check your connection, then reload." }); });
    return () => { cancelled = true; stop?.(); };
  }, [load]);

  if (phase.kind === "loading" || phase.kind === "checking") return <div className={`${panel} text-sm text-zinc-400`} role="status">{phase.kind === "loading" ? "Loading sign-in…" : "Checking your account…"}</div>;
  if (phase.kind === "signed-out") return <SignIn />;
  if (phase.kind === "error") return <div className={panel}><p role="alert" className="text-sm text-amber-100">{phase.message}</p><div className="mt-4 flex flex-wrap gap-2">{phase.user && <button type="button" onClick={() => load(phase.user!, true)} className="min-h-11 rounded-xl border border-white/15 px-4 text-sm hover:bg-white/5">Try again</button>}<SignOut /></div></div>;
  if (phase.kind === "unverified") return <Unverified user={phase.user} email={phase.access.email} onDone={() => load(phase.user, true)} />;
  if (phase.kind === "locked") return <Locked access={phase.access} onRefresh={() => load(phase.user, true)} />;
  return <ReportView report={phase.report} uid={phase.user.uid} />;
}

function SignOut() {
  return <button type="button" onClick={() => void signOutUser()} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 px-4 text-sm text-zinc-300 hover:bg-white/5"><LogOut className="h-4 w-4" aria-hidden="true" /> Sign out</button>;
}

function SignIn() {
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { prepareProviderSignIn().then(() => setReady(true)).catch(() => setReady(true)); }, []);

  async function run(task: () => Promise<unknown>) {
    setBusy(true); setError(null);
    try { await task(); } catch (err) { setError(friendlyError(err)); } finally { setBusy(false); }
  }
  const submit = (event: FormEvent, create: boolean) => { event.preventDefault(); void run(() => (create ? signUpEmail(email, password) : signInEmail(email, password))); };

  return (
    <section aria-labelledby="signin-title" className={`${panel} max-w-xl`}>
      <p className="font-mono text-[10px] uppercase tracking-[.16em] text-cyan-300">Step 1 · Prove it’s your email</p>
      <h2 id="signin-title" className="mt-2 text-xl font-semibold text-white">Sign in with the email you want to check</h2>
      <p className="mt-2 text-sm leading-relaxed text-zinc-400">The full report is only ever built for the address you sign in with, so nobody can pull one on someone else. It’s the same account as MyPentest.</p>
      <button type="button" disabled={!ready || busy} onClick={() => void run(signInGoogle)} className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-[#061015] hover:bg-zinc-200 disabled:opacity-60">Continue with Google</button>
      <div className="my-5 flex items-center gap-3 text-xs text-zinc-500"><span className="h-px flex-1 bg-white/10" />or with email<span className="h-px flex-1 bg-white/10" /></div>
      <form onSubmit={(e) => submit(e, false)} className="space-y-3">
        <label className="block text-sm text-zinc-300">Email<input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1.5 min-h-12 w-full rounded-xl border border-white/10 bg-black/30 px-4 text-base text-zinc-100 focus:border-cyan-300/50 focus:outline-none sm:text-sm" /></label>
        <label className="block text-sm text-zinc-300">Password<input type="password" required minLength={8} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1.5 min-h-12 w-full rounded-xl border border-white/10 bg-black/30 px-4 text-base text-zinc-100 focus:border-cyan-300/50 focus:outline-none sm:text-sm" /></label>
        <div className="flex flex-wrap gap-2"><button disabled={busy} className="min-h-11 rounded-xl border border-cyan-300/30 bg-cyan-300/10 px-5 text-sm font-semibold text-cyan-100 hover:bg-cyan-300/15 disabled:opacity-60">Sign in</button><button type="button" disabled={busy} onClick={(e) => submit(e, true)} className="min-h-11 rounded-xl border border-white/15 px-5 text-sm text-zinc-300 hover:bg-white/5 disabled:opacity-60">Create account</button></div>
      </form>
      {error && <p role="alert" className="mt-4 text-sm text-amber-200">{error}</p>}
    </section>
  );
}

function Unverified({ user, email, onDone }: { user: User; email: string; onDone: () => void }) {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function resend() {
    setError(null);
    try { const { sendEmailVerification } = await import("firebase/auth"); await sendEmailVerification(user); setSent(true); }
    catch (err) { setError(friendlyError(err)); }
  }
  return (
    <section className={`${panel} max-w-xl`} aria-labelledby="verify-title">
      <MailCheck className="h-6 w-6 text-cyan-300" aria-hidden="true" />
      <h2 id="verify-title" className="mt-4 text-xl font-semibold text-white">Confirm you own {email}</h2>
      <p className="mt-2 text-sm leading-relaxed text-zinc-400">We sent a verification link to this address. Open it, then come back and press “I’ve verified”. This is what stops anyone from opening a report on an email that isn’t theirs.</p>
      <div className="mt-5 flex flex-wrap gap-2"><button type="button" onClick={onDone} className="min-h-11 rounded-xl bg-white px-5 text-sm font-semibold text-[#061015] hover:bg-zinc-200">I’ve verified</button><button type="button" onClick={() => void resend()} disabled={sent} className="min-h-11 rounded-xl border border-white/15 px-4 text-sm text-zinc-300 hover:bg-white/5 disabled:opacity-60">{sent ? "Link sent" : "Send the link again"}</button><SignOut /></div>
      {error && <p role="alert" className="mt-3 text-sm text-amber-200">{error}</p>}
    </section>
  );
}

function Locked({ access, onRefresh }: { access: AccessState; onRefresh: () => void }) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ tone: "error" | "info"; text: string } | null>(null);
  const price = formatPrice(EMAIL_EXPOSURE_PRICE_INR, "INR");

  async function buy() {
    setBusy(true);
    setStatus(null);
    try {
      // The engine prices the order; the page never sends an amount.
      const order = await api.createOrder(EMAIL_EXPOSURE_PLAN_ID, "monthly");
      const outcome = await openCheckout(order, { onFailedAttempt: (message) => setStatus({ tone: "error", text: `${message} You can try again in the Razorpay window.` }) });
      if (outcome.kind === "paid") {
        await api.verifyPayment(outcome.payment);
        onRefresh();
        return;
      }
      if (outcome.kind === "failed") setStatus({ tone: "error", text: outcome.message });
      else setStatus(outcome.lastError ? { tone: "error", text: `${outcome.lastError} Nothing changed. If money left your account, your bank reverses a failed payment automatically.` } : { tone: "info", text: "You closed the payment window before paying. Nothing was charged." });
    } catch (err) {
      setStatus({ tone: "error", text: err instanceof Error ? err.message : "Couldn’t start the payment. Nothing was charged." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="max-w-2xl overflow-hidden rounded-2xl border border-cyan-300/25 bg-gradient-to-br from-cyan-300/[.08] via-transparent to-violet-400/[.07] p-5 sm:p-7" aria-labelledby="locked-title">
      <Lock className="h-6 w-6 text-cyan-200" aria-hidden="true" />
      <p className="mt-4 font-mono text-[10px] uppercase tracking-[.16em] text-cyan-300">Signed in as <span className="normal-case tracking-normal">{access.email}</span> · verified</p>
      <h2 id="locked-title" className="mt-2 text-xl font-semibold text-white">Open your full report: {price} for 30 days</h2>
      <p className="mt-2 text-sm leading-relaxed text-zinc-400">{access.reason} One payment gives you {EMAIL_EXPOSURE_PERIOD_DAYS} days of full reports for this email. It doesn’t renew on its own, and it’s separate from MyPentest plans.</p>
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" onClick={() => void buy()} disabled={busy} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-[#061015] hover:bg-zinc-200 disabled:opacity-60"><CreditCard className="h-4 w-4" aria-hidden="true" /> {busy ? "Opening checkout…" : `Pay ${price}`}</button>
        <button type="button" onClick={onRefresh} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 px-4 text-sm text-zinc-300 hover:bg-white/5"><RefreshCw className="h-4 w-4" aria-hidden="true" /> I’ve already paid</button>
        <SignOut />
      </div>
      {status && <p role={status.tone === "error" ? "alert" : "status"} className={`mt-4 text-sm ${status.tone === "error" ? "text-amber-200" : "text-zinc-300"}`}>{status.text}</p>}
      <p className="mt-4 text-xs text-zinc-500">Secure checkout by Razorpay, in ₹.</p>
    </section>
  );
}

const PRIORITY = { now: { label: "Do now", tone: "text-rose-300 border-rose-400/30 bg-rose-400/10" }, soon: { label: "This week", tone: "text-amber-300 border-amber-400/30 bg-amber-400/10" }, later: { label: "When you can", tone: "text-zinc-300 border-white/15 bg-white/[.04]" } } as const;

function usePlanProgress(uid: string) {
  const key = `bugsnaps:exposure-plan:${uid}`;
  const [done, setDone] = useState<string[]>([]);
  useEffect(() => { try { const saved = JSON.parse(localStorage.getItem(key) ?? "[]"); if (Array.isArray(saved)) setDone(saved.filter((v) => typeof v === "string")); } catch { /* ignore */ } }, [key]);
  const toggle = (id: string) => setDone((previous) => {
    const next = previous.includes(id) ? previous.filter((v) => v !== id) : [...previous, id];
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* storage full or blocked */ }
    return next;
  });
  return { done, toggle };
}

function ActionPlan({ actions, uid }: { actions: ActionItem[]; uid: string }) {
  const { done, toggle } = usePlanProgress(uid);
  const completed = actions.filter((a) => done.includes(a.id)).length;
  return (
    <section aria-labelledby="plan-title" className={panel}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><p className="font-mono text-[10px] uppercase tracking-[.16em] text-zinc-500">Your fix list</p><h3 id="plan-title" className="mt-2 text-lg font-semibold text-white">What to do, in order</h3></div>
        <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-zinc-300">{completed}/{actions.length} done</span>
      </div>
      {actions.length ? (
        <ol className="mt-4 space-y-2">
          {actions.map((a) => {
            const checked = done.includes(a.id);
            return (
              <li key={a.id} className={`rounded-xl border border-white/[.07] p-4 ${checked ? "bg-emerald-400/[.04]" : "bg-white/[.02]"}`}>
                <label className="flex cursor-pointer gap-3">
                  <input type="checkbox" checked={checked} onChange={() => toggle(a.id)} className="mt-1 h-4 w-4 shrink-0 accent-emerald-400" />
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-2"><span className={`rounded-md border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${PRIORITY[a.priority].tone}`}>{PRIORITY[a.priority].label}</span><span className={`text-sm font-medium ${checked ? "text-zinc-400 line-through" : "text-zinc-100"}`}>{a.title}</span></span>
                    <span className="mt-1.5 block text-xs leading-relaxed text-zinc-400">{a.detail}</span>
                    {a.because.length > 0 && <span className="mt-1.5 block text-[11px] text-zinc-500">From: {a.because.slice(0, 6).join(", ")}{a.because.length > 6 ? ` and ${a.because.length - 6} more` : ""}</span>}
                  </span>
                </label>
              </li>
            );
          })}
        </ol>
      ) : <p className="mt-4 text-sm text-zinc-400">Nothing urgent. Keep two-step verification on for your email and use a unique password for each site.</p>}
      <p className="mt-3 text-xs text-zinc-500">Your ticks are saved in this browser only.</p>
    </section>
  );
}

function ReportView({ report, uid }: { report: Report; uid: string }) {
  const profile = report.profile;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3 print:hidden">
        <div><p className="font-mono text-[10px] uppercase tracking-[.18em] text-cyan-300">Full report · {new Date(report.checkedAt).toLocaleString("en-IN")}</p><h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">Your email exposure report</h2></div>
        <div className="flex flex-wrap gap-2"><button type="button" onClick={() => window.print()} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 px-4 text-sm text-zinc-200 hover:bg-white/5"><Printer className="h-4 w-4" aria-hidden="true" /> Print or save PDF</button><SignOut /></div>
      </div>
      <ExposureDashboard email={report.email} summary={report.summary} breaches={report.breaches} />
      <LeakTimeline breaches={report.breaches} />
      <ActionPlan actions={report.actions} uid={uid} />

      {report.summary.dataTypes.length > 0 && (
        <section aria-labelledby="leaked-title" className={panel}>
          <p className="font-mono text-[10px] uppercase tracking-[.16em] text-zinc-500">What leaked</p>
          <h3 id="leaked-title" className="mt-2 text-lg font-semibold text-white">What leaked with your email, and what it means</h3>
          <ul className="mt-4 space-y-2">
            {report.summary.dataTypes.map((t) => <li key={t.name} className="flex flex-col gap-1 text-sm leading-relaxed text-zinc-300 sm:flex-row sm:items-start sm:gap-3"><DataChip name={t.name} count={t.count} /><span className="sm:pt-0.5">{guidanceFor(t.name).meaning}</span></li>)}
          </ul>
          <p className="mt-3 text-xs text-zinc-500">These are the kinds of data found across all the breaches below, not the values.</p>
        </section>
      )}

      {report.breaches.length > 0 && (
        <section aria-labelledby="detail-title" className={panel}>
          <p className="font-mono text-[10px] uppercase tracking-[.16em] text-zinc-500">Breach by breach · newest first</p>
          <h3 id="detail-title" className="mt-2 text-lg font-semibold text-white">Every breach that includes your email ({report.breaches.length})</h3>
          <ul className="mt-4 space-y-3">
            {report.breaches.map((b) => (
              <li key={b.name} className="rounded-xl border border-white/[.07] bg-white/[.02] p-4 sm:p-5">
                <BreachHeader breach={b} />
                {b.description && <p className="mt-3 text-sm leading-relaxed text-zinc-300">{b.description}</p>}
                {b.dataClasses.length > 0 && <ul className="mt-3 space-y-1.5">
                  {b.dataClasses.map((d) => <li key={d} className="flex flex-col gap-1 text-xs leading-relaxed text-zinc-400 sm:flex-row sm:items-start sm:gap-2"><DataChip name={d} /><span className="sm:pt-1">{guidanceFor(d).meaning}</span></li>)}
                </ul>}
                {b.disclosureUrl && <a href={b.disclosureUrl} rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-xs text-cyan-300 hover:underline">The company’s own notice <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /></a>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className={`grid gap-5 ${report.pastes === null ? "" : "lg:grid-cols-2"}`}>
        {report.pastes !== null && <section aria-labelledby="paste-title" className={panel}>
          <div className="flex items-start justify-between gap-3"><div><p className="font-mono text-[10px] uppercase tracking-[.16em] text-zinc-500">Pastes</p><h3 id="paste-title" className="mt-2 text-base font-semibold text-white">Public dumps that list your email</h3></div><FileWarning className="h-5 w-5 text-amber-300/80" aria-hidden="true" /></div>
          {report.pastes.length === 0 ? <p className="mt-3 flex gap-2 text-sm text-zinc-300"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" /> No known pastes include your email.</p>
              : <ul className="mt-3 divide-y divide-white/[.06]">{report.pastes.map((p) => <li key={`${p.source}-${p.id}`} className="py-2.5 text-sm"><p className="text-zinc-200">{p.title ?? "Untitled paste"}</p><p className="mt-0.5 text-xs text-zinc-500">{p.source} · {p.date ? formatDate(p.date) : "date unknown"} · {p.emailCount.toLocaleString("en-IN")} emails</p></li>)}</ul>}
        </section>}

        <section aria-labelledby="profile-title" className={panel}>
          <div className="flex items-start justify-between gap-3"><div><p className="font-mono text-[10px] uppercase tracking-[.16em] text-zinc-500">Public profile</p><h3 id="profile-title" className="mt-2 text-base font-semibold text-white">What a stranger sees on Gravatar</h3></div><UserRound className="h-5 w-5 text-violet-300/80" aria-hidden="true" /></div>
          {profile.unavailable ? <p className="mt-3 text-sm text-zinc-400">Gravatar didn’t answer this time.</p>
            : !profile.found ? <p className="mt-3 text-sm leading-relaxed text-zinc-300">{profile.hasAvatar ? "No public profile, but a profile picture is linked to your email. Anyone with your address can see it." : "No public Gravatar profile or picture is linked to your email."}</p>
              : (
                <div className="mt-3 text-sm">
                  <p className="text-zinc-400">Anyone who has your email can see:</p>
                  <dl className="mt-2 space-y-1.5 text-zinc-200">
                    {profile.displayName && <div className="flex gap-2"><dt className="w-20 shrink-0 text-zinc-500">Name</dt><dd className="min-w-0 break-words">{profile.displayName}</dd></div>}
                    {profile.location && <div className="flex gap-2"><dt className="w-20 shrink-0 text-zinc-500">Location</dt><dd className="min-w-0 break-words">{profile.location}</dd></div>}
                    {(profile.jobTitle || profile.company) && <div className="flex gap-2"><dt className="w-20 shrink-0 text-zinc-500">Work</dt><dd className="min-w-0 break-words">{[profile.jobTitle, profile.company].filter(Boolean).join(" at ")}</dd></div>}
                    <div className="flex gap-2"><dt className="w-20 shrink-0 text-zinc-500">Photo</dt><dd>{profile.hasAvatar ? "Yes" : "No"}</dd></div>
                    {profile.verifiedAccounts.length > 0 && <div className="flex gap-2"><dt className="w-20 shrink-0 text-zinc-500">Accounts</dt><dd className="min-w-0 break-words">{profile.verifiedAccounts.map((a) => a.service).join(", ")}</dd></div>}
                    {profile.links.length > 0 && <div className="flex gap-2"><dt className="w-20 shrink-0 text-zinc-500">Links</dt><dd className="min-w-0 break-words">{profile.links.length}</dd></div>}
                  </dl>
                  {profile.profileUrl && <a href={profile.profileUrl} rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-xs text-cyan-300 hover:underline">View your public profile <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /></a>}
                </div>
              )}
        </section>
      </div>

      {report.domain && <DomainCard facts={report.domain} />}
      <div className={`${panel} flex gap-3`}><ClipboardList className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300" aria-hidden="true" /><p className="text-sm leading-relaxed text-zinc-400">This report never shows leaked passwords, numbers or addresses. BugSnaps doesn’t hold breach data, and nobody needs the old values to fix the problem: change the password, turn on two-step verification, and work through the list above.</p></div>
      <Attribution source={report.source} />
    </div>
  );
}
