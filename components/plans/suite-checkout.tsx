"use client";

import { useEffect, useState } from "react";
import type { User } from "firebase/auth";
import { Check } from "lucide-react";
import { BugSnapsSignIn } from "@/components/auth/bugsnaps-sign-in";
import { Notice } from "@/components/mypentest/app/ui";
import { ReportBrandForm } from "@/components/plans/report-brand-form";
import { ToolSubscriptionPanel } from "@/components/pricing/tool-subscription-panel";
import { onUser, signOutUser } from "@/lib/firebase-auth";
import type { SuiteId } from "@/lib/mypentest/types";
import { SUITE_PLANS, type Region } from "@/lib/plans";
import { cn } from "@/lib/utils";

const TOOLS = [
  { href: "/mypentest/app", name: "MyPentest", text: "Scan a website" },
  { href: "/phishing-detector/team", name: "PhishLens Team", text: "Open the shared inbox" },
  { href: "/endpointradar/managed", name: "EndpointRadar Managed", text: "Open your workspaces" },
  { href: "/email-breach-check/report", name: "Email Breach Check", text: "Open your full report" },
] as const;

/** Sign in, pay for and manage BugSnaps Pro or Agency. */
export function SuiteCheckout({ suite, region }: { suite: SuiteId; region: Region }) {
  const plan = SUITE_PLANS[suite];
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [failed, setFailed] = useState(false);
  // Whose plan is open, so a second account never sees the first one's.
  const [openFor, setOpenFor] = useState<string | null>(null);
  const open = Boolean(user && openFor === user.uid);
  useEffect(() => {
    let live = true;
    let stop: (() => void) | undefined;
    void onUser((next) => { if (live) setUser(next); })
      .then((off) => { if (live) stop = off; else off(); })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; stop?.(); };
  }, []);

  return (
    // Signed out, the sign-in card and what the plan includes stand side by side on a wide screen.
    <div className={cn("mx-auto max-w-5xl px-5 pb-20 pt-10", user === null ? "grid items-start gap-6 lg:grid-cols-[28rem_1fr]" : "space-y-6")}>
      {failed ? <Notice tone="error" title="Sign-in didn't load">Check your connection, then reload this page. Nothing was charged.</Notice>
        : user === undefined ? <p className="text-muted">Loading sign-in…</p>
        : !user ? <BugSnapsSignIn place="plans" product={plan.name} note="Nothing is charged until you approve the payment." initialMode="signup" />
        : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
              <p className="min-w-0 break-words">Signed in as {user.email || "your BugSnaps account"}</p>
              <button type="button" onClick={() => void signOutUser()} className="min-h-11 text-accent hover:underline">Sign out</button>
            </div>
            {/* A new account starts from its own plan, never from what the last one had. */}
            <ToolSubscriptionPanel key={user.uid} product={suite} region={region} onAccess={(yes) => setOpenFor(yes ? user.uid : null)} />
          </>
        )}
      {open ? (
        <section aria-labelledby="open-tools">
          <h2 id="open-tools" className="text-xl font-semibold tracking-tight">Your tools are open</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {TOOLS.map((tool) => (
              <li key={tool.href}>
                <a href={tool.href} className="block rounded-xl border border-white/[0.08] bg-surface p-4 transition-colors hover:border-accent/40">
                  <span className="block font-semibold">{tool.name}</span>
                  <span className="mt-0.5 block text-sm text-muted">{tool.text}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <section aria-labelledby="whats-included" className="rounded-2xl border border-white/[0.08] bg-surface p-5 sm:p-6">
          <h2 id="whats-included" className="text-xl font-semibold tracking-tight">What you get</h2>
          <ul className="mt-4 space-y-2.5">
            {plan.features.map((feature) => (
              <li key={feature} className="flex gap-2.5 text-[15px] text-muted"><Check className="mt-1 h-4 w-4 flex-none text-success" aria-hidden="true" />{feature}</li>
            ))}
          </ul>
          <p className="mt-5 text-sm text-muted">There is no free trial on this plan. Each tool has its own, so you can <a href="/pricing#per-tool-title" className="text-accent hover:underline">try them one at a time first</a>.</p>
        </section>
      )}
      {open && suite === "agency" && <ReportBrandForm />}
    </div>
  );
}
