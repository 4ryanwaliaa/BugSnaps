"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { ADSENSE_CLIENT, ADSENSE_SLOTS, type AdSlotPlacement } from "@/lib/adsense";
import { COOKIE_CONSENT_CHANGE_EVENT, readCookieConsent } from "@/lib/cookie-consent";

type AdsQueue = unknown[] & { requestNonPersonalizedAds?: 0 | 1 };
type AdsWindow = Window & { adsbygoogle?: AdsQueue };

const SCRIPT_ID = "bugsnaps-adsense";

/** Personalized ads only with "Allow all"; otherwise Google serves non-personalized ads. */
function applyConsent() {
  const ads = ((window as AdsWindow).adsbygoogle ??= [] as AdsQueue);
  ads.requestNonPersonalizedAds = readCookieConsent() === "all" ? 0 : 1;
  return ads;
}

function loadScript() {
  if (document.getElementById(SCRIPT_ID)) return;
  const script = document.createElement("script");
  script.id = SCRIPT_ID;
  script.async = true;
  script.crossOrigin = "anonymous";
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`;
  script.onerror = () => { document.documentElement.dataset.adsBlocked = ""; };
  document.head.appendChild(script);
}

/**
 * One responsive AdSense display unit, labelled "Advertisement" and kept
 * apart from the tool so it is never mistaken for a result or a button.
 * Renders nothing until the matching ad unit ID is configured.
 */
export function AdSlot({ placement, className = "" }: { placement: AdSlotPlacement; className?: string }) {
  const slot = ADSENSE_SLOTS[placement];
  const pathname = usePathname();
  const ins = useRef<HTMLModElement>(null);

  useEffect(() => {
    window.addEventListener(COOKIE_CONSENT_CHANGE_EVENT, applyConsent);
    return () => window.removeEventListener(COOKIE_CONSENT_CHANGE_EVENT, applyConsent);
  }, []);

  useEffect(() => {
    const el = ins.current;
    // Strict Mode and client navigation can run this twice for one element;
    // AdSense marks an element it has filled with data-adsbygoogle-status.
    if (!slot || !el || el.dataset.adsbygoogleStatus || el.dataset.requested) return;

    let cancelled = false;
    let triggered = false;
    let observer: IntersectionObserver | undefined;
    let timerId: number | undefined;
    let idleId: number | undefined;

    const triggerAd = () => {
      if (cancelled || triggered) return;
      const node = ins.current;
      if (!node || node.dataset.adsbygoogleStatus || node.dataset.requested) return;
      triggered = true;
      cleanup();
      node.dataset.requested = "true";
      const ads = applyConsent();
      loadScript();
      try {
        ads.push({});
      } catch {
        // A blocked script collapses the space (see loadScript).
      }
    };

    const startObserverAndIdleFallback = () => {
      if (cancelled || triggered) return;
      if (typeof IntersectionObserver !== "undefined" && ins.current) {
        observer = new IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
              triggerAd();
            }
          },
          { rootMargin: "250px" },
        );
        observer.observe(ins.current);
      }
      if (typeof window.requestIdleCallback === "function") {
        idleId = window.requestIdleCallback(() => triggerAd(), { timeout: 2500 });
      } else {
        timerId = window.setTimeout(triggerAd, 2500);
      }
    };

    const onLoad = () => startObserverAndIdleFallback();

    function cleanup() {
      observer?.disconnect();
      if (timerId !== undefined) window.clearTimeout(timerId);
      if (idleId !== undefined && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      window.removeEventListener("load", onLoad);
      window.removeEventListener("pointerdown", triggerAd);
      window.removeEventListener("keydown", triggerAd);
      window.removeEventListener("touchstart", triggerAd);
      window.removeEventListener("scroll", triggerAd);
    }

    window.addEventListener("pointerdown", triggerAd, { passive: true, once: true });
    window.addEventListener("keydown", triggerAd, { passive: true, once: true });
    window.addEventListener("touchstart", triggerAd, { passive: true, once: true });
    window.addEventListener("scroll", triggerAd, { passive: true, once: true });

    if (document.readyState === "complete") {
      startObserverAndIdleFallback();
    } else {
      window.addEventListener("load", onLoad, { once: true });
    }

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [slot, pathname]);

  if (!slot) return null;

  return (
    <aside aria-label="Advertisement" className={`ad-slot mx-auto w-full max-w-5xl px-5 sm:px-8 lg:px-10 ${className}`}>
      <p className="mb-2 text-center font-mono text-[10px] uppercase tracking-[.2em] text-zinc-500">Advertisement</p>
      <div className="min-h-[100px] overflow-hidden rounded-2xl border border-white/[.06] bg-white/[.015] sm:min-h-[120px]">
        <ins
          key={pathname}
          ref={ins}
          className="adsbygoogle block"
          style={{ display: "block" }}
          data-ad-client={ADSENSE_CLIENT}
          data-ad-slot={slot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
}
