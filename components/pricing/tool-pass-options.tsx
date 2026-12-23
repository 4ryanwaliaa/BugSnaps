"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { ApiError, api } from "@/lib/mypentest/api";
import { openOrderCheckout } from "@/lib/mypentest/checkout";
import { recheckUntilRunning } from "@/lib/mypentest/subscription-recovery";
import type { ToolMembership, ToolPass, ToolProduct } from "@/lib/mypentest/types";
import { Notice, buttonClass } from "@/components/mypentest/app/ui";
import { cn } from "@/lib/utils";
import { day, money } from "./subscription-format";

/**
 * One-time passes for a tool: pay once for some days, nothing renews.
 *
 * PayPal's page opens on card payment and comes back here with
 * ?pass=paypal&token=<order>; Razorpay pays in a window on this page. Either
 * way the engine checks with the provider before anything opens. The order is
 * remembered in this browser until then, so a closed tab or a slow answer
 * never loses a payment.
 */

const KEEP_ORDER_MS = 24 * 3_600_000;
const PAYPAL_ORDER = /^[A-Z0-9]{10,36}$/;

type Status = { tone: "info" | "ok" | "warn" | "error"; title: string; text: string; order?: string } | null;

const storageKey = (product: ToolProduct) => `bugsnaps-pass-${product}`;

function remember(product: ToolProduct, order: string | null) {
  try {
    if (order) localStorage.setItem(storageKey(product), JSON.stringify({ order, at: Date.now() }));
    else localStorage.removeItem(storageKey(product));
  } catch {
    // Private windows may refuse storage; PayPal's return link still carries the order.
  }
}

function remembered(product: ToolProduct): string | null {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey(product)) ?? "null") as { order?: unknown; at?: unknown } | null;
    if (saved && typeof saved.order === "string" && typeof saved.at === "number" && Date.now() - saved.at < KEEP_ORDER_MS) return saved.order;
  } catch {
    // Unreadable: treat it as nothing saved.
  }
  return null;
}

const codeOf = (err: unknown) => (err instanceof ApiError ? err.data?.code : undefined);

export function ToolPassOptions({ product, planName, membership, provider, disabled, onMembership, onBusy }: {
  product: ToolProduct;
  planName: string;
  membership: ToolMembership;
  /** The payment method the plan above is showing. */
  provider: "razorpay" | "paypal" | null;
  disabled: boolean;
  onMembership: (next: ToolMembership) => void;
  onBusy: (busy: boolean) => void;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>(null);
  const [choice, setChoice] = useState<"razorpay" | "paypal" | null>(null);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const callbacks = useRef({ onMembership, onBusy });
  useEffect(() => { callbacks.current = { onMembership, onBusy }; });
  useEffect(() => { callbacks.current.onBusy(busy !== null); }, [busy]);

  const opened = useCallback((next: ToolMembership) => {
    remember(product, null);
    callbacks.current.onMembership(next);
    setStatus({ tone: "ok", title: "Paid. Your pass is active", text: `${planName} is open until ${day(next.pass_until ?? next.period_end)}. It ends by itself, so there's nothing to cancel.` });
  }, [planName, product]);

  const confirm = useCallback(async (order: string, proof: Record<string, string> = {}) => {
    setBusy("confirm");
    setStatus({ tone: "info", title: "Checking your payment…", text: "Keep this page open for a moment." });
    try {
      opened(await api.confirmToolPass(product, { order_id: order, ...proof }));
    } catch (err) {
      const text = err instanceof Error ? err.message : "Please try again in a minute.";
      const refused = codeOf(err) === "not_paid";
      const foreign = err instanceof ApiError && err.status === 400;
      // PayPal takes the money only when we confirm, so "not paid" there is
      // final. A UPI payment can still arrive, so that order is kept.
      if (foreign || (refused && PAYPAL_ORDER.test(order))) {
        remember(product, null);
        setStatus({ tone: "error", title: "The payment didn't go through", text });
        return;
      }
      setStatus({ tone: "warn", title: "Payment not confirmed yet", text, order });
      void recheckUntilRunning(() => api.confirmToolPass(product, { order_id: order, ...proof }), () => mounted.current, undefined, () => true)
        .then((next) => { if (next && mounted.current) opened(next); });
    } finally {
      setBusy(null);
    }
  }, [opened, product]);

  // Back from PayPal's page, or back after closing this one before the answer came.
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const url = new URL(window.location.href);
    const kind = url.searchParams.get("pass");
    const token = url.searchParams.get("token");
    if (kind) {
      for (const key of ["pass", "token", "PayerID"]) url.searchParams.delete(key);
      window.history.replaceState(null, "", url.toString());
    }
    if (kind === "paypal" && token && PAYPAL_ORDER.test(token)) {
      void confirm(token);
      return;
    }
    if (kind === "cancelled") {
      remember(product, null);
      setStatus({ tone: "info", title: "Pass not bought", text: "You left PayPal before paying. Nothing was charged." });
      return;
    }
    const order = remembered(product);
    if (!order) return;
    api.confirmToolPass(product, { order_id: order }).then(
      (next) => { if (mounted.current) opened(next); },
      (err) => { if (err instanceof ApiError && err.status === 400) remember(product, null); },
    );
  }, [confirm, opened, product]);

  const passes = (Object.entries(membership.passes ?? {}) as [ToolPass, { days: number; INR: number; USD: number }][])
    .sort((a, b) => a[1].days - b[1].days);
  const using = choice && membership.available[choice] ? choice : provider;
  const currency = using === "razorpay" ? "INR" : "USD";
  const other = using === "razorpay" ? "paypal" : "razorpay";

  async function buy(pass: ToolPass, closeUnpaid = false) {
    if (!using) return;
    if (!closeUnpaid && membership.status === "past_due") {
      if (!agreesToClose()) return;
      closeUnpaid = true;
    }
    setBusy(pass);
    setStatus(null);
    try {
      const order = await api.startToolPass(product, pass, using, closeUnpaid);
      remember(product, order.order_id);
      if (order.provider === "paypal") {
        window.location.assign(order.approve_url);
        return;
      }
      const outcome = await openOrderCheckout({ ...order, name: `${planName} by BugSnaps`, description: `${order.days} days, one payment, no renewal` });
      if (outcome.kind === "paid") {
        await confirm(order.order_id, { razorpay_payment_id: outcome.payment.razorpay_payment_id, razorpay_signature: outcome.payment.razorpay_signature });
      } else if (outcome.kind === "dismissed") {
        setStatus({
          tone: outcome.lastError ? "warn" : "info",
          title: outcome.lastError ? "The payment didn't go through" : "Pass not bought",
          text: `${outcome.lastError ?? "You closed the payment window."} If money did leave your account, don't pay again: check here.`,
          order: order.order_id,
        });
      } else {
        setStatus({ tone: "error", title: "Checkout couldn't open", text: outcome.message });
      }
    } catch (err) {
      if (codeOf(err) === "unpaid_subscription" && !closeUnpaid) {
        if (agreesToClose()) return void buy(pass, true);
        return;
      }
      setStatus({ tone: "error", title: "The pass couldn't start", text: err instanceof Error ? err.message : "Please try again in a minute." });
      const latest = err instanceof ApiError ? (err.data?.membership as ToolMembership | undefined) : undefined;
      if (latest) callbacks.current.onMembership(latest);
    } finally {
      setBusy((current) => (current === pass ? null : current));
    }
  }

  function agreesToClose() {
    return window.confirm(`Your last ${planName} payment didn't go through. Close that subscription and pay once instead? The old subscription won't be charged again.`);
  }

  const offered = passes.length > 0 && using !== null && !membership.renews;
  if (!offered && !status) return null;
  return (
    <div className="mt-5 border-t border-white/10 pt-5">
      {offered && (
        <>
          <h3 className="text-[15px] font-semibold">{membership.pass_until ? "Add more days" : "Or pay once. No renewal."}</h3>
          <p className="mt-1 text-[13.5px] leading-relaxed text-muted">
            {membership.access ? "The days are added to the end of the time you already have." : `Everything in ${planName} for a set number of days. Charged once, today. It ends by itself.`}
          </p>
          <div className="mt-3 grid gap-2.5 sm:flex sm:flex-wrap">
            {passes.map(([pass, offer]) => (
              <button key={pass} type="button" onClick={() => void buy(pass)} disabled={disabled || busy !== null} className={cn(buttonClass.secondary, "justify-center")}>
                {busy === pass ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
                {offer.days} days · {money(offer[currency], currency)}
              </button>
            ))}
          </div>
          <p className="mt-2.5 text-[12.5px] leading-relaxed text-muted-2">
            {using === "paypal"
              ? "PayPal opens next. Choose debit or credit card there to pay without an account. PayPal decides when it offers that."
              : "Razorpay opens next: UPI, card or netbanking."}
            {membership.available[other] && (
              <>
                {" "}
                <button type="button" onClick={() => setChoice(other)} disabled={busy !== null} className="text-accent hover:underline">
                  {other === "razorpay" ? "In India? Pay in ₹" : "Pay in US$ with PayPal"}
                </button>
              </>
            )}
          </p>
        </>
      )}
      {status && (
        <Notice tone={status.tone} title={status.title} className={cn(offered && "mt-4")}>
          {status.text}
          {status.order && busy === null && (
            <button type="button" onClick={() => void confirm(status.order!)} className="ml-2 text-accent hover:underline">Check again</button>
          )}
        </Notice>
      )}
    </div>
  );
}
