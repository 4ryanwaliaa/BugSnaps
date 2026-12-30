"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CalendarClock, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { ApiError, api } from "@/lib/mypentest/api";
import { openSubscriptionCheckout } from "@/lib/mypentest/checkout";
import { isRunning, recheckUntilRunning } from "@/lib/mypentest/subscription-recovery";
import type { ToolCycle, ToolMembership, ToolProduct } from "@/lib/mypentest/types";
import { Notice, buttonClass } from "@/components/mypentest/app/ui";
import { cn } from "@/lib/utils";
import type { Region } from "@/lib/plans";
import { PayPalCardButton } from "./paypal-card-button";
import { CycleChoice, IncludedNotice } from "./plan-parts";
import { day, money, unpaidText } from "./subscription-format";
import { ToolPassOptions } from "./tool-pass-options";

/**
 * The PhishLens Team / EndpointRadar Managed subscription: a 3-day free trial
 * that renews by itself, or BugSnaps Pro / Agency, which cover every tool and
 * have no trial. Paid through Razorpay (₹, India) or PayPal (US$). Both are
 * always offered; the region only decides which one comes first.
 *
 * Every state shown is what the engine read back from the provider; the page
 * never decides on its own that someone has paid. PayPal returns the customer
 * here with ?subscription=paypal&subscription_id=…, confirmed the same way.
 * EndpointRadar also sells one-time passes (tool-pass-options.tsx).
 */

const NAMES: Record<ToolProduct, { plan: string; unlocks: string }> = {
  phishlens: { plan: "PhishLens Team", unlocks: "the shared team inbox" },
  endpointradar: { plan: "EndpointRadar Managed", unlocks: "unlimited PC checks and the managed device workspace" },
  pro: { plan: "BugSnaps Pro", unlocks: "MyPentest, PhishLens Team, EndpointRadar Managed and the full email breach report" },
  agency: { plan: "BugSnaps Agency", unlocks: "every tool, 50 scans a month and reports with your own name" },
};

type Status = { tone: "info" | "ok" | "warn" | "error"; title: string; text: string; recheck?: boolean; manage?: boolean } | null;

export function ToolSubscriptionPanel({
  product,
  region,
  onAccess,
  className,
}: {
  product: ToolProduct;
  region: Region;
  /** Called with whether the paid features are open, whenever that is known. */
  onAccess?: (access: boolean) => void;
  className?: string;
}) {
  const names = NAMES[product];
  const [current, setCurrent] = useState<ToolMembership | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>(null);
  const [choice, setChoice] = useState<"razorpay" | "paypal" | null>(null);
  const [passBusy, setPassBusy] = useState(false);
  const [cycle, setCycle] = useState<ToolCycle>("monthly");
  const handledReturn = useRef(false);

  // A ref, so a new callback from the parent never re-runs the load below.
  const onAccessRef = useRef(onAccess);
  useEffect(() => { onAccessRef.current = onAccess; }, [onAccess]);
  const accept = useCallback((next: ToolMembership) => {
    setCurrent(next);
    onAccessRef.current?.(next.access);
  }, []);

  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);

  /** Says what a plan the provider has just confirmed means for the customer. */
  const welcome = useCallback((next: ToolMembership) => {
    const currency = next.provider === "razorpay" ? "INR" : "USD";
    const amount = next.cycle ? next.prices[next.cycle]?.[currency] : undefined;
    const price = amount ? money(amount, currency) : "";
    setStatus({
      tone: "ok",
      title: next.status === "trialing" ? `Your ${next.trial_days}-day free trial has started` : "Your subscription is active",
      text: next.status === "trialing"
        ? `${names.plan} is open now. ${price} is charged automatically on ${day(next.period_end)} unless you cancel before then.`
        : `${names.plan} is open. It renews on ${day(next.period_end)}.`,
    });
  }, [names.plan]);

  const load = useCallback(async () => {
    try {
      const next = await api.toolSubscription(product);
      accept(next);
      setLoadError(null);
      if (next.status !== "pending") return;
      // A checkout was opened and never confirmed: it may have been approved since.
      try {
        const latest = await api.refreshToolSubscription(product);
        accept(latest);
        if (isRunning(latest)) welcome(latest);
      } catch {
        // Still shown as not started; starting asks the provider again first.
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Couldn't load your plan.");
    }
  }, [accept, product, welcome]);

  useEffect(() => { void load(); }, [load]);

  const fail = useCallback((err: unknown, fallback: string, recheck = false) => {
    const pending = err instanceof ApiError && err.status === 409 && err.data?.code === "not_confirmed";
    const overlaps = err instanceof ApiError && err.data?.code === "cancel_first";
    setStatus({
      tone: pending ? "info" : overlaps ? "warn" : "error",
      title: pending ? "Waiting for the payment provider" : overlaps ? "You already pay for part of this" : fallback,
      manage: overlaps,
      text: err instanceof Error ? err.message : "Please try again in a minute.",
      recheck: recheck || pending,
    });
    const latest = err instanceof ApiError ? (err.data?.membership as ToolMembership | undefined) : undefined;
    if (latest) accept(latest);
  }, [accept]);

  const confirm = useCallback(async (body: Record<string, string>) => {
    setBusy("confirm");
    setStatus({ tone: "info", title: "Confirming your subscription…", text: "Keep this page open for a moment." });
    try {
      const next = await api.confirmToolSubscription(product, body);
      accept(next);
      welcome(next);
    } catch (err) {
      fail(err, "We couldn't confirm the subscription yet", true);
      void recheckUntilRunning(() => api.refreshToolSubscription(product), () => mounted.current).then((next) => {
        if (!next || !mounted.current) return;
        accept(next);
        welcome(next);
      });
    } finally {
      setBusy(null);
    }
  }, [accept, fail, product, welcome]);

  // Back from PayPal's approval page.
  useEffect(() => {
    if (handledReturn.current) return;
    const params = new URLSearchParams(window.location.search);
    const kind = params.get("subscription");
    if (!kind) return;
    handledReturn.current = true;
    const id = params.get("subscription_id");
    const clean = new URL(window.location.href);
    for (const key of ["subscription", "subscription_id", "ba_token", "token"]) clean.searchParams.delete(key);
    window.history.replaceState(null, "", clean.toString());
    if (kind === "paypal" && id) void confirm({ subscription_id: id });
    else if (kind === "cancelled") {
      setStatus({ tone: "info", title: "Subscription not started", text: "You left PayPal before approving. Nothing was charged." });
    }
  }, [confirm]);

  if (!current) {
    return (
      <section className={cn("rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-sm text-zinc-400", className)}>
        {loadError ? (
          <span>{loadError} <button type="button" className="text-accent hover:underline" onClick={() => void load()}>Try again</button></span>
        ) : (
          <span className="inline-flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Checking your {names.plan} plan…</span>
        )}
      </section>
    );
  }

  if (current.included) {
    return <IncludedNotice tool={names.plan} included={current.included} className={className} />;
  }

  const cycles = (Object.keys(current.prices) as ToolCycle[]).filter((c) => current.prices[c]);
  const wantedCycle: ToolCycle = cycles.includes(cycle) ? cycle : "monthly";
  // A yearly plan can be sold in US$ only, when its price in ₹ is too large to renew by itself.
  const sells = (using: "razorpay" | "paypal") =>
    current.available[using] && Boolean(current.prices[wantedCycle]?.[using === "razorpay" ? "INR" : "USD"]);
  const [first, second] = region === "in" ? (["razorpay", "paypal"] as const) : (["paypal", "razorpay"] as const);
  const preferred = sells(first) ? first : sells(second) ? second : null;
  const subscribed = current.provider && ["trialing", "active", "past_due", "canceled"].includes(current.status)
    ? current.provider
    : null;
  const provider = subscribed ?? (choice && sells(choice) ? choice : preferred);
  // Always offered: the region is a guess, and it is wrong for travellers and VPNs.
  const alternative: "razorpay" | "paypal" | null =
    provider === "razorpay" && sells("paypal")
      ? "paypal"
      : provider === "paypal" && sells("razorpay")
      ? "razorpay"
      : null;
  const currency = provider === "razorpay" ? "INR" : "USD";
  const shownCycle: ToolCycle = subscribed && current.cycle ? current.cycle : wantedCycle;
  const unit = shownCycle === "yearly" ? "year" : "month";
  const priceOf = (c: ToolCycle, cur: "INR" | "USD") => {
    const amount = current.prices[c]?.[cur];
    return amount ? money(amount, cur) : "";
  };
  const price = priceOf(shownCycle, currency);
  const live = current.status === "trialing" || current.status === "active";
  const trialOffer = current.trial_eligible;
  const onPass = !live && Boolean(current.pass_until);
  // Access that is still running has to end before a subscription starts.
  const blocked = !live && current.access;
  const locked = busy !== null || passBusy;

  /** A new checkout, or null when an earlier one turns out to be running already. */
  async function prepare(using: "razorpay" | "paypal") {
    // Starting cancels an earlier unconfirmed checkout, so first make sure that one wasn't approved.
    try {
      const latest = await api.refreshToolSubscription(product);
      accept(latest);
      if (isRunning(latest)) {
        welcome(latest);
        return null;
      }
    } catch (err) {
      if (current?.status === "pending") throw err;
    }
    return api.startToolSubscription(product, using, shownCycle);
  }

  /** PayPal's card button asks for the subscription its card form will approve. */
  async function startCard(): Promise<string> {
    setBusy("card");
    setStatus(null);
    let checkout;
    try {
      checkout = await prepare("paypal");
    } catch (err) {
      fail(err, "The subscription couldn't start");
      throw err;
    } finally {
      // The form is the customer's now; the other ways to pay stay open to them.
      setBusy((b) => (b === "card" ? null : b));
    }
    if (!checkout) throw new Error("This plan is already running.");
    return checkout.subscription_id;
  }

  async function start(using: "razorpay" | "paypal" | null = provider) {
    if (!using) return;
    setChoice(using);
    setBusy("start");
    setStatus(null);
    try {
      const checkout = await prepare(using);
      if (!checkout) return;
      if (checkout.provider === "paypal") {
        window.location.assign(checkout.approve_url);
        return;
      }
      const charged = money(checkout.amount, checkout.currency);
      const per = checkout.cycle === "yearly" ? "year" : "month";
      const description = checkout.trial ? `${checkout.trial_days}-day free trial, then ${charged}/${per}` : `${charged}/${per}`;
      const outcome = await openSubscriptionCheckout(checkout, description, `${names.plan} by BugSnaps`);
      if (outcome.kind === "approved") {
        await confirm({ ...outcome.payment });
      } else if (outcome.kind === "dismissed") {
        setStatus({
          tone: outcome.lastError ? "warn" : "info",
          title: outcome.lastError ? "The authorisation didn't go through" : "Subscription not started",
          text: outcome.lastError ? `${outcome.lastError} Nothing was charged.` : "You closed the window before approving. Nothing was charged.",
        });
      } else {
        setStatus({ tone: "error", title: "Checkout couldn't open", text: outcome.message });
      }
    } catch (err) {
      fail(err, "The subscription couldn't start");
    } finally {
      setBusy((b) => (b === "start" ? null : b));
    }
  }

  async function cancel() {
    const message = current?.status === "trialing"
      ? `Cancel your free trial? You won't be charged ${price}. ${names.plan} stays open until ${day(current.period_end)}.`
      : `Cancel your subscription? You won't be charged again${current?.access ? `, and ${names.plan} stays open until ${day(current.period_end)}` : ""}.`;
    if (!window.confirm(message)) return;
    setBusy("cancel");
    try {
      const next = await api.cancelToolSubscription(product);
      accept(next);
      setStatus({ tone: "ok", title: "Cancelled", text: `You won't be charged again.${next.access ? ` Access continues until ${day(next.period_end)}.` : ""}` });
    } catch (err) {
      fail(err, "Cancelling didn't go through");
    } finally {
      setBusy(null);
    }
  }

  async function refresh() {
    setBusy("refresh");
    try {
      const next = await api.refreshToolSubscription(product);
      accept(next);
      if (isRunning(next)) welcome(next);
      else if (next.status === "pending") {
        setStatus({ tone: "info", title: "Not approved yet", text: "The payment provider doesn't show an approval. If you did approve it, wait a minute and check again.", recheck: true });
      } else setStatus(next.status === "past_due" && !next.access ? { tone: "info", title: "Not paid yet", text: "We checked just now. The payment hasn't gone through yet.", recheck: true } : null);
    } catch (err) {
      fail(err, "Couldn't check the subscription", true);
    } finally {
      setBusy(null);
    }
  }

  return (
    <section aria-label={`${names.plan} plan`} className={cn("rounded-2xl border border-accent/30 bg-primary/[0.12] p-5 sm:p-6", className)}>
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div className="max-w-xl">
          <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {names.plan}
          </p>
          <h2 className="mt-2 text-xl font-semibold tracking-tight">
            {current.status === "trialing"
              ? "Your free trial is running"
              : current.status === "active"
              ? "Your subscription is active"
              : onPass
              ? "Your pass is active"
              : current.status === "past_due"
              ? "Payment needed"
              : trialOffer
              ? `Start your ${current.trial_days}-day free trial`
              : `${price} a ${unit}`}
          </h2>
          <p className="mt-2 text-[14.5px] leading-relaxed text-muted">
            {current.status === "trialing" && <>Trial ends on <strong className="text-foreground">{day(current.period_end)}</strong>. That day {price} is charged automatically, then every {unit}, until you cancel.</>}
            {current.status === "active" && <>Renews on <strong className="text-foreground">{day(current.period_end)}</strong> at {price}.</>}
            {onPass && <>Open until <strong className="text-foreground">{day(current.pass_until)}</strong>. It ends by itself and nothing renews. You can subscribe after that day, or add more days below.</>}
            {!onPass && current.status === "canceled" && <>Cancelled. You won&apos;t be charged again{current.access && current.period_end ? <>, and access continues until <strong className="text-foreground">{day(current.period_end)}</strong></> : null}.</>}
            {!onPass && current.status === "past_due" && unpaidText(current)}
            {!onPass && (current.status === "none" || current.status === "pending") && (trialOffer
              ? <>Try {names.unlocks} free for {current.trial_days} days. Then {price} a {unit}, charged automatically until you cancel.</>
              : <>{names.plan} opens {names.unlocks}. {price} today, then every {unit} until you cancel.</>)}
          </p>
          {!live && !onPass && current.status !== "canceled" && current.status !== "past_due" && (
            <ul className="mt-3 space-y-1.5 text-[13.5px] text-muted">
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-success" aria-hidden="true" />{trialOffer ? `Nothing is charged today. ${price} is charged on day ${current.trial_days}.` : `${price} today, then every ${unit}.`}</li>
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-success" aria-hidden="true" />Cancel anytime{trialOffer ? ". Cancel during the trial and you're never charged" : ""}.</li>
              <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-success" aria-hidden="true" />{provider === "paypal" ? "Approved with your PayPal account, or with a card where PayPal offers it." : "Approved with UPI Autopay or your card. Razorpay may hold a small refundable amount to check the mandate."}</li>
            </ul>
          )}
        </div>

        <div className="w-full space-y-2.5 sm:w-64">
          {!live && !onPass && !subscribed && cycles.length > 1 && (
            <CycleChoice cycles={cycles} value={shownCycle} onChange={setCycle} disabled={locked}
              priceOf={(c) => priceOf(c, currency) || priceOf(c, "USD")} />
          )}
          {!live && !onPass && !subscribed && region === "in" && shownCycle === "yearly" && !current.prices.yearly?.INR && (
            <p className="text-center text-[12.5px] text-muted">Yearly is in US$ through PayPal. Indian banks don&apos;t renew a payment this large by themselves. Choose monthly to pay in ₹.</p>
          )}
          {live ? (
            <button type="button" onClick={() => void cancel()} disabled={locked} className={cn(buttonClass.secondary, "w-full")}>
              {busy === "cancel" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
              {current.status === "trialing" ? "Cancel trial" : "Cancel subscription"}
            </button>
          ) : onPass ? null : current.status === "past_due" ? (
            <>
              <button type="button" onClick={() => void refresh()} disabled={locked} className={cn(buttonClass.primary, "w-full")}>
                {busy === "refresh" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
                Check payment again
              </button>
              <button type="button" onClick={() => void cancel()} disabled={locked} className={cn(buttonClass.secondary, "w-full")}>
                {busy === "cancel" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
                Cancel subscription
              </button>
            </>
          ) : (
            <button type="button" onClick={() => void start()} disabled={locked || !provider || blocked} className={cn(buttonClass.primary, "w-full")}>
              {busy === "start" || busy === "confirm" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
              {trialOffer ? "Start free trial" : `Subscribe · ${price}/${unit === "year" ? "yr" : "mo"}`}
              {provider === "paypal" ? " with PayPal" : ""}
            </button>
          )}
          {!live && !blocked && current.status !== "past_due" && provider === "paypal" && current.paypal_client_id && (
            // Keyed by period: an open card form belongs to the price it was opened for.
            <PayPalCardButton
              key={shownCycle}
              clientId={current.paypal_client_id}
              indiaOption={alternative === "razorpay"}
              disabled={locked}
              createSubscription={startCard}
              onApprove={(id) => void confirm({ subscription_id: id })}
              onCancel={() => setStatus({ tone: "info", title: "Subscription not started", text: "You closed the card form before finishing. Nothing was charged." })}
              onError={() => setStatus({ tone: "warn", title: "The card form stopped", text: "Nothing has started. Try again, or use the PayPal button.", recheck: true })}
            />
          )}
          {!live && !onPass && current.status !== "past_due" && alternative && (
            <button type="button" onClick={() => void start(alternative)} disabled={locked || blocked} className={cn(buttonClass.secondary, "w-full")}>
              {alternative === "paypal"
                ? `Use PayPal · ${priceOf(shownCycle, "USD")}`
                : `In India? UPI or card · ${priceOf(shownCycle, "INR")}`}
            </button>
          )}
          {!onPass && (
            <p className="text-center text-[12.5px] text-muted-2">
              {provider === "razorpay" ? "Razorpay · ₹ · UPI Autopay or card" : provider === "paypal" ? "PayPal · US$" : "Payments are unavailable right now"}
            </p>
          )}
          {live && (
            <p className="flex items-center justify-center gap-1.5 text-center text-[12.5px] text-muted-2">
              <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
              {current.status === "trialing" ? "First charge" : "Next charge"}: {day(current.period_end)}
            </p>
          )}
        </div>
      </div>
      {status && (
        <Notice tone={status.tone} title={status.title} className="mt-5">
          {status.text}
          {status.recheck && busy === null && (
            <button type="button" onClick={() => void refresh()} className="ml-2 text-accent hover:underline">Check again</button>
          )}
          {status.manage && (
            <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              <a href="/mypentest/app/billing" className="text-accent hover:underline">MyPentest plan</a>
              <a href="/phishing-detector/team" className="text-accent hover:underline">PhishLens plan</a>
              <a href="/endpointradar/managed" className="text-accent hover:underline">EndpointRadar plan</a>
            </span>
          )}
        </Notice>
      )}
      <ToolPassOptions
        product={product}
        planName={names.plan}
        membership={current}
        provider={provider}
        disabled={busy !== null}
        onMembership={accept}
        onBusy={setPassBusy}
      />
    </section>
  );
}
