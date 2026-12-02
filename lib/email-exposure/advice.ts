/*
 * What each kind of exposed data means for the person, and what to do about it.
 * Pure functions, shared by the API routes and the page. Wording stays plain:
 * the reader may not know what "credential stuffing" is.
 */
import type { ActionItem, Breach, ExposureLevel, ExposureSummary } from "@/lib/email-exposure/types";

type Risk = "high" | "medium" | "low";

interface DataGuidance {
  risk: Risk;
  /** What this exposure lets someone do, one sentence. */
  meaning: string;
  /** An action, or null when nothing beyond awareness is needed. */
  action: { id: string; priority: ActionItem["priority"]; title: string; detail: string } | null;
}

const PASSWORD_ACTION = {
  id: "passwords",
  priority: "now" as const,
  title: "Change the passwords from these breaches, and anywhere you reused them",
  detail:
    "Attackers try leaked email-and-password pairs on other sites automatically. Change the password on each breached service, then on every other account where you used the same or a similar one. A password manager makes unique passwords painless.",
};

const GUIDANCE: Record<string, DataGuidance> = {
  "passwords": { risk: "high", meaning: "A password (often hashed, sometimes readable) was exposed with your email.", action: PASSWORD_ACTION },
  "password hints": { risk: "high", meaning: "Hints often give the password away.", action: PASSWORD_ACTION },
  "auth tokens": { risk: "high", meaning: "Session tokens can let someone act as you without a password.", action: { id: "sessions", priority: "now", title: "Sign out of all sessions on the affected services", detail: "Use each service's \"sign out everywhere\" or active-sessions page, then change the password. This ends any session someone may have taken over." } },
  "security questions and answers": { risk: "high", meaning: "Answers to recovery questions can be used to reset your accounts.", action: { id: "security-questions", priority: "now", title: "Replace security questions with something unguessable", detail: "Where an account still uses security questions, change the answers to random phrases stored in your password manager. Real answers (first school, pet's name) cannot be changed once leaked." } },
  "credit cards": { risk: "high", meaning: "Card details were exposed.", action: { id: "cards", priority: "now", title: "Ask your bank to replace any card used on these services", detail: "Call your bank or use its app to block and reissue the card, and review recent statements for charges you don't recognise." } },
  "partial credit card data": { risk: "medium", meaning: "Part of a card number was exposed, which scammers use to sound convincing.", action: { id: "card-scams", priority: "soon", title: "Expect calls that quote part of your card number", detail: "Your bank will never ask you to read out an OTP or full card number. Hang up and call the number on the back of your card." } },
  "bank account numbers": { risk: "high", meaning: "Bank account details were exposed.", action: { id: "bank", priority: "now", title: "Tell your bank and watch the account", detail: "Ask your bank whether to add extra verification, and turn on transaction alerts so you see every debit as it happens." } },
  "government issued ids": { risk: "high", meaning: "ID numbers can be used for identity fraud and loans in your name.", action: { id: "identity", priority: "now", title: "Check for loans or accounts opened in your name", detail: "Pull your credit report (in India: CIBIL, Experian, Equifax or CRIF, each free once a year) and look for loans or cards you didn't open. Lock or mask your Aadhaar biometrics in the mAadhaar app if it was involved." } },
  "passport numbers": { risk: "high", meaning: "Passport numbers can be used for identity fraud.", action: { id: "identity", priority: "now", title: "Check for loans or accounts opened in your name", detail: "Pull your credit report and look for loans or cards you didn't open." } },
  "phone numbers": { risk: "medium", meaning: "Your number can be targeted with scam calls, SMS phishing and SIM-swap attempts.", action: { id: "phone", priority: "soon", title: "Protect your phone number from SIM swaps", detail: "Ask your mobile operator for a SIM lock or port-out PIN if they offer one. Prefer an authenticator app over SMS codes for important accounts, and treat unexpected calls quoting your details with suspicion." } },
  "physical addresses": { risk: "medium", meaning: "Your address can be used for targeted scams or to look more convincing.", action: { id: "address", priority: "later", title: "Be wary of deliveries and messages that quote your address", detail: "Fake courier and \"failed delivery\" messages often include real addresses. Track parcels only in the courier's own app or site." } },
  "dates of birth": { risk: "medium", meaning: "Birth dates are used to verify identity and guess passwords.", action: { id: "dob", priority: "later", title: "Stop using your birth date in passwords and PINs", detail: "Change any PIN or password that contains your birth date or year." } },
  "ip addresses": { risk: "low", meaning: "Shows roughly where you were when you used the service.", action: null },
  "geographic locations": { risk: "low", meaning: "Shows roughly where you were when you used the service.", action: null },
  "names": { risk: "low", meaning: "Lets phishing emails greet you by name, which makes them more convincing.", action: { id: "phishing", priority: "soon", title: "Treat emails that use your name and mention these services with care", detail: "Breached data is reused in phishing that looks personal. Open the service directly instead of clicking links in an email, and check links with PhishLens if unsure." } },
  "usernames": { risk: "low", meaning: "Links your accounts across sites.", action: null },
  "email addresses": { risk: "low", meaning: "Your address is on lists that spammers and phishers buy.", action: { id: "phishing", priority: "soon", title: "Treat emails that use your name and mention these services with care", detail: "Breached data is reused in phishing that looks personal. Open the service directly instead of clicking links in an email, and check links with PhishLens if unsure." } },
  "private messages": { risk: "medium", meaning: "Messages you sent on the service may have been exposed.", action: null },
  "sexual orientations": { risk: "medium", meaning: "Sensitive personal information was exposed.", action: null },
  "employers": { risk: "low", meaning: "Helps scammers pose as your workplace.", action: null },
  "social media profiles": { risk: "low", meaning: "Links your email to your public profiles.", action: null },
};

const DEFAULT_GUIDANCE: DataGuidance = { risk: "low", meaning: "This information was included in the breach.", action: null };

export function guidanceFor(dataClass: string): DataGuidance {
  return GUIDANCE[dataClass.trim().toLowerCase()] ?? DEFAULT_GUIDANCE;
}

export function riskFor(dataClass: string): Risk {
  return guidanceFor(dataClass).risk;
}

function hasPasswords(breach: Breach) {
  return breach.dataClasses.some((item) => /^passwords?$/i.test(item.trim()));
}

/**
 * A readable level with the reason spelled out; the rule is simple on purpose.
 * `accountData` is for sources that report the kinds of data per address, not
 * per breach (LeakCheck): then no count per breach is claimed.
 */
export function summarize(all: Breach[], accountData?: string[]): ExposureSummary {
  // Breaches flagged as fabricated stay listed but don't drive the level.
  const breaches = all.filter((b) => !b.fabricated);
  let dataTypes: { name: string; count: number }[];
  let passwordsExposed: number | null;
  let passwordLeaked: boolean;
  if (accountData) {
    dataTypes = breaches.length ? accountData.map((name) => ({ name, count: 0 })).sort((a, b) => RISK_ORDER[riskFor(a.name)] - RISK_ORDER[riskFor(b.name)] || a.name.localeCompare(b.name)) : [];
    passwordsExposed = null;
    passwordLeaked = dataTypes.some((item) => /^passwords?$/i.test(item.name));
  } else {
    const counts = new Map<string, number>();
    for (const breach of breaches) for (const item of new Set(breach.dataClasses)) counts.set(item, (counts.get(item) ?? 0) + 1);
    dataTypes = [...counts.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
    passwordsExposed = breaches.filter(hasPasswords).length;
    passwordLeaked = passwordsExposed > 0;
  }
  const dates = breaches.map((b) => b.breachDate).filter(Boolean).sort();
  const highRisk = dataTypes.filter((item) => riskFor(item.name) === "high");
  const recent = dates.length ? Date.now() - Date.parse(dates[dates.length - 1]) < 1000 * 60 * 60 * 24 * 365 * 2 : false;

  let level: ExposureLevel = "none";
  let reason = "No known breach includes this address. That doesn't prove it was never exposed, only that no breach in the database we search lists it.";
  if (breaches.length) {
    if (passwordLeaked || highRisk.length > 0) {
      level = "high";
      reason = passwordLeaked
        ? passwordsExposed
          ? `Passwords were exposed in ${passwordsExposed} ${passwordsExposed === 1 ? "breach" : "breaches"}. Any password used on those services, or reused elsewhere, should be treated as known to attackers.`
          : `A password linked to this address was exposed in at least one of these ${breaches.length === 1 ? "breaches" : `${breaches.length} breaches`}. Any password used on those services, or reused elsewhere, should be treated as known to attackers.`
        : `Sensitive data (${highRisk.map((item) => item.name.toLowerCase()).join(", ")}) was exposed.`;
    } else if (breaches.length >= 3 || recent) {
      level = "medium";
      reason = recent
        ? "A breach within the last two years exposed details linked to this address, so expect targeted spam and phishing."
        : `This address appears in ${breaches.length} breaches, so expect targeted spam and phishing.`;
    } else {
      level = "low";
      reason = "Only contact-type details were exposed, and not recently. Expect some spam; no password was included.";
    }
  }
  return { level, breachCount: breaches.length, dataTypes, firstBreach: dates[0] ?? null, latestBreach: dates[dates.length - 1] ?? null, passwordsExposed, passwordLeaked, reason };
}

const RISK_ORDER: Record<Risk, number> = { high: 0, medium: 1, low: 2 };

const PRIORITY_ORDER: Record<ActionItem["priority"], number> = { now: 0, soon: 1, later: 2 };

/**
 * One deduplicated, ordered to-do list built from every breach's data classes,
 * or from the address's `accountData` when the source reports data per address.
 */
export function actionPlan(all: Breach[], extra: ActionItem[] = [], accountData?: string[]): ActionItem[] {
  const breaches = all.filter((b) => !b.fabricated);
  const items = new Map<string, ActionItem>();
  if (accountData && breaches.length) {
    for (const dataClass of accountData) {
      const action = guidanceFor(dataClass).action;
      if (action && !items.has(action.id)) items.set(action.id, { ...action, because: [] });
    }
  }
  for (const breach of breaches) {
    for (const dataClass of breach.dataClasses) {
      const action = guidanceFor(dataClass).action;
      if (!action) continue;
      const existing = items.get(action.id);
      if (existing) {
        if (!existing.because.includes(breach.title)) existing.because.push(breach.title);
      } else {
        items.set(action.id, { ...action, because: [breach.title] });
      }
    }
  }
  if (breaches.length) {
    items.set("2fa", {
      id: "2fa",
      priority: "now",
      title: "Turn on two-step verification for your email account",
      detail: "Your email can reset every other account, so it needs the strongest protection. Use an authenticator app or passkey rather than SMS where you can.",
      because: [],
    });
    items.set("unused", {
      id: "unused",
      priority: "later",
      title: "Delete accounts you no longer use",
      detail: "Every old account is one more place your data can leak from. Close the ones on the breached services you don't need any more.",
      because: breaches.map((b) => b.title),
    });
  }
  for (const item of extra) items.set(item.id, item);
  return [...items.values()].sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);
}
