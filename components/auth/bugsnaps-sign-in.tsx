"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import {
  friendlyError,
  otherWayIn,
  prepareProviderSignIn,
  resetPassword,
  signInEmail,
  signInGitHub,
  signInGoogle,
  signUpEmail,
} from "@/lib/firebase-auth";
import { countSignIn, countSignInFailure, type SignInPlace } from "@/lib/signin-steps";
import { cn } from "@/lib/utils";

type Mode = "signin" | "signup" | "reset";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * One BugSnaps account for every product (MyPentest, PhishLens, EndpointRadar):
 * the same Firebase project and the same choices as the MyPentest sign-in,
 * Google first. Signing in changes the auth state; the page observes it.
 */
export function BugSnapsSignIn({
  place,
  product,
  title,
  note,
  initialMode = "signin",
  className,
}: {
  /** Which page this is, for the daily sign-in totals. */
  place: SignInPlace;
  /** Shown as "Sign in to {product}". */
  product: string;
  /** Replaces the "create an account" heading, e.g. with what the visitor came to do. */
  title?: string;
  /** One line under the heading, e.g. why an account is needed here. */
  note?: string;
  /** "signup" where most visitors are new, such as the page a trial starts on. */
  initialMode?: "signin" | "signup";
  className?: string;
}) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState<null | "form" | "google" | "github">(null);
  const [providers, setProviders] = useState<"preparing" | "ready" | "failed">("preparing");
  const [attempt, setAttempt] = useState(0);
  const [message, setMessage] = useState<{ kind: "err" | "ok"; text: string; next?: "signin" | "signup" } | null>(null);

  useEffect(() => countSignIn(place, "shown"), [place]);

  // Firebase's popup helper must be loaded before the click, or the first popup is blocked.
  useEffect(() => {
    let cancelled = false;
    setProviders("preparing");
    prepareProviderSignIn().then(
      () => { if (!cancelled) setProviders("ready"); },
      () => { if (!cancelled) setProviders("failed"); },
    );
    return () => { cancelled = true; };
  }, [attempt]);

  async function via(which: "google" | "github") {
    setMessage(null);
    setBusy(which);
    countSignIn(place, which);
    try {
      await (which === "google" ? signInGoogle() : signInGitHub());
      countSignIn(place, "done");
    } catch (err) {
      countSignInFailure(place, err);
      setMessage({ kind: "err", text: friendlyError(err) });
    } finally {
      setBusy(null);
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setMessage(null);
    if (!EMAIL.test(email.trim())) return setMessage({ kind: "err", text: "Enter a valid email address." });
    if (mode !== "reset" && !password) return setMessage({ kind: "err", text: "Enter your password." });
    if (mode === "signup" && password.length < 8) {
      return setMessage({ kind: "err", text: "Use at least 8 characters for your password." });
    }
    setBusy("form");
    try {
      if (mode === "reset") {
        try {
          await resetPassword(email);
        } catch (err) {
          // "No such user" is not revealed: the same confirmation either way.
          const code = (err as { code?: string }).code ?? "";
          if (["auth/invalid-email", "auth/network-request-failed", "auth/too-many-requests"].includes(code)) throw err;
        }
        setMessage({ kind: "ok", text: "If an account exists for that email, a reset link is on its way." });
      } else {
        countSignIn(place, "email");
        await (mode === "signup" ? signUpEmail(email, password) : signInEmail(email, password));
        countSignIn(place, "done");
      }
    } catch (err) {
      if (mode !== "reset") countSignInFailure(place, err);
      setMessage({ kind: "err", text: friendlyError(err), next: otherWayIn(err) });
    } finally {
      setBusy(null);
    }
  }

  const switchTo = (next: Mode) => { setMode(next); setMessage(null); setPassword(""); };
  const disabled = busy !== null;
  const field =
    "h-11 w-full rounded-xl border border-white/10 bg-background px-3.5 text-[15px] text-foreground outline-none transition-colors placeholder:text-muted-2 focus:border-accent/60 focus:ring-4 focus:ring-accent/10";

  return (
    <section className={cn("w-full max-w-md rounded-2xl border border-white/10 bg-surface p-6 sm:p-7", className)}>
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-2">BugSnaps account</p>
      <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-foreground">
        {mode === "reset" ? "Reset your password" : mode === "signup" ? title ?? "Create your BugSnaps account" : `Sign in to ${product}`}
      </h2>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">
        One account for MyPentest, PhishLens and EndpointRadar.{note ? ` ${note}` : ""}
      </p>

      {message && (
        <p
          role={message.kind === "err" ? "alert" : "status"}
          className={cn(
            "mt-4 rounded-xl border px-3.5 py-2.5 text-[13.5px] leading-snug",
            message.kind === "err" ? "border-critical/30 bg-critical/10 text-critical" : "border-success/30 bg-success/10 text-success",
          )}
        >
          {message.text}
          {message.next && message.next !== mode && (
            <>
              {message.next === "signup" ? " New here? " : " "}
              <button type="button" onClick={() => switchTo(message.next!)} className="font-medium underline underline-offset-2">
                {message.next === "signup" ? "Create a free account" : "Sign in"}
              </button>
            </>
          )}
        </p>
      )}

      {mode !== "reset" && (
        <div className="mt-5 grid gap-2.5">
          <ProviderButton primary onClick={() => via("google")} disabled={disabled || providers !== "ready"} busy={busy === "google"}>
            <GoogleIcon />
            Continue with Google
          </ProviderButton>
          <ProviderButton onClick={() => via("github")} disabled={disabled || providers !== "ready"} busy={busy === "github"}>
            <GitHubIcon />
            Continue with GitHub
          </ProviderButton>
          {providers === "preparing" && <p role="status" className="text-center text-xs text-muted-2">Preparing secure sign-in…</p>}
          {providers === "failed" && (
            <p role="alert" className="text-center text-xs text-critical">
              Couldn&apos;t prepare Google or GitHub sign-in. Check your connection and{" "}
              <button type="button" onClick={() => setAttempt((n) => n + 1)} className="underline">retry</button>.
            </p>
          )}
          <div className="my-1 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-2">
            <span className="h-px flex-1 bg-white/10" />or<span className="h-px flex-1 bg-white/10" />
          </div>
        </div>
      )}

      <form onSubmit={submit} noValidate className={cn("grid gap-3", mode === "reset" && "mt-5")}>
        <label className="grid gap-1.5 text-sm text-muted">
          Email
          <input className={field} type="email" autoComplete="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        {mode !== "reset" && (
          <label className="grid gap-1.5 text-sm text-muted">
            <span className="flex items-center justify-between">
              Password
              {mode === "signin" && (
                <button type="button" onClick={() => switchTo("reset")} className="text-xs text-accent hover:underline">Forgot password?</button>
              )}
            </span>
            <input className={field} type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
        )}
        <button
          disabled={disabled}
          className="mt-1 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary text-sm font-medium text-white transition-colors hover:bg-primary/90 disabled:opacity-60"
        >
          {busy === "form" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
          {mode === "reset" ? "Send reset link" : mode === "signup" ? "Create account" : "Sign in with email"}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-muted">
        {mode === "signin" ? "New to BugSnaps? " : mode === "signup" ? "Already have an account? " : "Remembered it? "}
        <button type="button" onClick={() => switchTo(mode === "signin" ? "signup" : "signin")} className="text-accent hover:underline">
          {mode === "signin" ? "Create a free account" : "Sign in"}
        </button>
      </p>
    </section>
  );
}

function ProviderButton({ children, onClick, disabled, busy, primary }: {
  children: React.ReactNode; onClick: () => void; disabled: boolean; busy: boolean; primary?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2.5 rounded-full border text-sm font-medium transition-colors disabled:opacity-60",
        primary
          ? "border-white/20 bg-white text-zinc-900 hover:bg-zinc-100"
          : "border-white/10 bg-white/[0.04] text-foreground hover:border-white/20 hover:bg-white/[0.07]",
      )}
    >
      {busy ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a10.9 10.9 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.82 1.19 3.08 0 4.41-2.69 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
    </svg>
  );
}
