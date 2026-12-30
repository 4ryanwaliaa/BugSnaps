"use client";

import { useEffect, useState } from "react";
import { prepareProviderSignIn } from "@/lib/firebase-auth";

type Status = "preparing" | "ready" | "failed";

function usePreparation(provider: "google" | "github") {
  const [status, setStatus] = useState<Status>("preparing");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => setStatus("failed"), 12000);
    prepareProviderSignIn(provider).then(
      () => { if (!cancelled) setStatus("ready"); },
      () => { if (!cancelled) setStatus("failed"); },
    ).finally(() => window.clearTimeout(timer));
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [provider, attempt]);
  return { status, retry() { setStatus("preparing"); setAttempt(n => n + 1); } };
}

export function useProviders() {
  const google = usePreparation("google");
  const github = usePreparation("github");
  const failed = [google.status === "failed" && "Google", github.status === "failed" && "GitHub"].filter(Boolean);
  const preparing = google.status === "preparing" && github.status === "preparing";
  const feedback = failed.length ? (
    <p role="status" className="text-center text-xs leading-5 text-muted">
      Couldn’t connect to {failed.join(" or ")}. Use email or{" "}
      <button type="button" className="text-accent underline" onClick={() => {
        if (google.status === "failed") google.retry();
        if (github.status === "failed") github.retry();
      }}>try again</button>.
    </p>
  ) : preparing ? <p role="status" className="text-center text-xs text-muted">Preparing secure sign-in…</p> : null;
  return { google: google.status, github: github.status, feedback };
}
