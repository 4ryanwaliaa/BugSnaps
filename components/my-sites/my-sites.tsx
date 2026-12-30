"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { User } from "firebase/auth";
import { ArrowRight, Award, CheckCircle2, Globe, ListChecks, Loader2, LogOut, Plus, RotateCcw, ShieldCheck, Trash2 } from "lucide-react";
import { BugSnapsSignIn } from "@/components/auth/bugsnaps-sign-in";
import { SeverityPill } from "@/components/mypentest/severity";
import { Notice, buttonClass, formatDate, inputClass } from "@/components/mypentest/app/ui";
import { SecurityBadgeEmbed } from "@/components/security-check/growth-widgets";
import { BugMark } from "@/components/site/bug-mark";
import { Logo } from "@/components/site/logo";
import type { Grade } from "@/lib/domain-intel/report";
import { idToken, onUser, signOutUser } from "@/lib/firebase-auth";
import { cleanTarget, newAssessmentUrl } from "@/lib/mypentest";
import { MAX_SITES, SAVE_SITE_KEY, type SavedSite } from "@/lib/my-sites/types";
import { cn } from "@/lib/utils";

const GRADE_STYLE: Record<Grade, string> = {
  A: "border-success/40 bg-success/10 text-success",
  B: "border-low/40 bg-low/10 text-low",
  C: "border-medium/40 bg-medium/10 text-medium",
  D: "border-high/40 bg-high/10 text-high",
  F: "border-critical/40 bg-critical/10 text-critical",
};

async function call(method: "GET" | "POST" | "DELETE", domain?: string, retry = false): Promise<SavedSite[]> {
  const token = await idToken(retry);
  if (!token) throw new Error("Sign in to see your websites.");
  const response = await fetch("/my-sites/api", {
    method,
    cache: "no-store",
    headers: { Authorization: `Bearer ${token}`, ...(domain ? { "Content-Type": "application/json" } : {}) },
    ...(domain ? { body: JSON.stringify({ domain }) } : {}),
  });
  if (response.status === 401 && !retry) return call(method, domain, true);
  const data = (await response.json().catch(() => ({}))) as { sites?: SavedSite[]; error?: string };
  if (!response.ok || !data.sites) throw new Error(data.error || "That didn't work. Try again.");
  return data.sites;
}

/** The domain the visitor just asked to save, taken once. Only our own check page can set it, never a link. */
function takeRequested(suggested: string | null): string | null {
  try {
    const value = sessionStorage.getItem(SAVE_SITE_KEY);
    sessionStorage.removeItem(SAVE_SITE_KEY);
    return suggested && cleanTarget(value) === suggested ? suggested : null;
  } catch {
    return null;
  }
}

export function MySites() {
  const [user, setUser] = useState<User | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  const [domain, setDomain] = useState<string | null>(null);

  useEffect(() => {
    setDomain(cleanTarget(new URLSearchParams(window.location.search).get("site")));
    let stop: (() => void) | undefined;
    let cancelled = false;
    onUser((next) => {
      if (cancelled) return;
      setUser(next);
      setState("ready");
    }).then((unsubscribe) => { if (cancelled) unsubscribe(); else stop = unsubscribe; }, () => { if (!cancelled) setState("failed"); });
    return () => { cancelled = true; stop?.(); };
  }, []);

  return (
    <>
      <header className="site-nav border-b">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-4 px-5 sm:px-6">
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a full page load, because this page has its own security policy */}
          <a href="/" aria-label="BugSnaps home"><Logo /></a>
          {!user && <a href="/free-website-security-check" className="text-sm font-medium text-accent">Free check</a>}
          {user && (
            <div className="flex min-w-0 items-center gap-3">
              <span className="truncate text-[13px] text-muted max-sm:hidden">{user.email ?? user.displayName}</span>
              <button type="button" onClick={() => signOutUser()} className={cn(buttonClass.small, "min-h-10 flex-none")}>
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" /> Sign out
              </button>
            </div>
          )}
        </div>
      </header>
      <main id="main" className={cn("flex-1", !user && "account-intro")}><div className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-6 sm:py-14">
        {state === "loading" && (
          <p role="status" className="flex items-center justify-center gap-2 py-24 text-sm text-muted">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Opening your websites…
          </p>
        )}
        {state === "failed" && (
          <Notice tone="error" title="Couldn't reach the sign-in service.">
            An ad blocker or a strict network can stop it from loading. Allow this site, then reload the page.
          </Notice>
        )}
        {state === "ready" && !user && <Welcome domain={domain} />}
        {state === "ready" && user && <Sites key={user.uid} suggested={domain} />}
      </div></main>
    </>
  );
}

function Welcome({ domain }: { domain: string | null }) {
  return (
    <div className="sites-entry grid gap-7 lg:grid-cols-[1fr_420px] lg:items-center lg:gap-12">
      <div>
        <div className="account-motif"><BugMark /><span>My websites</span></div>
        <h1 className="text-4xl font-bold leading-[1.06] tracking-[-0.045em] text-balance sm:text-5xl">
          {domain ? <>Track changes on <span className="break-words text-blue-300">{domain}</span></> : "See what changed since your last check."}
        </h1>
        <p className="mt-3 max-w-md text-[15px] leading-relaxed text-muted sm:text-base">
          {domain ? "Sign in to recheck and save this website. Compare its grade with your next check." : "Keep your website grades together and see which issues you fixed after every release."}
        </p>
        <ul className="mt-6 space-y-3 max-lg:hidden">
          {[
            { icon: ListChecks, text: "Compare new findings with resolved issues" },
            { icon: Globe, text: `Keep up to ${MAX_SITES} websites. No card.` },
            { icon: ShieldCheck, text: "Only publicly visible settings are checked." },
          ].map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-[15px] text-foreground">
              <span className="flex h-9 w-9 flex-none items-center justify-center rounded-xl border border-white/15 bg-[#93c4ff] text-[#0b1020]"><Icon className="h-[18px] w-[18px]" aria-hidden="true" /></span>
              {text}
            </li>
          ))}
        </ul>
      </div>
      <BugSnapsSignIn
        place="my_sites"
        product="your websites"
        title={domain ? "Save my report" : "Create a free account"}
        note={`Free for up to ${MAX_SITES} websites. No card.`}
        initialMode={domain ? "signup" : "signin"}
      />
    </div>
  );
}

function Sites({ suggested }: { suggested: string | null }) {
  const [sites, setSites] = useState<SavedSite[] | null>(null);
  const [value, setValue] = useState(suggested ?? "");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const started = useRef(false);

  const check = useCallback(async (domain: string) => {
    setBusy(domain);
    setError("");
    setSaved("");
    try {
      setSites(await call("POST", domain));
      setSaved(domain);
      setValue("");
    } catch (reason) {
      setError((reason as Error).message);
    } finally {
      setBusy(null);
    }
  }, []);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const requested = takeRequested(suggested);
    call("GET").then(setSites, (reason: Error) => { setSites([]); setError(reason.message); }).then(() => {
      if (requested) void check(requested);
    });
  }, [check, suggested]);

  async function remove(domain: string) {
    if (!window.confirm(`Remove ${domain} and its saved results?`)) return;
    setBusy(domain);
    setError("");
    try {
      setSites(await call("DELETE", domain));
      setSaved("");
    } catch (reason) {
      setError((reason as Error).message);
    } finally {
      setBusy(null);
    }
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const domain = cleanTarget(value);
    if (!domain) return setError("Enter a domain like yourcompany.com (no IP addresses or localhost).");
    void check(domain);
  }

  const adding = busy && !sites?.some((site) => site.domain === busy) ? busy : null;
  const full = (sites?.length ?? 0) >= MAX_SITES;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">Your websites</h1>
        <a href="/mypentest/app" className="text-sm text-accent hover:underline">Open MyPentest →</a>
      </div>
      {sites && <div className="site-counts">
        <div>Saved websites<strong>{sites.length} / {MAX_SITES}</strong></div>
        <div>Grade A<strong>{sites.filter(site => site.grade === "A").length}</strong></div>
        <div>Open issues<strong>{sites.reduce((total, site) => total + site.issues.length, 0)}</strong></div>
      </div>}
      <p className="mt-1.5 text-sm text-muted">Fix something, then press Check again to see your grade change.</p>

      <form onSubmit={submit} noValidate className="mt-6 flex gap-2 max-sm:flex-col">
        <label htmlFor="add-site" className="sr-only">Website to add</label>
        <input id="add-site" type="text" inputMode="url" autoComplete="off" autoCapitalize="off" spellCheck={false} placeholder="yourcompany.com"
          value={value} onChange={(event) => { setValue(event.target.value); setError(""); }} disabled={busy !== null || full} className={cn(inputClass, "sm:max-w-sm")} />
        <button type="submit" disabled={busy !== null || full} className={cn(buttonClass.primary, "h-11 flex-none")}>
          <Plus className="h-4 w-4" aria-hidden="true" /> Add website
        </button>
      </form>
      {full && <p className="mt-2 text-[13px] text-muted-2">You&apos;re keeping {MAX_SITES} websites, the most a free account can hold. Remove one to add another.</p>}

      <div aria-live="polite" className="mt-4 space-y-3 empty:mt-0">
        {error && <Notice tone="error">{error}</Notice>}
        {adding && <Notice title={`Checking ${adding}…`}>This usually takes under 10 seconds.</Notice>}
        {saved && !busy && <Notice tone="ok" title={`${saved} is saved.`}>Your result is below. Come back to this page any time to check again.</Notice>}
      </div>

      {sites === null ? (
        <p role="status" className="mt-8 flex items-center gap-2 text-sm text-muted"><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading your websites…</p>
      ) : sites.length === 0 && !busy ? (
        <p className="mt-8 rounded-2xl border border-white/[0.08] bg-surface p-6 text-sm text-muted">Nothing saved yet. Add your website above to get its first grade.</p>
      ) : (
        <ul className="mt-6 space-y-4">
          {sites.map((site) => <SiteCard key={site.domain} site={site} busy={busy === site.domain} disabled={busy !== null} onCheck={() => check(site.domain)} onRemove={() => remove(site.domain)} />)}
        </ul>
      )}

      <aside className="mt-10 rounded-2xl border border-white/15 bg-[#102448] p-6 text-white sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-1.5 rounded-md bg-[#93c4ff] px-2.5 py-0.5 text-xs font-bold text-[#0b1020]">
              Go deeper
            </p>
            <h2 className="mt-3 text-xl font-bold tracking-tight sm:text-2xl">
              Want your logins and APIs tested every month too?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-white/90">
              The grades above cover what anyone can see from outside: headers, certificates and DNS. MyPentest Monthly adds 10 full scans a month that also test logins and APIs on sites you prove are yours.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href="/mypentest/app/billing" className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#93c4ff] px-5 text-sm font-bold text-[#0b1020] hover:bg-[#c2e0ff]">
              Start 3-day free trial <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a href="/pricing" className="inline-flex h-11 items-center gap-2 rounded-xl border-2 border-white px-5 text-sm font-semibold text-white hover:bg-white hover:text-[#0b1020]">
              See all plans
            </a>
          </div>
        </div>
      </aside>
    </>
  );
}

function SiteCard({ site, busy, disabled, onCheck, onRemove }: { site: SavedSite; busy: boolean; disabled: boolean; onCheck: () => void; onRemove: () => void }) {
  const count = site.issues.length;
  const [showBadge, setShowBadge] = useState(false);
  return (
    <li className="rounded-2xl border border-white/[0.08] bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-4">
        <div className={cn("flex h-16 w-16 flex-none flex-col items-center justify-center rounded-2xl border", GRADE_STYLE[site.grade])} aria-label={`Grade ${site.grade}, score ${site.score} out of 100`}>
          <span className="text-3xl font-semibold leading-none">{site.grade}</span>
          <span className="mt-1 font-mono text-[11px]">{site.score}/100</span>
        </div>
        <div className="min-w-0 flex-1 basis-40">
          <h2 className="break-words text-lg font-semibold tracking-tight">{site.domain}</h2>
          <p className="mt-0.5 text-[13px] text-muted">{count === 0 ? "No issues to fix" : `${count} issue${count === 1 ? "" : "s"} to fix`} · checked {formatDate(site.checkedAt)}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={onCheck} disabled={disabled} className={buttonClass.secondary}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <RotateCcw className="h-4 w-4" aria-hidden="true" />} Check again
          </button>
          <button type="button" onClick={onRemove} disabled={disabled} aria-label={`Remove ${site.domain}`} className={cn(buttonClass.secondary, "w-10 px-0")}><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
        </div>
      </div>

      <Change site={site} />

      {count > 0 && (
        <ul className="mt-4 space-y-2">
          {site.issues.slice(0, 6).map((issue) => (
            <li key={issue.id} className="flex items-start gap-3 text-sm">
              <SeverityPill severity={issue.severity} className="mt-0.5" />
              <span className="min-w-0 flex-1 leading-snug">{issue.title}</span>
            </li>
          ))}
          {count > 6 && <li className="text-[13px] text-muted-2">and {count - 6} more in the full result</li>}
        </ul>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-white/[0.06] pt-4">
        <a href={`/free-website-security-check?domain=${encodeURIComponent(site.domain)}#checker`} className="inline-flex min-h-10 items-center text-sm font-medium text-accent hover:underline">{count ? "How to fix these" : "See the full result"}</a>
        <a href={newAssessmentUrl(site.domain)} className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-accent hover:underline">
          Test logins and APIs too, first scan free <ArrowRight className="h-4 w-4 flex-none" aria-hidden="true" />
        </a>
        <button
          type="button"
          onClick={() => setShowBadge((v) => !v)}
          aria-expanded={showBadge}
          className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-foreground hover:text-blue-300"
        >
          <Award className="h-4 w-4 text-blue-300" aria-hidden="true" />
          {showBadge ? "Hide grade badge" : "Embed grade badge"}
        </button>
      </div>

      {showBadge && (
        <SecurityBadgeEmbed domain={site.domain} grade={site.grade} score={site.score} className="mt-4" />
      )}
    </li>
  );
}

function Change({ site }: { site: SavedSite }) {
  const { change } = site;
  if (!change) return null;
  const moved = site.score - change.score;
  const { fixed, added, unsure } = change;
  return (
    <div className="mt-4 rounded-xl border border-white/[0.07] bg-background/40 px-4 py-3 text-sm">
      <p className="font-medium">
        Since {formatDate(change.since)}: {moved === 0 ? "same score" : `${moved > 0 ? "up" : "down"} ${Math.abs(moved)} point${Math.abs(moved) === 1 ? "" : "s"}`}
      </p>
      {fixed.length > 0 && <p className="mt-1.5 flex gap-2 text-success"><CheckCircle2 className="mt-0.5 h-4 w-4 flex-none" aria-hidden="true" /><span>Fixed: {fixed.join("; ")}</span></p>}
      {added.length > 0 && <p className="mt-1.5 text-medium">New: {added.join("; ")}</p>}
      {fixed.length + added.length + unsure.length === 0 && <p className="mt-1 text-muted">Nothing fixed yet and nothing new.</p>}
      {unsure.length > 0 && <p className="mt-1.5 text-[13px] text-muted-2">Couldn&apos;t re-check this time, so still listed: {unsure.join("; ")}</p>}
    </div>
  );
}
