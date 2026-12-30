/* Buys, renews, fails, cancels and overlaps plans in a real browser, on this
 * site's built pages and the scanner's real API with fake payment providers.
 *
 *   export ENDPOINTRADAR_DATABASE_LOCKED=true; npm run build && npx next start -p 19310
 *   (scanner repo) PYTHONPATH="src;tests" python tests/checkout_server.py 19300
 *   SITE=http://localhost:19310 ENGINE=http://127.0.0.1:19300 node scripts/check-suite-checkout.cjs
 *
 * SHOTS=<folder> also saves pictures. No account, card or money is used:
 * sign-in, Razorpay and PayPal are answered here.
 */
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const { PDFDocument } = require("pdf-lib");
const { chromium } = require("playwright-core");
const { loadTs } = require("./load-ts.cjs");

const SITE = process.env.SITE ?? "http://localhost:19310";
const ENGINE = process.env.ENGINE ?? "http://127.0.0.1:19300";
for (const url of [SITE, ENGINE]) assert.ok(["localhost", "127.0.0.1"].includes(new URL(url).hostname), "Only a site and a scanner on this computer");

const RAZORPAY = `window.Razorpay = class { constructor(o) { this.o = o; } on() {} async open() {
  const answer = await window.testRazorpay(this.o.subscription_id, this.o.description);
  if (answer) this.o.handler(answer); else this.o.modal.ondismiss();
} };`;
const PAYPAL_CARD = `window.BugSnapsPayPalPlans = { FUNDING: { CARD: "card" }, Buttons: () => ({ isEligible: () => false, render: async () => {}, close: async () => {} }) };`;
const control = async (route, body) => {
  const answer = await fetch(`${ENGINE}/_test/${route}`, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : undefined);
  assert.equal(answer.status, 200, `${route}: ${await answer.clone().text()}`);
  return answer.json();
};

/** The site's own forwarding to the scanner (app/mypentest/api), so an address it does not pass on fails here too. */
const forwarding = loadTs({ "next/server": require("next/server") }, { process: { env: { MYPENTEST_ENGINE_URL: ENGINE, NODE_ENV: "test" } } })("app/mypentest/api/[...path]/route.ts");

let browser;
const customers = new Map();
/** One customer in their own browser. `old`: how a scanner without the new plans answers. */
async function customer(name, { width = 1280, old = false } = {}) {
  const uid = `${name}${Date.now().toString(36)}`; // the scanner remembers customers between runs
  const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  page.setDefaultTimeout(15_000);
  const me = { uid, page, errors: [], paying: { product: "", cycle: "monthly", trial: false }, dismiss: false, sid: "", description: "", context };
  customers.set(name, me);
  page.on("pageerror", (error) => me.errors.push(error.message));
  page.on("console", (line) => { if (/content security policy/i.test(line.text())) me.errors.push(line.text()); });
  page.on("dialog", (dialog) => void dialog.accept());
  await page.exposeFunction("testRazorpay", async (sid, description) => {
    Object.assign(me, { sid, description });
    if (me.dismiss) return null;
    const { signature } = await control(`pay/${sid}`, me.paying);
    return { razorpay_payment_id: "pay_Test0000000001", razorpay_subscription_id: sid, razorpay_signature: signature };
  });
  // Nothing leaves this computer unless it is answered here.
  await context.route((url) => url.origin !== SITE, async (route) => {
    const url = new URL(route.request().url());
    const json = (body) => route.fulfill({ contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(body) });
    if (url.host === "checkout.razorpay.com") return route.fulfill({ contentType: "text/javascript", body: RAZORPAY });
    if (url.host === "www.paypal.com" && url.pathname === "/sdk/js") return route.fulfill({ contentType: "text/javascript", body: PAYPAL_CARD });
    if (url.host === "www.paypal.com") {
      me.sid = url.searchParams.get("ba_token");
      const links = await control(`pay/${me.sid}`, { ...me.paying, trial: me.dismiss || me.paying.trial });
      const back = new URL(me.dismiss ? links.cancel_url : links.return_url);
      if (!me.dismiss) back.searchParams.set("subscription_id", me.sid);
      return route.fulfill({ contentType: "text/html", body: `<script>location.replace(${JSON.stringify(SITE + back.pathname + back.search)})</script>` });
    }
    if (url.host === "identitytoolkit.googleapis.com" || url.host === "securetoken.googleapis.com") {
      if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" } });
      const user = { localId: uid, email: `${uid}@example.com`, emailVerified: true, createdAt: "1", lastLoginAt: "1" };
      if (url.pathname.endsWith("accounts:lookup")) return json({ users: [user] });
      const { token } = await control(`token/${uid}`);
      return json({ ...user, idToken: token, access_token: token, id_token: token, refreshToken: "test", refresh_token: "test", expiresIn: "3600", expires_in: "3600" });
    }
    return route.abort();
  });
  await context.route(`${SITE}/mypentest/api/**`, async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const where = url.pathname.replace("/mypentest/api", "/api");
    if (old && /tools\/(pro|agency)\//.test(where)) return route.fulfill({ status: 404, contentType: "application/json", body: '{"error":"No such product."}' });
    const { NextRequest } = require("next/server");
    const answer = await forwarding[request.method()](
      new NextRequest(url, { method: request.method(), headers: { ...request.headers(), "x-forwarded-for": uid, "x-real-ip": uid }, body: request.postData() ?? undefined }),
      { params: Promise.resolve({ path: where.replace("/api/", "").split("/") }) },
    );
    let body = await answer.text();
    if (old) {
      const strip = (value) => { if (value && typeof value === "object") for (const key of Object.keys(value)) { if (["yearly_prices", "included", "includes"].includes(key)) delete value[key]; else strip(value[key]); } return value; };
      body = JSON.stringify(strip(JSON.parse(body)));
    }
    return route.fulfill({ status: answer.status, contentType: "application/json", body });
  });
  await context.route(`${SITE}/api/**`, (route) => route.fulfill({ status: 204, body: "" }));
  await page.addInitScript(() => localStorage.setItem("bugsnaps:cookie-consent:v3", "essential"));
  return me;
}

/** The site's own lock on the full email report, asked with this customer's sign-in. Only Google's check of it is skipped. */
const { accessFor } = loadTs({
  "firebase-admin/app": { getApps: () => [], initializeApp: () => ({}) },
  "firebase-admin/auth": { getAuth: () => ({ verifyIdToken: async () => ({ uid: "x", email: "x@example.com", email_verified: true }) }) },
}, { process: { env: { MYPENTEST_ENGINE_URL: ENGINE, NODE_ENV: "test" } } })("lib/email-exposure/access.ts");
async function emailReportOpen(uid) {
  const { token } = await control(`token/${uid}`);
  return (await accessFor(new Request(SITE, { headers: { authorization: `Bearer ${token}` } }))).premium;
}

/** Imports a result and saves its report the way a customer does. */
async function downloads(me) {
  await open(me, "/mypentest/app/import");
  await me.page.locator('input[type="file"]').first().setInputFiles({ name: "scan.sarif", mimeType: "application/json", buffer: Buffer.from(JSON.stringify({
    version: "2.1.0", $schema: "https://json.schemastore.org/sarif-2.1.0.json",
    runs: [{ tool: { driver: { name: "Example Tool", rules: [] } }, results: [{ ruleId: "missing-hsts", level: "warning", message: { text: "HSTS header is missing" }, locations: [{ physicalLocation: { artifactLocation: { uri: "https://shop.example/" } } }] }] }],
  })) });
  const subject = me.page.getByLabel(/What is this file about/);
  if (!(await subject.inputValue())) await subject.fill("shop.example");
  await press(me, "Show the result");
  await me.page.getByRole("button", { name: "Download PDF" }).waitFor();
  const save = async (name) => {
    const [file] = await Promise.all([me.page.waitForEvent("download"), me.page.getByRole("button", { name }).first().click()]);
    return { name: file.suggestedFilename(), content: await fs.readFile(await file.path()) };
  };
  const pdf = await save("Download PDF");
  await press(me, "Other files");
  return { pdf, html: await save(/web page|HTML/i) };
}

const text = (me) => me.page.locator("main").innerText();
const see = (me, words) => me.page.locator("main").getByText(words).first().waitFor();
const press = (me, name) => me.page.locator("main").getByRole("button", { name }).first().click();
const shot = async (me, name) => {
  if (process.env.SHOTS) await me.page.screenshot({ path: path.join(process.env.SHOTS, `${name}.png`), fullPage: true });
};
async function open(me, route) {
  await me.page.goto(SITE + route, { waitUntil: "domcontentloaded" });
  const email = me.page.getByPlaceholder("you@company.com");
  await Promise.race([email.waitFor(), me.page.locator("main").getByText(/Signed in as|Sign out|Plans/).first().waitFor()]).catch(() => {});
  if (await email.isVisible()) {
    const password = "test-only-password";
    await email.fill(`${me.uid}@example.com`);
    await me.page.locator('input[type="password"]').fill(password);
    await me.page.locator('input[type="password"]').press("Enter");
    await email.waitFor({ state: "hidden" });
  }
}
async function included(me, name) {
  for (const route of ["/phishing-detector/team", "/endpointradar/managed", "/mypentest/app/billing"]) {
    await open(me, route);
    await see(me, `Included in your ${name} plan`);
    const words = await text(me);
    assert.ok(!/Start 3-day free trial|Subscribe ·|one-time pass|Get 2 full scans/i.test(words), `${route} still sells something:\n${words}`);
  }
}
const overflow = (me) => me.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

const tests = {
  async "Pro in rupees: buy, use every tool, renew, fail, pay again, cancel"() {
    const me = await customer("proinr");
    me.paying = { product: "pro", cycle: "monthly", trial: false };
    await open(me, "/plans/pro?region=in");
    await see(me, "₹1,499 a month");
    assert.ok(!/free trial has|Start your 3-day/i.test(await text(me)));
    await shot(me, "pro-inr-before");
    await press(me, /Subscribe/);
    await see(me, "Your subscription is active");
    assert.equal(me.description, "₹1,499/month");
    await see(me, "Your tools are open");
    await shot(me, "pro-inr-active");
    await included(me, "BugSnaps Pro");
    await shot(me, "mypentest-included");
    assert.equal(await emailReportOpen(me.uid), true, "the full email report comes with Pro");
    assert.equal(await emailReportOpen(`${me.uid}x`), false, "and with nothing else");
    await control(`renew/${me.uid}/${me.sid}`, { product: "pro", cycle: "monthly", paid: true });
    await included(me, "BugSnaps Pro");
    await control(`renew/${me.uid}/${me.sid}`, { product: "pro", cycle: "monthly", paid: false });
    await open(me, "/plans/pro?region=in");
    await see(me, "Payment needed");
    await see(me, /Your last payment didn't go through/);
    assert.ok(!(await text(me)).includes("Your tools are open"));
    assert.equal(await emailReportOpen(me.uid), false, "an unpaid month opens nothing");
    await shot(me, "pro-inr-payment-needed");
    await control(`renew/${me.uid}/${me.sid}`, { product: "pro", cycle: "monthly", paid: true });
    await open(me, "/plans/pro?region=in");
    await see(me, "Your subscription is active");
    await press(me, /Cancel/);
    await see(me, /You won't be charged again/);
    assert.equal((await control("subscriptions"))[me.sid], "cancelled");
    await included(me, "BugSnaps Pro"); // The month they paid for stays open.
    return me;
  },
  async "Pro for a year in dollars through PayPal, after leaving PayPal once"() {
    const me = await customer("prousd", { width: 390 });
    me.paying = { product: "pro", cycle: "yearly", trial: false };
    await open(me, "/plans/pro?region=intl");
    await see(me, "US$19.99 a month");
    await press(me, /Yearly/);
    await see(me, "US$199.90 a year");
    await shot(me, "pro-usd-yearly-390");
    me.dismiss = true;
    await press(me, /Subscribe/);
    await see(me, "Subscription not started");
    assert.ok(!(await text(me)).includes("Your tools are open"));
    me.dismiss = false;
    await press(me, /Yearly/);
    await press(me, /Subscribe/);
    await see(me, "Your subscription is active");
    await see(me, "Your tools are open");
    assert.ok(!me.page.url().includes("subscription_id"), "the address must be cleaned");
    await included(me, "BugSnaps Pro");
    return me;
  },
  async "Agency from India: monthly in rupees, a year only in dollars, own name on reports"() {
    const me = await customer("agency");
    me.paying = { product: "agency", cycle: "yearly", trial: false };
    await open(me, "/plans/agency?region=in");
    await see(me, "₹2,499 a month");
    await press(me, /Yearly/);
    await see(me, "US$499.90 a year");
    await see(me, /Yearly is in US\$ through PayPal/);
    assert.ok(!/UPI or card/.test(await text(me)), "a year can't be paid in rupees");
    await shot(me, "agency-yearly-in");
    await press(me, /Subscribe/);
    await see(me, "Your subscription is active");
    await see(me, "Your name on reports");
    await me.page.getByLabel("Agency name").fill("  Northwind   Web <Care> ");
    await me.page.getByLabel(/Logo/).setInputFiles({ name: "logo.png", mimeType: "image/png", buffer: await me.page.screenshot({ clip: { x: 0, y: 0, width: 120, height: 40 } }) });
    await me.page.getByAltText("Your logo").waitFor();
    await press(me, "Save");
    await see(me, /now show Northwind Web Care/);
    await shot(me, "agency-active");
    const kept = await me.page.evaluate(() => JSON.parse(localStorage.getItem("bugsnaps:report-brand")));
    assert.equal(kept.name, "Northwind Web Care");
    assert.ok(kept.logo.width > 0);
    await me.page.reload();
    await me.page.getByLabel("Agency name").waitFor();
    assert.equal(await me.page.getByLabel("Agency name").inputValue(), "Northwind Web Care");
    const mine = await downloads(me);
    assert.match(mine.html.name, /^northwind-web-care-.*\.html$/);
    assert.match(mine.pdf.name, /^northwind-web-care-.*\.pdf$/);
    assert.equal((await PDFDocument.load(mine.pdf.content)).getAuthor(), "Northwind Web Care");
    assert.ok(mine.html.content.includes("Northwind Web Care") && mine.html.content.includes("data:image/png"));
    assert.ok(!/BugSnaps|MyPentest/i.test(mine.html.content.toString()), "our name is still in the report");
    await open(me, "/plans/agency?region=in");
    await press(me, "Use BugSnaps again");
    await see(me, /show BugSnaps MyPentest again/);
    assert.equal(await me.page.evaluate(() => localStorage.getItem("bugsnaps:report-brand")), null);
    return me;
  },
  async "A saved name does nothing without the Agency plan"() {
    const me = await customer("lapsed");
    await open(me, "/mypentest/app/billing");
    await me.page.evaluate(() => localStorage.setItem("bugsnaps:report-brand", JSON.stringify({ name: "Northwind", logo: null })));
    const files = await downloads(me);
    assert.match(files.pdf.name, /^bugsnaps-/);
    assert.ok(files.html.content.includes("BugSnaps MyPentest") && !files.html.content.includes("Northwind"));
    return me;
  },
  async "Agency monthly in rupees"() {
    const me = await customer("agencyinr", { width: 375 });
    me.paying = { product: "agency", cycle: "monthly", trial: false };
    await open(me, "/plans/agency?region=in");
    await press(me, /Subscribe/);
    await see(me, "Your subscription is active");
    assert.equal(me.description, "₹2,499/month");
    await included(me, "BugSnaps Agency");
    return me;
  },
  async "MyPentest for a year in rupees, with its trial"() {
    const me = await customer("mpinr");
    me.paying = { product: "mypentest", cycle: "yearly", trial: true };
    await open(me, "/mypentest/app/billing?region=in");
    const monthly = me.page.getByRole("radio", { name: /Every month/ });
    if (await monthly.count()) await monthly.check({ force: true });
    if (await me.page.getByRole("button", { name: /In India\? Pay in ₹/ }).count()) await press(me, /In India\? Pay in ₹/);
    await press(me, /Yearly/);
    await see(me, /Then ₹9,990 a year for 10 scans every month/);
    await shot(me, "mypentest-yearly");
    const pay = me.page.locator("main").getByRole("button", { name: /UPI or card/ });
    if (await pay.count()) await pay.first().click(); else await press(me, /free trial/i);
    await see(me, /free trial is running|free trial has started/);
    assert.match(me.description, /3-day free trial, then ₹9,990\/year/);
    await see(me, /then every year/);
    return me;
  },
  async "MyPentest for a year in dollars"() {
    const me = await customer("mpusd", { width: 430 });
    me.paying = { product: "mypentest", cycle: "yearly", trial: true };
    await open(me, "/mypentest/app/billing?region=intl");
    if (await me.page.getByRole("button", { name: /Use US\$/ }).count()) await press(me, /Use US\$/);
    await press(me, /Yearly/);
    await see(me, /US\$99\.90/);
    const other = me.page.locator("main").getByRole("button", { name: /Use PayPal/ });
    if (await other.count()) await other.first().click(); else await press(me, /free trial/i);
    await see(me, /free trial is running|free trial has started/);
    await see(me, /US\$99\.90/);
    return me;
  },
  async "PhishLens for a year, then Pro: nobody pays twice"() {
    const me = await customer("overlap");
    me.paying = { product: "phishlens", cycle: "yearly", trial: true };
    await open(me, "/phishing-detector/team?region=in");
    await press(me, /Yearly/);
    await press(me, /free trial/i);
    await see(me, /free trial is running|free trial has started/);
    const first = me.sid;
    await open(me, "/plans/pro?region=in");
    await press(me, /Subscribe/);
    await see(me, "You already pay for part of this");
    await me.page.locator("main").getByRole("link", { name: "PhishLens plan" }).waitFor();
    assert.equal(me.sid, first, "no second subscription may be created");
    await shot(me, "overlap");
    await open(me, "/phishing-detector/team?region=in");
    await press(me, /Cancel/);
    await see(me, /You won't be charged again/);
    me.paying = { product: "pro", cycle: "monthly", trial: false };
    await open(me, "/plans/pro?region=in");
    await press(me, /Subscribe/);
    await see(me, "Your subscription is active");
    await included(me, "BugSnaps Pro");
    return me;
  },
  async "Closing Razorpay charges nothing and leaves the plan closed"() {
    const me = await customer("closed", { width: 320 });
    me.dismiss = true;
    await open(me, "/plans/pro?region=in");
    await press(me, /Subscribe/);
    await see(me, /You closed the window before approving/);
    assert.ok(!(await text(me)).includes("Your tools are open"));
    return me;
  },
  async "The new pages with today's scanner"() {
    const me = await customer("oldapi", { old: true });
    await open(me, "/mypentest/app/billing?region=in");
    assert.ok(!/Yearly/.test(await text(me)), "a year is offered only when the scanner sells it");
    await open(me, "/phishing-detector/team?region=in");
    await see(me, /free trial/i);
    await open(me, "/plans/pro?region=in");
    await me.page.locator("main").getByRole("button", { name: "Try again" }).waitFor();
    assert.ok(!/Subscribe/.test(await text(me)));
    return me;
  },
  async "Nothing is wider than the screen, and prices follow the currency"() {
    const me = await customer("sizes");
    for (const width of [320, 375, 390, 430, 768, 1280]) {
      await me.page.setViewportSize({ width, height: 900 });
      for (const route of ["/pricing?region=in", "/pricing?region=intl", "/plans/pro?region=in", "/plans/agency?region=intl", "/refund-policy"]) {
        const answer = await me.page.goto(SITE + route, { waitUntil: "domcontentloaded" });
        assert.equal(answer.status(), 200, route);
        assert.ok(await overflow(me) <= 0, `${route} is ${await overflow(me)}px too wide at ${width}px`);
        if (route.startsWith("/pricing") && [390, 1280].includes(width)) {
          const words = await me.page.locator('section[aria-labelledby="suite-title"]').innerText();
          assert.match(words, route.endsWith("=in") ? /₹1,499[\s\S]*₹2,499[\s\S]*US\$499\.90/ : /US\$19\.99[\s\S]*US\$199\.90[\s\S]*US\$49\.99/);
          if (process.env.SHOTS) await me.page.locator('section[aria-labelledby="suite-title"]').screenshot({ path: path.join(process.env.SHOTS, `pricing-${width}-${route.split("=")[1]}.png`) });
        }
      }
    }
    assert.equal((await me.page.goto(`${SITE}/plans/constructor`)).status(), 404);
    return me;
  },
};

(async () => {
  // Without the graphics card: a busy driver can stop drawing test pages altogether.
  browser = await chromium.launch({ channel: "chrome", args: ["--disable-gpu"] });
  const only = process.env.ONLY;
  const queue = Object.entries(tests).filter(([name]) => !only || name.includes(only));
  let failed = 0;
  await Promise.all(Array.from({ length: 3 }, async () => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      const [name, run] = next;
      try {
        const me = await run();
        assert.deepEqual(me.errors, [], "errors on the page");
        console.log(`ok   ${name}`);
      } catch (error) {
        failed += 1;
        console.log(`FAIL ${name}\n     ${String(error.stack).split("\n").slice(0, 14).join("\n     ")}`);
        const { page } = customers.get(/customer\("(\w+)"/.exec(run.toString())[1]);
        console.log(`     at ${page.url()}\n     ${(await page.locator("body").innerText().catch(() => "")).slice(0, 900).replace(/\n+/g, " | ")}`);
      }
    }
  }));
  await browser.close();
  console.log(failed ? `${failed} failed` : "All passed");
  process.exit(failed ? 1 : 0);
})();
