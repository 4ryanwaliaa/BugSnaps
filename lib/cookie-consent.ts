export type CookieConsentChoice = "all" | "essential";

// v1 did not include analytics and v2 promised no ad tracking. Ask again
// before using analytics or personalized ads under the current wording.
export const COOKIE_CONSENT_KEY = "bugsnaps:cookie-consent:v3";
const LEGACY_COOKIE_CONSENT_KEYS = ["bugsnaps:cookie-consent:v1", "bugsnaps:cookie-consent:v2"];
const LEGACY_PRICING_CYCLE_KEY = "bugsnaps:pricing-cycle";
export const COOKIE_CONSENT_CHANGE_EVENT = "bugsnaps:cookie-consent-change";
export const COOKIE_SETTINGS_EVENT = "bugsnaps:open-cookie-settings";
/** Signed-in and workspace pages: never measured, never carry ads. */
export const PRIVATE_PATH_RE =
  /^\/(?:my-sites|mypentest\/(?:app|api)|endpointradar\/(?:app|managed|api)|phishing-detector\/team|email-breach-check\/report|plans)(\/|$)/;
let pageChoice: CookieConsentChoice | null = null;

export function readCookieConsent(): CookieConsentChoice | null {
  if (pageChoice) return pageChoice;
  try {
    const value = window.localStorage.getItem(COOKIE_CONSENT_KEY);
    return value === "all" || value === "essential" ? value : null;
  } catch {
    return null;
  }
}

export function saveCookieConsent(choice: CookieConsentChoice): void {
  // Apply the choice immediately, including when browser storage is blocked.
  pageChoice = choice;
  try {
    window.localStorage.setItem(COOKIE_CONSENT_KEY, choice);
    for (const key of LEGACY_COOKIE_CONSENT_KEYS) window.localStorage.removeItem(key);
    window.localStorage.removeItem(LEGACY_PRICING_CYCLE_KEY);
    pageChoice = null;
  } catch {
    // Private browsing or blocked storage: the choice still applies for this page.
  }
  window.dispatchEvent(new Event(COOKIE_CONSENT_CHANGE_EVENT));
}
