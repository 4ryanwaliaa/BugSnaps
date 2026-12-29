"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/*
 * PayPal's own "Debit or Credit Card" button for a subscription: the customer
 * types a card on this page, without a PayPal account. PayPal decides, per
 * visitor and country, whether to offer it, so it appears only once PayPal
 * says it can, and always beside the normal PayPal button, never instead of it.
 *
 * The card goes straight to PayPal; this page never sees it. The subscription
 * is created by the engine, and an approval here is still read back from
 * PayPal by the engine before anything opens.
 */

interface CardButtons {
  isEligible(): boolean;
  render(container: HTMLElement): Promise<void>;
  close(): Promise<void>;
}

interface SubscriptionSdk {
  FUNDING: { CARD: string };
  Buttons(options: {
    fundingSource: string;
    style: { layout: "vertical"; color: "black"; shape: "rect"; height: number };
    onClick(data: unknown, actions: { resolve(): unknown; reject(): unknown }): unknown;
    createSubscription(): Promise<string>;
    onApprove(data: { subscriptionID?: string | null }): void;
    onCancel(): void;
    onError(error: unknown): void;
  }): CardButtons;
}

declare global {
  interface Window {
    BugSnapsPayPalPlans?: SubscriptionSdk;
  }
}

/** PayPal usually answers in a few seconds; slow phones need longer. Nothing shows until it does. */
const PATIENCE_MS = 30_000;

let loading: { clientId: string; promise: Promise<SubscriptionSdk> } | null = null;

/** Its own namespace: the one-time checkout loads the same SDK with other settings. */
function loadSdk(clientId: string): Promise<SubscriptionSdk> {
  if (loading?.clientId === clientId) return loading.promise;
  if (loading) return Promise.reject(new Error("PayPal settings changed."));
  const promise = new Promise<SubscriptionSdk>((resolve, reject) => {
    const src = new URL("https://www.paypal.com/sdk/js");
    src.search = new URLSearchParams({
      "client-id": clientId, components: "buttons,funding-eligibility", currency: "USD", vault: "true", intent: "subscription",
    }).toString();
    const script = document.createElement("script");
    script.src = src.href;
    script.async = true;
    script.dataset.namespace = "BugSnapsPayPalPlans";
    const fail = () => { script.remove(); reject(new Error("PayPal didn't load.")); };
    script.onerror = fail;
    script.onload = () => (window.BugSnapsPayPalPlans ? resolve(window.BugSnapsPayPalPlans) : fail());
    document.body.appendChild(script);
  }).catch((error) => {
    loading = null; // the next visit to the panel tries again
    throw error;
  });
  loading = { clientId, promise };
  return promise;
}

export function PayPalCardButton({ clientId, disabled, indiaOption, createSubscription, onApprove, onCancel, onError }: {
  clientId: string;
  disabled: boolean;
  /** The panel also shows the Razorpay button under this one. */
  indiaOption: boolean;
  /** Has the engine create the subscription and gives its id. It reports its own failures. */
  createSubscription: () => Promise<string>;
  onApprove: (subscriptionId: string) => void;
  onCancel: () => void;
  onError: () => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const callbacks = useRef({ disabled, createSubscription, onApprove, onCancel, onError });
  callbacks.current = { disabled, createSubscription, onApprove, onCancel, onError };
  const [phase, setPhase] = useState<"loading" | "ready" | "off">("loading");

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    let live = true;
    let buttons: CardButtons | null = null;
    let created = "";
    let reported = false;
    const finish = (next: "ready" | "off") => {
      if (!live) return;
      clearTimeout(timer);
      setPhase(next);
    };
    const giveUp = () => { finish("off"); live = false; };
    const timer = setTimeout(giveUp, PATIENCE_MS);
    setPhase("loading");
    loadSdk(clientId).then(async (sdk) => {
      if (!live) return;
      buttons = sdk.Buttons({
        fundingSource: sdk.FUNDING.CARD,
        style: { layout: "vertical", color: "black", shape: "rect", height: 44 },
        onClick: (_data, actions) => {
          reported = false;
          return live && !callbacks.current.disabled ? actions.resolve() : actions.reject();
        },
        createSubscription: async () => {
          try {
            if (!live) throw new Error("This checkout was closed.");
            created = await callbacks.current.createSubscription();
            return created;
          } catch (error) {
            reported = true; // PayPal passes it on to onError; the panel has already said why
            throw error;
          }
        },
        onApprove: (data) => { if (live) callbacks.current.onApprove(data.subscriptionID || created); },
        onCancel: () => { if (live) callbacks.current.onCancel(); },
        onError: () => { if (live && !reported) callbacks.current.onError(); },
      });
      if (!buttons.isEligible()) return giveUp();
      await buttons.render(element);
      finish("ready");
    }).catch(giveUp);
    return () => {
      live = false;
      clearTimeout(timer);
      if (buttons) void buttons.close().catch(() => {});
    };
  }, [clientId]);

  // Say so, instead of leaving someone who came to pay by card with nothing.
  if (phase === "off") {
    return (
      <p className="text-center text-[12.5px] leading-relaxed text-muted-2">
        PayPal isn&apos;t offering its card form here right now. The PayPal button above still works, and many
        countries can pay by card there.{indiaOption && " In India, you can also pay by card or UPI below."}
      </p>
    );
  }
  // PayPal measures the box while it draws, so it keeps its width while hidden.
  return (
    <div className={cn(phase === "loading" && "h-0 overflow-hidden")} aria-hidden={phase === "loading"} inert={phase === "loading"}>
      <p className="mb-2 text-center text-[12.5px] text-muted-2">or use a debit or credit card here</p>
      {/* PayPal's card form has dark text on no background of its own. */}
      <div ref={container} className="relative z-0 overflow-hidden rounded-xl bg-white px-3 pb-1 pt-3" />
    </div>
  );
}
