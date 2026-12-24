"use client";

import { useEffect, useRef } from "react";
import { trackEvent } from "@/lib/analytics";
import { usePathname } from "next/navigation";
import { COOKIE_CONSENT_CHANGE_EVENT, COOKIE_CONSENT_KEY, PRIVATE_PATH_RE, readCookieConsent } from "@/lib/cookie-consent";

type Gtag = (...args: unknown[]) => void;
type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: Gtag;
} & Partial<Record<`ga-disable-${string}`, boolean>>;

const SCRIPT_ID = "bugsnaps-google-analytics";
const deniedConsent = {
  analytics_storage: "denied",
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
};
// "Allow all" covers analytics and AdSense personalized ads on the tool pages.
// GA itself still has Signals and ad personalization turned off below.
const grantedConsent = {
  analytics_storage: "granted",
  ad_storage: "granted",
  ad_user_data: "granted",
  ad_personalization: "granted",
};

function isPublicPath(path: string, pages?: Record<string, string>) {
  if (pages) return Object.hasOwn(pages, path);
  return path.startsWith("/") && !PRIVATE_PATH_RE.test(path);
}

function isNoindexDocument() {
  if (typeof document === "undefined") return false;
  const metas = document.querySelectorAll<HTMLMetaElement>('meta[name="robots"], meta[name="googlebot"]');
  return Array.from(metas).some((m) => /\bnoindex\b/i.test(m.content || ""));
}

function clearAnalyticsCookies() {
  const names = document.cookie.split(";").map((cookie) => cookie.trim().split("=")[0])
    .filter((name) => name === "_ga" || name.startsWith("_ga_"));
  const host = window.location.hostname.split(".");
  const domains = ["", ...host.flatMap((_, index) => {
    const domain = host.slice(index).join(".");
    return host.length - index >= 2 ? [domain, `.${domain}`] : [];
  })];
  for (const name of names) {
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax${domain ? `; Domain=${domain}` : ""}`;
    }
  }
}

function publicReferrer(origin: string, pages?: Record<string, string>) {
  try {
    const referrer = new URL(document.referrer);
    if (!/^https?:$/.test(referrer.protocol)) return "";
    // External traffic sources need only their origin. Private/internal paths
    // and every query string or fragment stay out of analytics.
    return referrer.origin === origin
      ? (isPublicPath(referrer.pathname, pages) ? `${origin}${referrer.pathname}` : "")
      : `${referrer.origin}/`;
  } catch {
    return "";
  }
}

// Fixed labels on our own links from MyOSINT and MyRecon: which site, and which
// link on it. This is the only part of any query string that may reach analytics.
// The privacy page names them, so change both together.
const ARRIVAL_LABELS: Record<string, readonly string[]> = {
  utm_source: ["myosint", "myrecon"],
  utm_medium: ["referral"],
  utm_campaign: ["domain_lookup_result", "footer"],
};

/** All three labels, each exactly as listed and given once, or nothing at all. */
function arrivalLabels(search: string) {
  const query = new URLSearchParams(search);
  const labels: string[] = [];
  for (const [name, allowed] of Object.entries(ARRIVAL_LABELS)) {
    const given = query.getAll(name);
    const label = given.length === 1 ? allowed.find((value) => value === given[0]) : undefined;
    if (!label) return "";
    labels.push(`${name}=${label}`);
  }
  return `?${labels.join("&")}`;
}

/** Basic consent mode: do not even load Google's tag before explicit opt-in. */
export function GoogleAnalytics({ measurementId, pages, origin }: {
  measurementId: string;
  pages?: Record<string, string>;
  origin: string;
}) {
  const pathname = usePathname();
  const configured = useRef(false);
  const enabled = useRef(false);
  const lastPage = useRef<string | null>(null);
  // Held in memory until the landing page view is sent or the visitor moves on.
  const arrival = useRef<{ path: string | null; labels: string } | null>(null);
  const synchronize = useRef<(() => void) | null>(null);

  useEffect(() => {
    const analytics = window as unknown as AnalyticsWindow;
    const disableKey = `ga-disable-${measurementId}` as const;
    arrival.current ??= { path: pathname, labels: arrivalLabels(window.location.search) };
    if (arrival.current.path !== pathname) arrival.current.labels = "";

    function sync() {
      const consent = readCookieConsent();
      const publicPage = window.location.hostname === new URL(origin).hostname
        && pathname !== null && isPublicPath(pathname, pages) && !isNoindexDocument();
      if (consent !== "all" || !publicPage) {
        // Set the kill switch synchronously before queuing a consent update.
        analytics[disableKey] = true;
        if (enabled.current) analytics.gtag?.("consent", "update", deniedConsent);
        enabled.current = false;
        lastPage.current = null;
        if (consent !== "all") clearAnalyticsCookies();
        return;
      }

      analytics[disableKey] = false;
      const location = `${origin}${pathname}`;
      const page = {
        page_location: location,
        page_title: pages?.[pathname] || document.title || pathname,
        page_referrer: lastPage.current ?? publicReferrer(origin, pages),
      };

      if (!configured.current) {
        analytics.dataLayer ??= [];
        analytics.gtag ??= function () { analytics.dataLayer!.push(arguments); };
        analytics.gtag("consent", "default", deniedConsent);
        analytics.gtag("js", new Date());
        analytics.gtag("set", { ...page, ads_data_redaction: true, url_passthrough: false });
        analytics.gtag("consent", "update", grantedConsent);
        analytics.gtag("config", measurementId, {
          ...page,
          send_page_view: false,
          allow_google_signals: false,
          allow_ad_personalization_signals: false,
          cookie_path: "/",
        });
        configured.current = true;
        enabled.current = true;

        const script = document.createElement("script");
        script.id = SCRIPT_ID;
        script.async = true;
        script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
        script.addEventListener("load", () => {
          script.dataset.loaded = "true";
          synchronize.current?.();
        }, { once: true });
        document.head.appendChild(script);
      } else if (!enabled.current) {
        analytics.gtag?.("consent", "update", grantedConsent);
        enabled.current = true;
      }

      if (lastPage.current === location) return;
      analytics.gtag?.("set", page);
      // A delayed tag load uses the current path and choice, never an old view
      // queued before navigation or withdrawal. Strict Mode/repeated consent
      // events also cannot count the same consecutive view twice.
      if (document.getElementById(SCRIPT_ID)?.dataset.loaded !== "true") return;
      // The labels go on this one event. In "set", "config" or lastPage they would
      // follow the visitor onto later events and pages.
      const labels = arrival.current?.labels ?? "";
      analytics.gtag?.("event", "page_view", { ...page, page_location: `${location}${labels}`, send_to: measurementId });
      if (arrival.current) arrival.current.labels = "";
      lastPage.current = location;
    }

    // Only the six explicitly priced public offers. Workspace links and
    // arbitrary URLs are excluded. A click never signals a trial or purchase.
    function countPlanLink(event: MouseEvent) {
      if (!enabled.current || !event.isTrusted || event.defaultPrevented || !(event.target instanceof Element)) return;
      if (lastPage.current !== origin + window.location.pathname || isNoindexDocument()) return;
      const link = event.target.closest("a");
      const href = link?.getAttribute("href");
      if (!link || !href) return;
      const offer = /^\/(mypentest\/app\/billing|phishing-detector\/team|endpointradar\/managed)(?:\?(?:plan=plus&)?region=(intl|in))?$/.exec(href);
      // A plain link to one of these pages isn't an offer: a priced one says which currency it showed.
      const shown = offer?.[2] ?? link.dataset.displayRegion;
      if (!offer || (shown !== "intl" && shown !== "in")) return;
      trackEvent("plan_link_click", {
        product: offer[1] === "mypentest/app/billing" ? "mypentest" :
          offer[1] === "phishing-detector/team" ? "phishlens" : "endpointradar",
        display_currency: shown === "intl" ? "USD" : "INR",
      });
    }

    function storageChanged(event: StorageEvent) {
      if (event.key === COOKIE_CONSENT_KEY || event.key === null) sync();
    }

    synchronize.current = sync;
    sync();
    window.addEventListener(COOKIE_CONSENT_CHANGE_EVENT, sync);
    document.addEventListener("click", countPlanLink);
    window.addEventListener("storage", storageChanged);
    return () => {
      synchronize.current = null;
      window.removeEventListener(COOKIE_CONSENT_CHANGE_EVENT, sync);
      document.removeEventListener("click", countPlanLink);
      window.removeEventListener("storage", storageChanged);
    };
  }, [measurementId, origin, pages, pathname]);

  return null;
}
