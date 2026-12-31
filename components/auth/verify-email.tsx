"use client";

import { useEffect, useState } from "react";
import { Loader2, MailCheck } from "lucide-react";
import { checkVerified, friendlyError, resendVerification } from "@/lib/firebase-auth";

/**
 * Shown where an unconfirmed email stops something from working. The link opens
 * in another tab, so coming back to this one checks by itself.
 */
export function VerifyEmail({ email, reason, onVerified }: { email: string; reason: string; onVerified: () => void }) {
  const [busy, setBusy] = useState<"send" | "check" | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const check = () => {
      if (document.visibilityState === "visible") checkVerified().then((done) => { if (done) onVerified(); }).catch(() => undefined);
    };
    document.addEventListener("visibilitychange", check);
    return () => document.removeEventListener("visibilitychange", check);
  }, [onVerified]);

  async function send() {
    setBusy("send");
    setMessage("");
    try {
      await resendVerification();
      setMessage(`Sent to ${email}. It can take a minute. Check spam too.`);
    } catch (err) {
      setMessage(friendlyError(err));
    } finally {
      setBusy(null);
    }
  }

  async function check() {
    setBusy("check");
    setMessage("");
    try {
      if (await checkVerified()) onVerified();
      else setMessage("Not confirmed yet. Open the link in the email, then press this again.");
    } catch (err) {
      setMessage(friendlyError(err));
    } finally {
      setBusy(null);
    }
  }

  const button = "inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-4 text-sm font-medium text-zinc-100 transition-colors hover:bg-white/[0.1] disabled:opacity-60";
  return (
    <section aria-label="Confirm your email" className="rounded-xl border border-amber-400/25 bg-amber-500/[0.07] p-4 text-sm sm:p-5">
      <p className="flex items-center gap-2 font-semibold text-amber-100"><MailCheck className="h-4 w-4 flex-none" aria-hidden="true" />Confirm your email first</p>
      <p className="mt-1.5 leading-relaxed text-zinc-300">{reason} We sent a link to <span className="break-all text-foreground">{email}</span> when you signed up.</p>
      <div className="mt-3 flex flex-wrap gap-2.5">
        <button type="button" onClick={() => void check()} disabled={busy !== null} className={button}>
          {busy === "check" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}I&apos;ve confirmed it
        </button>
        <button type="button" onClick={() => void send()} disabled={busy !== null} className={button}>
          {busy === "send" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}Send the link again
        </button>
      </div>
      <p role="status" className="mt-2 min-h-5 text-[13px] text-zinc-300">{message}</p>
    </section>
  );
}
