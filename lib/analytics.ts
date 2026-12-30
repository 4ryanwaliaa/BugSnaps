import { readCookieConsent } from "@/lib/cookie-consent";

/**
 * Bounded funnel events for Google Analytics.
 *
 * Only fires when the consent-gated tag (components/site/google-analytics.tsx)
 * has already set up `gtag` and the visitor accepted analytics; otherwise it
 * does nothing. Parameters are coarse labels only - never a domain, URL, email
 * or account ID - so the events count steps in the funnel, not people.
 */

export type FunnelEvent =
  | "navigation_product_click"
  | "plan_link_click"
  | "mypentest_start_click"
  | "check_type_select"
  | "check_example_open"
  | "account_entry_click"
  | "scan_cta_submit"
  | "security_check_submit"
  | "security_check_result"
  | "security_check_error"
  | "security_check_full_scan_click"
  | "security_check_save_click"
  | "badge_copy"
  | "share_report_copy"
  | "pc_check_copy"
  | "pc_check_example"
  | "pc_check_result"
  | "pc_check_limit"
  | "command_check_pc_click"
  | "film_play"
  | "film_end";

type Params = Record<string, string | number | boolean>;

export function trackEvent(name: FunnelEvent, params: Params = {}): void {
  if (typeof window === "undefined" || readCookieConsent() !== "all") return;
  const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
  if (typeof gtag !== "function") return;
  try {
    gtag("event", name, { ...params, page_path: window.location.pathname });
  } catch {
    // Analytics must never break the page.
  }
}
