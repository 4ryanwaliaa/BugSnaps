/* Payment regression checks with mocked browser/provider boundaries.
 * Run: node scripts/check-payments.cjs
 * No Firebase account, provider credentials, or real payment is used.
 */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");
const root = path.resolve(__dirname, "..");
let active;

function same(a, b) { return a && b && a.length === b.length && a.every((v, i) => Object.is(v, b[i])); }
const react = {
  useState(initial) {
    const runner = active, index = runner.cursor++;
    runner.hooks[index] ??= { value: typeof initial === "function" ? initial() : initial };
    return [runner.hooks[index].value, (value) => {
      runner.hooks[index].value = typeof value === "function" ? value(runner.hooks[index].value) : value;
    }];
  },
  useRef(value) {
    const index = active.cursor++;
    active.hooks[index] ??= { current: value };
    return active.hooks[index];
  },
  useCallback(fn, deps) {
    const index = active.cursor++;
    if (!same(active.hooks[index]?.deps, deps)) active.hooks[index] = { deps, fn };
    return active.hooks[index].fn;
  },
  useEffect(fn, deps) {
    const index = active.cursor++;
    if (!same(active.hooks[index]?.deps, deps)) {
      active.hooks[index]?.cleanup?.();
      active.hooks[index] = { deps };
      const runner = active;
      runner.effects.push(() => { runner.hooks[index].cleanup = fn(); });
    }
  },
};
const jsx = (type, props, key) => ({ type, props: props ?? {}, key });
const marker = (name) => Object.assign(() => {}, { displayName: name });
const nodes = (tree) => {
  if (!tree || typeof tree !== "object") return [];
  if (Array.isArray(tree)) return tree.flatMap(nodes);
  return [tree, ...nodes(tree.props?.children)];
};
const copy = (tree) => {
  if (Array.isArray(tree)) return tree.map(copy).join(" ");
  if (tree && typeof tree === "object") return copy(tree.props?.children);
  return tree == null || tree === false ? "" : String(tree);
};
const flush = async () => { for (let i = 0; i < 8; i++) await new Promise(setImmediate); };

function runner(component, props) {
  return {
    hooks: [], effects: [], cursor: 0,
    render() {
      active = this;
      this.cursor = 0;
      this.tree = component(props);
      active = null;
      for (const node of nodes(this.tree)) if (node.props?.ref) node.props.ref.current = {};
      for (const effect of this.effects.splice(0)) effect();
      return this.tree;
    },
    dispose() { for (const hook of this.hooks) hook?.cleanup?.(); },
  };
}

function fixture({ uid = "alice", providers = true, paypalEnabled = true, payment = null, storage = new Map(), region = "intl", scan = null, scanUnlockable = true, plan = null, membership = null } = {}) {
  const visitor = { region };
  const calls = [];
  let captureStatus = 200;
  let captureResponder = null;
  let captureBody = null;
  let owner = uid;
  const window = { confirm: () => true };
  const modules = {
    react,
    "react/jsx-runtime": { jsx, jsxs: jsx, Fragment: "fragment" },
    "next/navigation": { useSearchParams: () => new URLSearchParams({ ...(payment ? { payment } : {}), ...(scan ? { scan } : {}), ...(plan ? { plan } : {}) }) },
    "lucide-react": { CalendarClock: marker("icon"), Check: marker("icon"), CreditCard: marker("icon"), Loader2: marker("loader"), LockOpen: marker("icon"), ShieldCheck: marker("icon") },
    "@/lib/firebase-auth": { firebaseConfig: { databaseURL: "https://fixture.invalid" }, idToken: async () => `test-${owner}` },
    "@/lib/mypentest": { routes: { api: "/mypentest/api", consultation: "/contact", newAssessment: "/mypentest/app/new",
      assessment: (id) => `/mypentest/app/assessment?id=${id}`, unlock: (id) => `/mypentest/app/billing?scan=${id}` } },
    "@/lib/mypentest/checkout": { openCheckout: async () => ({ kind: "dismissed", lastError: null }) },
    "@/components/mypentest/plan-cards": { EnterpriseCard: marker("EnterpriseCard") },
    "@/components/mypentest/app/ui": { Notice: marker("Notice"), Panel: marker("Panel"), Spinner: marker("Spinner"), buttonClass: { primary: "primary", secondary: "secondary" } },
    "@/components/mypentest/app/offer-timer": { OfferTimer: marker("OfferTimer") },
    "@/components/mypentest/app/paypal-checkout": { PayPalCheckout: marker("PayPalCheckout") },
    "@/components/mypentest/app/subscription-panel": { SubscriptionPanel: marker("SubscriptionPanel"), monthlyPrice: (m, currency) => (currency === "INR" ? "₹999" : "US$9.99") },
    "@/components/mypentest/app/auth": { useAuth: () => ({ status: "signed-in", user: { uid: owner } }) },
    "@/lib/utils": { cn: (...values) => values.filter(Boolean).join(" ") },
  };
  const state = {
    enabled: true, packs_sold: true, test_mode: false, current: { name: "free", title: "Free", price: 0 },
    subscription: null, ...(membership ? { membership } : {}),
    plans: [{ name: "plus", title: "Plus", price: 49900, yearly_price: 0, currency: "INR", period_days: 30, max_scans: 2, lifetime_scans: true, scan_pack: true,
      max_targets_per_scan: 10000, max_crawl_pages: 50000, scan_deadline_seconds: 3600, scan_window_days: 30, max_concurrent_scans: 2,
      severities: ["critical", "high", "medium", "low", "info"], exports: ["json", "md", "html", "sarif", "pdf"] }],
    offer: { percent: 25, expires_at: "2030-01-01", seconds_left: 100 },
    ...(providers ? { providers: {
      razorpay: { enabled: true, test_mode: false },
      paypal: { enabled: paypalEnabled, test_mode: true, client_id: "public-fixture-client", currency: "USD", prices: { plus: 499 } },
    } } : {}),
  };
  const sessionStorage = {
    getItem: (key) => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
    removeItem: (key) => storage.delete(key),
  };
  const context = { console, URL, URLSearchParams, Promise, Error, Date, JSON, window, sessionStorage, setTimeout: (fn) => setTimeout(fn, 0), clearTimeout,
    fetch: async (url, options) => {
      const body = options.body ? JSON.parse(options.body) : null;
      calls.push({ url, body, authorization: options.headers.Authorization });
      if (url.endsWith("capture-order") && captureResponder) return captureResponder();
      const status = url.endsWith("capture-order") ? captureStatus : 200;
      const data = url.includes("/scans/") ? { id: scan, state: "done", unlockable: scanUnlockable }
        : url.endsWith("capture-order") && status === 200 && captureBody ? captureBody
        : url.endsWith("/billing") ? state
        : url.endsWith("create-order") ? { order_id: "FIXTUREORDER12345", amount: 374, list_amount: 499, currency: "USD", plan: { name: "plus", title: "Plus" } }
        : status === 200 ? { ok: true, subscription: { plan: "plus", title: "Plus", scan_pack: true, scan_credits: 2 } }
        : { error: "Confirmation is temporarily unavailable." };
      return { ok: status >= 200 && status < 300, status, json: async () => data };
    },
  };
  function load(relative, name) {
    const code = ts.transpileModule(fs.readFileSync(path.join(root, relative), "utf8"), {
      fileName: relative,
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
    }).outputText;
    const module = { exports: {} };
    vm.runInNewContext(code, { ...context, module, exports: module.exports, require: (id) => {
      if (!(id in modules)) throw new Error(`Unexpected fixture dependency ${id}`);
      return modules[id];
    } }, { filename: relative });
    if (name) modules[name] = module.exports;
    return module.exports;
  }
  load("lib/mypentest/types.ts", "@/lib/mypentest/types");
  load("lib/site.ts", "@/lib/site");
  load("lib/endpointradar/pc-check-limits.ts", "@/lib/endpointradar/pc-check-limits");
  const plans = load("lib/plans.ts", "@/lib/plans");
  const apiModule = load("lib/mypentest/api.ts", "@/lib/mypentest/api");
  const Billing = load("components/mypentest/app/billing.tsx").Billing;
  const view = runner(Billing, { plans: plans.FALLBACK_PLANS.filter((plan) => ["free", "plus"].includes(plan.id)), region });
  return {
    calls, storage, state, plans, modules, context, load, view, apiModule,
    setCaptureStatus: (status) => { captureStatus = status; },
    setCaptureResponder: (fn) => { captureResponder = fn; },
    setCaptureBody: (body) => { captureBody = body; },
    setUid: (value) => { owner = value; },
    /** Visitor region (India: Razorpay in ₹; elsewhere: PayPal in US$), then re-render. */
    region(value) {
      if (visitor.region === value) return;
      const toggle = this.button(value === "in" ? "In India?" : "Paying from outside India?");
      assert.ok(toggle, "the page offers a switch to the other checkout");
      toggle.props.onClick(); visitor.region = value; view.render();
    },
    find: (name) => nodes(view.tree).find((node) => node.type.displayName === name),
    button: (text) => nodes(view.tree).find((node) => node.type === "button" && copy(node).includes(text)),
    async startInternational() {
      view.render(); await flush(); view.render();
      assert.ok(this.find("PayPalCheckout"), "PayPal checkout is primary outside India");
      assert.equal(this.button("Get 2 full scans"), undefined, "one provider is offered at a time");
      assert.ok(this.button("In India?"), "visitors can switch to India checkout");
      return this.find("PayPalCheckout").props;
    },
  };
}

async function main() {
  const legacy = fixture({ providers: false });
  legacy.view.render(); await flush(); legacy.view.render();
  assert.equal(legacy.button("International"), undefined, "old engine keeps domestic checkout available");
  assert.equal(legacy.button("Get 2 full scans").props.disabled, false);
  const indian = fixture({ region: "in" });
  indian.view.render(); await flush(); indian.view.render();
  assert.equal(indian.find("PayPalCheckout"), undefined, "visitors in India see Razorpay, not PayPal");
  assert.ok(copy(indian.button("Get 2 full scans")).includes("₹"), "India checkout is priced in rupees");
  assert.ok(indian.button("Paying from outside India?"), "visitors can switch to US$ checkout");
  const unavailable = fixture({ paypalEnabled: false });
  unavailable.view.render(); await flush(); unavailable.view.render();
  assert.equal(unavailable.find("PayPalCheckout"), undefined, "disabled PayPal must be hidden");

  const linked = fixture({ payment: "paypal" });
  linked.view.render(); await flush(); linked.view.render();
  assert.ok(linked.find("PayPalCheckout"), "international visitors get PayPal automatically");
  assert.ok(linked.plans.planFeatures(linked.plans.FALLBACK_PLANS.find((plan) => plan.id === "plus")).includes("Priority support for paid users"));
  assert.ok(!linked.plans.planFeatures(linked.plans.FALLBACK_PLANS.find((plan) => plan.id === "free")).includes("Priority support for paid users"));

  const success = fixture();
  const checkout = await success.startInternational();
  assert.match(copy(success.view.tree), /2 +full scans for +US\$3\.74/, "the pack shows the US$ price PayPal will charge");
  success.region("in");
  assert.ok(copy(success.button("Get 2 full scans")).includes("374"), "India checkout shows the server-matched 25 percent discount");
  const standard = fixture(); standard.state.offer = null;
  await standard.startInternational();
  standard.region("in");
  assert.ok(copy(standard.button("Get 2 full scans")).includes("499"), "India list price remains INR 499");
  assert.equal(success.button("Get 2 full scans").props.disabled, false);
  success.region("intl");
  const orderId = await checkout.createOrder();
  success.region("in");
  assert.equal(success.button("Get 2 full scans").props.disabled, true, "PayPal checkout blocks a simultaneous Razorpay payment");
  success.region("intl");
  assert.deepEqual(success.calls.find((call) => call.url.endsWith("create-order")).body, { plan: "plus", cycle: "monthly" }, "browser cannot submit a price");
  await checkout.onApprove(orderId); success.view.render();
  assert.equal(success.find("Notice").props.tone, "ok");
  assert.deepEqual(success.calls.find((call) => call.url.endsWith("capture-order")).body, { order_id: orderId });
  assert.equal(success.storage.size, 0, "confirmed order clears recovery storage");
  success.region("in");
  assert.equal(success.button("Get 2 full scans").props.disabled, false, "confirmed checkout restores the India payment option");

  const cancelled = fixture();
  const cancelCheckout = await cancelled.startInternational();
  await cancelCheckout.createOrder(); cancelCheckout.onCancel(); cancelled.view.render();
  assert.equal(cancelled.calls.filter((call) => call.url.endsWith("capture-order")).length, 0, "cancel never captures");
  assert.equal(cancelled.find("Notice").props.title, "PayPal payment cancelled");

  const failure = fixture();
  failure.setCaptureStatus(409);
  const failedCheckout = await failure.startInternational();
  const failedOrder = await failedCheckout.createOrder(); await failedCheckout.onApprove(failedOrder); failure.view.render();
  assert.equal(failure.find("Notice").props.tone, "warn", "approval must not show success when capture confirmation fails");
  assert.equal(failure.find("PayPalCheckout").props.disabled, true, "unconfirmed order blocks a second purchase");
  assert.ok(failure.storage.has("mypentest:pending-paypal-payment:alice"), "recovery is scoped to the owner");
  failure.region("in");
  assert.equal(failure.button("Get 2 full scans").props.disabled, true);
  failure.region("intl");
  failure.setCaptureStatus(200); failure.button("Retry PayPal confirmation").props.onClick(); await flush(); failure.view.render();
  assert.equal(failure.find("Notice").props.tone, "ok");
  assert.equal(failure.calls.filter((call) => call.url.endsWith("create-order")).length, 1, "recovery never starts another charge");
  assert.deepEqual(failure.calls.filter((call) => call.url.endsWith("capture-order")).map((call) => call.body.order_id), [failedOrder, failedOrder]);

  const pending = new Map([["mypentest:pending-paypal-payment:alice", JSON.stringify({ orderId: "OLDORDER12345", title: "Plus" })]]);
  const other = fixture({ uid: "bob", storage: pending });
  other.view.render(); await flush(); other.view.render();
  assert.equal(other.calls.filter((call) => call.url.endsWith("capture-order")).length, 0, "another user cannot recover or see the owner's order");
  assert.ok(!copy(other.view.tree).includes("OLDORDER12345"));
  const reload = fixture({ storage: pending });
  reload.view.render(); await flush(); reload.view.render();
  assert.deepEqual(reload.calls.filter((call) => call.url.endsWith("capture-order")).map((call) => call.body.order_id), ["OLDORDER12345"]);
  assert.equal(reload.calls.filter((call) => call.url.endsWith("create-order")).length, 0, "reload retries the existing order");
  assert.equal(pending.size, 0);

  const switched = fixture();
  let finishCapture;
  switched.setCaptureResponder(() => new Promise((resolve) => { finishCapture = resolve; }));
  const switchedCheckout = await switched.startInternational();
  const switchedOrder = await switchedCheckout.createOrder();
  const inFlight = switchedCheckout.onApprove(switchedOrder);
  await flush(); switched.setUid("bob"); switched.view.render(); await flush(); switched.view.render();
  finishCapture({ ok: false, status: 502, json: async () => ({ error: "Temporary connection failure" }) });
  await inFlight; switched.view.render();
  assert.equal(switched.calls.filter((call) => call.url.endsWith("capture-order")).length, 1, "changing account stops automatic retries");
  assert.ok(switched.storage.has("mypentest:pending-paypal-payment:alice"), "the original owner can still recover after signing back in");
  assert.equal(nodes(switched.view.tree).find((node) => node.type.displayName === "Notice" && node.props.title !== "PayPal sandbox"), undefined, "late payment results cannot appear to the new user");

  const SCAN = "scan_0123456789ab";
  const unlockIndia = fixture({ region: "in", scan: SCAN });
  unlockIndia.view.render(); await flush(); unlockIndia.view.render(); await flush(); unlockIndia.view.render();
  assert.ok(unlockIndia.button("Unlock this report"), "an unlockable report gets the unlock offer");
  assert.ok(copy(unlockIndia.button("Unlock this report")).includes("₹199"), "the unlock is priced in rupees in India");
  await unlockIndia.button("Unlock this report").props.onClick(); await flush();
  assert.deepEqual(unlockIndia.calls.find((call) => call.url.endsWith("create-order")).body,
    { plan: "unlock", cycle: "monthly", scan_id: SCAN }, "the unlock names its report and never a price");
  await unlockIndia.button("Get 2 full scans").props.onClick(); await flush();
  assert.deepEqual(unlockIndia.calls.filter((call) => call.url.endsWith("create-order"))[1].body,
    { plan: "plus", cycle: "monthly", scan_id: SCAN }, "a pack bought from the report unlocks it too");

  const stale = fixture({ region: "in", scan: SCAN, scanUnlockable: false });
  stale.view.render(); await flush(); stale.view.render(); await flush(); stale.view.render();
  assert.equal(stale.button("Unlock this report"), undefined, "a report that can't be unlocked isn't sold");
  await stale.button("Get 2 full scans").props.onClick(); await flush();
  assert.deepEqual(stale.calls.find((call) => call.url.endsWith("create-order")).body,
    { plan: "plus", cycle: "monthly" }, "a stale report link never rides along on a pack order");

  const unlockAbroad = fixture({ scan: SCAN });
  unlockAbroad.state.providers.paypal.prices.unlock = 199;
  unlockAbroad.view.render(); await flush(); unlockAbroad.view.render(); await flush(); unlockAbroad.view.render();
  const unlockButton = unlockAbroad.find("PayPalCheckout").props;
  const unlockOrder = await unlockButton.createOrder();
  assert.deepEqual(unlockAbroad.calls.find((call) => call.url.endsWith("paypal/create-order")).body,
    { plan: "unlock", cycle: "monthly", scan_id: SCAN });
  unlockAbroad.setCaptureBody({ ok: true, subscription: null, unlocked: true, credited_scans: 0, scan_id: SCAN });
  await unlockButton.onApprove(unlockOrder); unlockAbroad.view.render();
  assert.equal(unlockAbroad.find("Notice").props.title, "Your report is unlocked");
  assert.equal(unlockAbroad.find("Notice").props.children[1].props.href, `/mypentest/app/assessment?id=${SCAN}`);

  const refused = fixture({ scan: SCAN });
  refused.state.providers.paypal.prices.unlock = 199;
  refused.view.render(); await flush(); refused.view.render(); await flush(); refused.view.render();
  const refusedButton = refused.find("PayPalCheckout").props;
  const refusedOrder = await refusedButton.createOrder();
  refused.setCaptureResponder(() => ({ ok: false, status: 409, json: async () => ({ error: "That report is no longer available. PayPal did not charge you.", code: "not_charged" }) }));
  await refusedButton.onApprove(refusedOrder); refused.view.render();
  assert.equal(refused.find("Notice").props.title, "Not charged");
  assert.equal(refused.storage.size, 0, "an order the engine will never capture is not kept for recovery");
  assert.equal(refused.button("Retry PayPal confirmation"), undefined, "nothing is left blocking the next purchase");

  // Paying once or every month: both prices are shown, and one checkout at a time.
  const member = (status) => ({ status, trial_eligible: true, trial_days: 3, trial_scans: 2, scans_per_month: 10, prices: { INR: 99900, USD: 999 }, available: { razorpay: true, paypal: true } });
  const choices = (f) => nodes(f.view.tree).filter((node) => node.type.name === "PayChoice").map((node) => node.props);
  const open = async (options) => { const f = fixture(options); f.state.offer = null; f.view.render(); await flush(); f.view.render(); await flush(); f.view.render(); return f; };
  const trial = await open({ region: "in", membership: member("none") });
  assert.deepEqual(choices(trial).map((c) => [c.title, c.price, c.checked]), [["Pay once", "₹499", false], ["Every month", "₹999 / month", true]], "a trial link opens on the monthly plan");
  assert.ok(trial.find("SubscriptionPanel")); assert.equal(trial.button("Get 2 full scans"), undefined);
  choices(trial)[0].onSelect(); trial.view.render();
  assert.ok(trial.button("Get 2 full scans")); assert.equal(trial.find("SubscriptionPanel"), undefined);
  const packLink = await open({ region: "in", membership: member("none"), plan: "plus" });
  assert.ok(packLink.button("Get 2 full scans"), "a pack link opens on the pack");
  const running = await open({ region: "in", membership: member("active"), plan: "plus" });
  assert.equal(choices(running).length, 0); assert.ok(running.find("SubscriptionPanel"), "a running subscription is managed, not sold a pack");
  const offSale = fixture({ region: "in", membership: member("none"), plan: "plus" }); offSale.state.packs_sold = false;
  offSale.view.render(); await flush(); offSale.view.render();
  assert.equal(choices(offSale).length, 0); assert.equal(offSale.button("Get 2 full scans"), undefined, "no pack while the engine isn't selling them");
  assert.ok(offSale.find("SubscriptionPanel"));

  assert.equal(success.plans.discountedPrice(499, 50, "USD"), 250, "USD rounds half cents up");
  assert.equal(success.plans.discountedPrice(499, 25, "USD"), 374);
  assert.equal(success.plans.discountedPrice(100, 80, "USD"), 100, "USD minimum matches the server");
  assert.equal(success.plans.discountedPrice(49900, 25, "INR"), 37400, "INR retains whole-rupee pricing");

  const sdk = fixture();
  let options, script, approved = 0, closed = 0, disabled = 0, rejected = 0;
  sdk.context.document = {
    createElement: () => ({ dataset: {}, remove() {} }),
    body: { appendChild(value) {
      script = value;
      sdk.context.window.MyPentestPayPal = {
        FUNDING: { PAYPAL: "paypal" },
        Buttons(opts) {
          options = opts;
          return { isEligible: () => true, render: async () => { opts.onInit(null, { enable() {}, disable() { disabled++; } }); }, close: async () => { closed++; } };
        },
      };
      script.onload();
    } },
  };
  const SDKCheckout = sdk.load("components/mypentest/app/paypal-checkout.tsx").PayPalCheckout;
  const sdkView = runner(SDKCheckout, {
    clientId: "public-fixture-client", disabled: true, canStart: () => true,
    createOrder: async () => "SDKORDER", onApprove: async () => { approved++; }, onCancel() {}, onError() {},
  });
  sdkView.render(); await flush();
  const url = new URL(script.src);
  assert.equal(url.origin + url.pathname, "https://www.paypal.com/sdk/js");
  assert.equal(url.searchParams.get("currency"), "USD"); assert.equal(url.searchParams.get("intent"), "capture");
  assert.equal(script.dataset.namespace, "MyPentestPayPal"); assert.equal(options.fundingSource, "paypal");
  assert.equal(disabled, 1); options.onClick(null, { resolve() { throw new Error("disabled checkout started"); }, reject() { rejected++; } });
  assert.equal(rejected, 1);
  await options.onApprove({ orderID: "SDKORDER" }); assert.equal(approved, 1);
  sdkView.dispose(); await options.onApprove({ orderID: "SDKORDER" }); assert.equal(approved, 1, "disposed checkout cannot act for a different user");
  assert.equal(closed, 1);

  // PayPal's card button is extra: drawn when offered, and PayPal still works when it isn't or fails.
  for (const kind of ["offered", "refused", "broken"]) {
    const cards = fixture();
    const drawn = [];
    cards.context.document = {
      createElement: () => ({ dataset: {}, remove() {} }),
      body: { appendChild(value) {
        cards.context.window.MyPentestPayPal = {
          FUNDING: { PAYPAL: "paypal", CARD: "card" },
          Buttons: (opts) => ({
            isEligible: () => opts.fundingSource === "paypal" || kind !== "refused",
            render: async () => { if (opts.fundingSource === "card" && kind === "broken") throw new Error("no card form"); drawn.push(opts.fundingSource); },
            close: async () => {},
          }),
        };
        value.onload();
      } },
    };
    const CardCheckout = cards.load("components/mypentest/app/paypal-checkout.tsx").PayPalCheckout;
    const cardView = runner(CardCheckout, { clientId: "public-fixture-client", disabled: false, canStart: () => true, createOrder: async () => "ORDER", onApprove: async () => {}, onCancel() {}, onError() { throw new Error("a card problem reached the customer"); } });
    cardView.render(); await flush(); cardView.render();
    assert.deepEqual(drawn, kind === "offered" ? ["paypal", "card"] : ["paypal"], kind);
    const box = nodes(cardView.tree).find((node) => "inert" in (node.props ?? {}));
    assert.equal(box.props.inert, kind !== "offered", `card box when ${kind}`);
    assert.equal(nodes(cardView.tree).some((node) => node.props?.role === "alert"), false, `no error shown when the card is ${kind}`);
    cardView.dispose();
  }

  const broken = fixture();
  let sdkAttempts = 0;
  broken.context.document = {
    createElement: () => ({ dataset: {}, remove() {} }),
    body: { appendChild(value) {
      sdkAttempts++;
      if (sdkAttempts === 1) { value.onerror(); return; }
      broken.context.window.MyPentestPayPal = {
        FUNDING: { PAYPAL: "paypal" },
        Buttons: () => ({ isEligible: () => true, render: async () => {}, close: async () => {} }),
      };
      value.onload();
    } },
  };
  const BrokenCheckout = broken.load("components/mypentest/app/paypal-checkout.tsx").PayPalCheckout;
  const brokenView = runner(BrokenCheckout, {
    clientId: "public-fixture-client", disabled: false, canStart: () => true,
    createOrder: async () => "ORDER", onApprove: async () => {}, onCancel() {}, onError() {},
  });
  brokenView.render(); await flush(); brokenView.render();
  const retrySdk = nodes(brokenView.tree).find((node) => node.type === "button" && copy(node) === "Retry PayPal");
  assert.ok(retrySdk, "failed SDK download offers a retry"); retrySdk.props.onClick(); brokenView.render(); await flush(); brokenView.render();
  assert.equal(sdkAttempts, 2, "SDK load failure clears the failed loading promise");
  assert.equal(nodes(brokenView.tree).some((node) => node.props?.role === "alert"), false);
  brokenView.dispose();
  console.log("PASS: provider gating, pay-once or monthly choice, optional card button, region checkout, report unlocks, server-priced USD checkout, cancellation, same-order recovery, reload recovery, account isolation, currency rounding, and SDK lifecycle.");
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
