"use client";

import { useEffect, useState } from "react";
import Link from "@/components/site/content-link";
import { CYBER_MONDAY_SALE, LAUNCH_OFFER, SALE_PERCENT_OFF, monthlyLabels, saleActive } from "@/lib/plans";
import { cn } from "@/lib/utils";

/*
 * Sale copy for statically built pages (the homepage). What a static page was
 * built with can be days old, so these read the clock in the browser after
 * mounting: the pill shows only while the Cyber Monday sale runs, and the
 * offer text always carries the price a new subscription costs right now.
 */

function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

export function CyberMondayPill({ className }: { className?: string }) {
  const mounted = useMounted();
  if (!mounted || !saleActive()) return null;
  const { inr, usd } = monthlyLabels();
  return (
    <Link
      href="/pricing"
      className={cn(
        "inline-flex max-w-full flex-wrap items-center gap-x-1.5 rounded-full border border-coral/40 bg-coral/10 px-3 py-1 text-[12.5px] font-medium text-coral transition-colors hover:border-coral/70",
        className,
      )}
    >
      <span>{CYBER_MONDAY_SALE.name}: {SALE_PERCENT_OFF}% off MyPentest Monthly</span>
      <span className="text-coral/80">· {inr} / {usd} a month until {CYBER_MONDAY_SALE.endsLabel}</span>
    </Link>
  );
}

export function LaunchOfferText() {
  const [text, setText] = useState(LAUNCH_OFFER.detail);
  useEffect(() => setText(LAUNCH_OFFER.detail), []);
  return <>{text}</>;
}
