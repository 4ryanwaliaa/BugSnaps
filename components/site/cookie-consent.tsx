"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "@/components/site/content-link";
import { ShieldCheck } from "lucide-react";
import {
  COOKIE_SETTINGS_EVENT,
  PRIVATE_PATH_RE,
  readCookieConsent,
  saveCookieConsent,
  type CookieConsentChoice,
} from "@/lib/cookie-consent";
import styles from "./cookie-consent.module.css";

export function CookieConsent() {
  const pathIsPrivate = PRIVATE_PATH_RE.test(usePathname() ?? "");
  const [visible, setVisible] = useState(false);
  const [closing, setClosing] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // Signed-in and workspace pages run no analytics or ads (see
    // google-analytics.tsx), so there is nothing to ask there, and on a phone
    // the notice covered the sign-in buttons. Cookie settings still opens it.
    if (!pathIsPrivate && !readCookieConsent()) setVisible(true);
    if (pathIsPrivate) setVisible(false);

    function openSettings() {
      if (closeTimer.current) clearTimeout(closeTimer.current);
      setClosing(false);
      setVisible(true);
    }

    window.addEventListener(COOKIE_SETTINGS_EVENT, openSettings);
    return () => {
      window.removeEventListener(COOKIE_SETTINGS_EVENT, openSettings);
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, [pathIsPrivate]);

  function choose(choice: CookieConsentChoice) {
    saveCookieConsent(choice);
    setClosing(true);
    closeTimer.current = setTimeout(() => {
      setVisible(false);
      setClosing(false);
      closeTimer.current = null;
    }, 240);
  }

  if (!visible) return null;

  return (
    <aside
      aria-labelledby="cookie-consent-title"
      className={`${styles.toast} ${closing ? styles.closing : ""}`}
    >
      <div className={styles.heading}>
        <span className={styles.icon} aria-hidden="true"><ShieldCheck size={17} strokeWidth={1.8} /></span>
        <h2 id="cookie-consent-title">Cookie preferences</h2>
      </div>
      <p className={styles.description}>
        <span className={styles.wide}>Essential storage supports sign-in and checkout. </span>
        Allow analytics and personalized ads, or choose essential only for non-personalized ads.
        {" "}<Link href="/privacy">Privacy details</Link>
      </p>
      <div className={styles.actions}>
        <button type="button" className={styles.accept} onClick={() => choose("all")}>Allow all</button>
        <button type="button" className={styles.essential} onClick={() => choose("essential")}>Essential only</button>
      </div>
    </aside>
  );
}

export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => window.dispatchEvent(new Event(COOKIE_SETTINGS_EVENT))}
    >
      Cookie settings
    </button>
  );
}
