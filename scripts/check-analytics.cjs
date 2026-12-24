/* What the consent-gated Google Analytics component hands to Google's tag.
 * Run: node scripts/check-analytics.cjs. No browser, no network: the component,
 * the consent code and trackEvent are real, the page around them is a fixture.
 */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

const root = path.resolve(__dirname, "..");
const ORIGIN = "https://bugsnaps.in";
const ID = "G-FIXTURE";
const LANDING = "/free-website-security-check";
const CLEAN = ORIGIN + LANDING;
const tags = (source, campaign, medium = "referral") => `?utm_source=${source}&utm_medium=${medium}&utm_campaign=${campaign}`;
const GOOD = tags("myosint", "footer");

/** One visit: a fresh document at `url`, with the choice already saved, if any. */
function visit(url, { consent = null, referrer = "https://myosintapp.com/" } = {}) {
  const location = new URL(url, ORIGIN);
  const storage = new Map();
  const listeners = { window: {}, document: {} };
  const target = (name) => ({
    addEventListener: (type, fn) => (listeners[name][type] ??= new Set()).add(fn),
    removeEventListener: (type, fn) => listeners[name][type]?.delete(fn),
  });
  const emit = (name, event) => { for (const fn of [...(listeners[name][event.type] ?? [])]) fn(event); };
  class Event { constructor(type) { this.type = type; } }
  class Element { closest() { return this; } }
  const scripts = [];
  const window = {
    ...target("window"),
    location,
    localStorage: { getItem: (k) => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, v), removeItem: (k) => storage.delete(k) },
    dispatchEvent: (event) => emit("window", event),
  };
  const document = {
    ...target("document"),
    title: "Fixture page",
    referrer,
    cookie: "",
    querySelectorAll: () => [],
    getElementById: (id) => scripts.find((script) => script.id === id) ?? null,
    createElement: () => ({ dataset: {}, addEventListener(type, fn) { this[`on${type}`] = fn; } }),
    head: { appendChild: (script) => scripts.push(script) },
  };

  // Just enough React: refs that last, and effects that re-run when a dependency changes.
  const refs = [];
  let cursor = 0, deps = null, pending = null, effect = null, cleanup = null;
  const modules = {
    react: {
      useRef: (initial) => (refs[cursor++] ??= { current: initial }),
      useEffect(fn, next) {
        if (deps && next.every((value, i) => Object.is(value, deps[i]))) return;
        deps = next;
        pending = fn;
      },
    },
    "next/navigation": { usePathname: () => location.pathname },
  };
  const load = (relative) => {
    const module = { exports: {} };
    const code = ts.transpileModule(fs.readFileSync(path.join(root, relative), "utf8"), {
      fileName: relative,
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
    }).outputText;
    vm.runInNewContext(code, { module, exports: module.exports, window, document, Element, Event, URL, URLSearchParams, require(id) {
      assert.ok(id in modules, `Unexpected fixture dependency ${id}`);
      return modules[id];
    } }, { filename: relative });
    return module.exports;
  };
  const cookies = modules["@/lib/cookie-consent"] = load("lib/cookie-consent.ts");
  const { trackEvent } = modules["@/lib/analytics"] = load("lib/analytics.ts");
  const { GoogleAnalytics } = load("components/site/google-analytics.tsx");

  const run = () => { cleanup?.(); cleanup = effect(); };
  const render = () => {
    cursor = 0;
    pending = null;
    GoogleAnalytics({ measurementId: ID, origin: ORIGIN });
    if (pending) { effect = pending; run(); }
  };
  if (consent) storage.set(cookies.COOKIE_CONSENT_KEY, consent);
  render();

  const page = {
    scripts,
    trackEvent,
    rerunEffects: run,
    choose: (choice) => cookies.saveCookieConsent(choice),
    tagLoads() { assert.equal(scripts.length, 1, "Google's tag is added once"); scripts[0].onload(); return page; },
    /** Client-side navigation: same document, new address. */
    go(next) { location.href = new URL(next, ORIGIN).href; render(); return page; },
    /** What the free check does with a result: same page, domain added to the address. */
    rewrite(change) { change(location.searchParams); return page; },
    click(href) {
      const link = Object.assign(new Element(), { dataset: {}, getAttribute: () => href });
      emit("document", { type: "click", isTrusted: true, defaultPrevented: false, target: link });
    },
    // Copied out of the fixture's realm so deepEqual compares values only.
    sent: () => JSON.parse(JSON.stringify((window.dataLayer ?? []).map((entry) => Array.from(entry)))),
    events: (name) => page.sent().filter(([kind, event]) => kind === "event" && (!name || event === name)).map(([, , params]) => params),
    views: () => page.events("page_view").map((params) => params.page_location),
    /** Everything handed to Google except the page views themselves. */
    rest: () => JSON.stringify(page.sent().filter(([, name]) => name !== "page_view")),
  };
  return page;
}
const accepted = (url, options) => visit(url, { consent: "all", ...options }).tagLoads();

// Every link on both sites is told apart, and the labels are on the page view alone.
for (const source of ["myosint", "myrecon"]) {
  for (const campaign of ["domain_lookup_result", "footer"]) {
    const query = tags(source, campaign);
    const page = accepted(LANDING + query);
    assert.deepEqual(page.views(), [CLEAN + query], query);
    assert.equal(page.events("page_view")[0].page_referrer, "https://myosintapp.com/");
    assert.equal(page.events("page_view")[0].send_to, ID);
    assert.doesNotMatch(page.rest(), /utm_/, "set, config and consent calls carry no labels");
  }
}

// Anything that is not one of our links, exactly, is sent as the plain page address.
for (const [why, query] of [
  ["no query", ""],
  ["unknown source", tags("newsletter", "footer")],
  ["unknown campaign", tags("myosint", "jane%40example.com")],
  ["unknown medium", tags("myosint", "footer", "email")],
  ["different case", tags("MyOSINT", "footer")],
  ["longer value", tags("myosint.example.com", "footer")],
  ["trailing space", tags("myosint", "footer%20")],
  ["an object property name", tags("constructor", "footer")],
  ["source missing", "?utm_medium=referral&utm_campaign=footer"],
  ["campaign missing", "?utm_source=myosint&utm_medium=referral"],
  ["source given twice", `${GOOD}&utm_source=someone`],
  ["campaign empty", tags("myosint", "")],
  ["labels in the fragment", `#${GOOD.slice(1)}`],
]) {
  const page = accepted(LANDING + query);
  assert.deepEqual(page.views(), [CLEAN], why);
  assert.doesNotMatch(JSON.stringify(page.sent()), /utm_|jane|newsletter|someone/, why);
}

// Extra parameters are dropped, wherever they sit.
{
  const page = accepted(`${LANDING}?domain=private.example&${GOOD.slice(1)}&email=jane%40example.com&gclid=abc123&utm_content=x&utm_term=y&utm_id=z#section`);
  assert.deepEqual(page.views(), [CLEAN + GOOD]);
  assert.doesNotMatch(JSON.stringify(page.sent()), /private\.example|jane|email|gclid|abc123|utm_content|utm_term|utm_id|section/);
}

// Without "Allow all", nothing is loaded or queued, with or without the labels.
for (const consent of [null, "essential"]) {
  const page = visit(LANDING + GOOD, { consent });
  page.trackEvent("security_check_submit");
  page.click("/mypentest/app/billing?region=in");
  page.go("/pricing");
  assert.equal(page.scripts.length, 0, `${consent}: Google's tag is not loaded`);
  assert.deepEqual(page.sent(), [], `${consent}: nothing is queued`);
}
{
  const page = visit(LANDING + GOOD);
  page.choose("essential");
  assert.equal(page.scripts.length, 0);
  assert.deepEqual(page.sent(), []);
}
// Withdrawn while the tag was still loading: no view is sent.
{
  const page = visit(LANDING + GOOD, { consent: "all" });
  page.choose("essential");
  page.tagLoads();
  assert.deepEqual(page.events(), []);
  assert.doesNotMatch(JSON.stringify(page.sent()), /utm_/);
}

// Permission given later, still on the landing page: counted once, and a domain
// checked in the meantime stays out.
{
  const page = visit(LANDING + GOOD);
  page.rewrite((query) => query.set("domain", "private.example"));
  page.choose("all");
  assert.deepEqual(page.views(), [], "nothing is sent before the tag loads");
  page.tagLoads();
  page.choose("all");
  page.rerunEffects();
  assert.deepEqual(page.views(), [CLEAN + GOOD]);
  assert.doesNotMatch(JSON.stringify(page.sent()), /private\.example/);
}

// Permission given only after leaving the landing page: the labels are gone for good.
{
  const page = visit(LANDING + GOOD).go("/pricing");
  page.choose("all");
  page.tagLoads().go(LANDING + GOOD);
  assert.deepEqual(page.views(), [`${ORIGIN}/pricing`, CLEAN]);
  assert.doesNotMatch(JSON.stringify(page.sent()), /utm_/);
}
// The same when the visitor moves on before the tag has loaded.
{
  const page = visit(LANDING + GOOD, { consent: "all" }).go("/pricing").tagLoads();
  assert.deepEqual(page.views(), [`${ORIGIN}/pricing`]);
  assert.doesNotMatch(JSON.stringify(page.sent()), /utm_/);
}

// Later pages, their referrer, a return to the landing address and later events are all clean.
{
  const page = accepted(LANDING + GOOD);
  page.trackEvent("security_check_submit", { focus: "all" });
  page.go("/pricing").go(LANDING + GOOD);
  page.trackEvent("security_check_submit", { focus: "all" });
  assert.deepEqual(page.views(), [CLEAN + GOOD, `${ORIGIN}/pricing`, CLEAN]);
  assert.deepEqual(page.events("page_view").slice(1).map((view) => view.page_referrer), [CLEAN, `${ORIGIN}/pricing`]);
  assert.equal(page.events("security_check_submit").length, 2);
  assert.doesNotMatch(page.rest(), /utm_/);
}
// Withdrawing and allowing again counts a new view, as before, without the labels.
{
  const page = accepted(LANDING + GOOD);
  page.choose("essential");
  page.choose("all");
  assert.deepEqual(page.views(), [CLEAN + GOOD, CLEAN]);
}
// React's development double run of effects does not lose or repeat the labels.
{
  const page = visit(LANDING + GOOD, { consent: "all" });
  page.rerunEffects();
  page.tagLoads();
  page.rerunEffects();
  assert.deepEqual(page.views(), [CLEAN + GOOD]);
}
// A priced link on a labelled landing page is still counted.
{
  const page = accepted(LANDING + GOOD);
  page.click("/mypentest/app/billing?region=in");
  assert.deepEqual(page.events("plan_link_click"), [{ product: "mypentest", display_currency: "INR", page_path: LANDING }]);
}
// Signed-in pages stay unmeasured, whatever the address says.
{
  const page = visit(`/mypentest/app${GOOD}`, { consent: "all" });
  assert.equal(page.scripts.length, 0);
  assert.deepEqual(page.sent(), []);
}

console.log("PASS: only our own site and link labels reach Google Analytics, once, on the landing page view, and only after Allow all.");
