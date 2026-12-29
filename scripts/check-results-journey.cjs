/* Walks through MyPentest results in a real browser with a made-up account:
 * dashboard, result, downloads, saved results, an imported list of software, and
 * the pages for scans that failed or are gone.
 *
 * Firebase, the engine and the public databases are answered here, so nothing
 * real is contacted. Needs playwright-core and Chrome. Run it against a local server:
 *
 *   node scripts/check-results-journey.cjs http://localhost:3000 [screenshot folder]
 */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright-core");
const { loadTs } = require("./load-ts.cjs");
const { report, finding, osvRecord, sarif } = require("./assurance-benchmark.cjs");

const { lookUp, KEV_URL } = loadTs()("lib/mypentest/assurance/lookup.ts");

const base = process.argv[2];
const shots = process.argv[3];
assert.match(base ?? "", /^http:\/\/(localhost|127\.0\.0\.1):\d+$/, "Pass a local server address");

const WIDTHS = [320, 375, 390, 430, 768, 1280];
const ASSET = "shop.example";
const NEW = "scan_aaaaaaaaaaaa", OLD = "scan_bbbbbbbbbbbb", FAILED = "scan_cccccccccccc", GONE = "scan_dddddddddddd";
const ago = (hours) => new Date(Date.now() - hours * 3_600_000).toISOString();

/* ── Two scans of one made-up site. A public file was removed in between, and a cookie is new. ── */

const hsts = finding({ rule: "http.hsts.missing", severity: "medium", title: "HSTS header is missing", at: `https://${ASSET}/` });
const cookie = finding({ rule: "http.cookie.no-httponly", severity: "low", score: 3.1, title: "Cookie without HttpOnly", at: `https://${ASSET}/account`, summary: "Set-Cookie: cart=1; Path=/" });
const env = finding({ rule: "exposure.env", severity: "critical", score: 9.8, title: "Environment file is public", at: `https://${ASSET}/.env`, window: "Act now" });
const looked = { listed: true, pages: ["/", "/account"], asked: { "*": ["/app.js"], "exposure.files": ["/.env"] } };
const reports = {
  [OLD]: { ...report([env, hsts], { id: OLD, ...looked }), asset: ASSET, started_at: ago(20.1), finished_at: ago(20) },
  [NEW]: {
    ...report([hsts, cookie], { id: NEW, ...looked }), asset: ASSET, started_at: ago(1.1), finished_at: ago(1),
    unchecked: [
      { rule_id: "transport.tls", title: "Transport security configuration", reason: "The page took too long to answer.", location: `https://${ASSET}/` },
      { rule_id: "authz.idor", title: "Broken object-level authorization", reason: "No identities were supplied.", location: `https://${ASSET}/account`, needs: "test-account" },
    ],
  },
};
const scan = (id, state, more = {}) => ({ id, asset: ASSET, targets: [], target_count: 1, state, phase: state, progress: "", checks_done: 1, checks_total: 1, error: null, started_at: ago(1.1), finished_at: ago(1), counts: { critical: 0, high: 0, medium: 1, low: 1, info: 0 }, ...more });
const state = {
  dns_verification: true, checks: [], intelligence: {}, ai_model: null,
  authorizations: [{ id: "auth-1", asset: ASSET, status: "valid", scope: { includes: [{ host: ASSET }] }, tier_ceiling: "passive", expires_at: ago(-900), verified_at: ago(30), attester: {} }],
  scans: [scan(NEW, "done"), scan(OLD, "done", { started_at: ago(20.1), finished_at: ago(20) }), scan(FAILED, "failed", { asset: "old.example.com" })],
  account: { uid: "fixture-user", email: null, email_verified: true, subscription: null, trial: null, usage: { scans_used: 2, window_days: 30, active_jobs: 0 }, plan: { name: "monthly", title: "Monthly", price: 99900, max_scans: null, scan_window_days: 30, severities: ["critical", "high", "medium", "low", "info"], max_concurrent_scans: 2, max_targets_per_scan: 200, max_crawl_pages: 500, allow_active_safe: true, period_days: 30 } },
};

/* ── One made-up advisory ── */

const FLAW = { ...osvRecord("GHSA-aaaa-bbbb-cccc", [["npm", "demo-cart", { semver: [["0", "2.0.0"]] }]], { aliases: ["CVE-2099-0001"], summary: "Demo flaw in the cart" }), database_specific: { severity: "HIGH" } };
const source = async ({ url, body }) => {
  if (url.endsWith("/querybatch")) return { results: body.queries.map((query) => (query.package.name === "demo-cart" ? { vulns: [{ id: FLAW.id }] } : {})) };
  if (url.includes("/vulns/")) return FLAW;
  if (url === KEV_URL) return { dateReleased: "2026-12-20T00:00:00Z", vulnerabilities: [] };
  return { data: [] };
};
const LOCK = JSON.stringify({ name: "web-shop", lockfileVersion: 3, packages: { "": { name: "web-shop", dependencies: { "demo-cart": "^1.0.0", "@mine/private-tool": "1.0.0", "demo-fine": "3.0.0" } }, "node_modules/demo-cart": { version: "1.4.0" }, "node_modules/@mine/private-tool": { version: "1.0.0" }, "node_modules/demo-fine": { version: "3.0.0" } } });

const part = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
const now = Math.floor(Date.now() / 1000);
const token = `${part({ alg: "none" })}.${part({ sub: "fixture-user", user_id: "fixture-user", iat: now, exp: now + 3600 })}.x`;

async function main() {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "chrome" });
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce", acceptDownloads: true });
    // The cookie choice is made, so its bar doesn't cover anything.
    await context.addInitScript(() => { try { localStorage.setItem("bugsnaps:cookie-consent:v3", "essential"); } catch { /* Private window. */ } });
    const errors = [], outside = [], lookups = [];
    /** The engine deletes results after 24 hours. */
    let deleted = false;

    await context.route((url) => !/^(localhost|127\.0\.0\.1)$/.test(url.hostname), (route) => {
      const { hostname } = new URL(route.request().url());
      // Firebase, which signs people in, loads a script from apis.google.com.
      if (!/(^|\.)googleapis\.com$|^apis\.google\.com$/.test(hostname)) outside.push(route.request().url());
      return route.abort();
    });
    const cors = { "access-control-allow-origin": base, "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
    await context.route(/googleapis\.com/, (route) => {
      const url = route.request().url();
      const user = { localId: "fixture-user", email: "fixture@example.test", emailVerified: true, providerUserInfo: [] };
      const json = /accounts:sign(Up|InWithPassword)/.test(url) ? { idToken: token, refreshToken: "fixture", expiresIn: "3600", ...user } : url.includes("accounts:lookup") ? { users: [user] } : {};
      return route.fulfill({ status: 200, headers: cors, json });
    });
    await context.route(/\/mypentest\/api\//, async (route) => {
      const url = new URL(route.request().url()).pathname;
      if (url.endsWith("/advisories")) {
        const body = route.request().postDataJSON();
        lookups.push(body);
        return route.fulfill({ json: await lookUp(body.packages, source) });
      }
      if (url.endsWith("/state")) return route.fulfill({ json: deleted ? { ...state, scans: [] } : state });
      const id = /\/scans\/(scan_[a-z0-9]+)$/.exec(url)?.[1];
      if (id === FAILED) return route.fulfill({ json: scan(FAILED, "failed", { asset: "old.example.com", error: "The site stopped answering.", error_reference: "E-12345678" }) });
      if (id && reports[id] && !deleted) return route.fulfill({ json: scan(id, "done", { report: reports[id] }) });
      return route.fulfill({ status: id ? 404 : 503, json: { error: id ? "No such scan." : "Not part of this check." } });
    });

    const page = await context.newPage();
    page.setDefaultTimeout(40000);
    page.on("pageerror", (error) => errors.push(String(error.stack ?? error)));
    page.on("console", (message) => { if (message.type() === "error" && /hydrat|did not match|unique "key"|validateDOMNesting/i.test(message.text())) errors.push(message.text()); });

    /** No sideways scrolling at any width, and a picture when a folder was given. */
    const look = async (name) => {
      const { width, height } = page.viewportSize();
      for (const next of WIDTHS) {
        await page.setViewportSize({ width: next, height });
        const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        assert.ok(over <= 0, `${name} is ${over}px too wide at ${next}px`);
        if (shots && (next === 375 || next === 1280)) await page.screenshot({ path: path.join(shots, `results-${name}-${next}.png`), fullPage: true });
      }
      await page.setViewportSize({ width, height });
    };
    const panel = page.locator("[role=tabpanel]:not([hidden])");
    const text = async (locator = page.locator("main")) => (await locator.first().innerText()).replace(/\s+/g, " ");
    const tab = async (name) => { await page.getByRole("tab", { name: new RegExp(`^${name}`) }).click(); await panel.waitFor(); };
    const save = async (button) => {
      const [download] = await Promise.all([page.waitForEvent("download"), button.click()]);
      return { name: download.suggestedFilename(), bytes: fs.readFileSync(await download.path()) };
    };

    /* Signing in */
    await page.goto(`${base}/mypentest/app/new`);
    await page.getByRole("heading", { name: "Create your free account" }).waitFor();
    await page.getByPlaceholder("you@company.com").fill("fixture@example.test");
    await page.getByPlaceholder("At least 8 characters").fill("fixture-password");
    await page.getByRole("button", { name: "Create account", exact: true }).click();
    await page.getByRole("button", { name: "Sign out" }).waitFor({ state: "attached" });

    /* The dashboard answers how the site is doing and what to do first */
    await page.goto(`${base}/mypentest/app`);
    await page.getByRole("link", { name: "Open the result" }).waitFor();
    await page.getByText(/^Resolved since/).waitFor();
    const dashboard = await text();
    assert.match(dashboard, /Changes to make 2 Resolved since .{10,30}? 1 Issues still open 1 New issues 1/);
    assert.match(dashboard, new RegExp(ASSET.replace(/\./g, "\\.")));
    assert.match(dashboard, /Some things to improve/);
    assert.match(dashboard, /partial result/i, "the dashboard says that a check is missing");
    assert.match(dashboard, /Start here/);
    assert.ok(!/undefined|NaN|\[object/.test(dashboard));
    await look("dashboard");

    /* The result */
    await page.getByRole("link", { name: "Open the result" }).click();
    await page.getByRole("heading", { level: 1, name: new RegExp(ASSET.replace(/\./g, "\\.")) }).waitFor();
    assert.match(await text(), /This is a partial result: 1 check could not be completed on 1 page\./);
    await page.getByRole("heading", { name: "Since last time" }).waitFor();
    await look("overview");

    await tab("To do");
    assert.equal(await panel.locator("ol > li").count(), 2, "one line for each change");
    await look("to-do");

    await tab("Issues");
    const issues = panel.locator("details.group");
    assert.equal(await issues.count(), 2);
    assert.ok(!(await text(panel)).includes("HSTS"), "simple words first");
    await page.getByRole("button", { name: "Technical", exact: true }).click();
    assert.ok((await text(panel)).includes("HSTS header is missing"));
    await panel.getByRole("searchbox").fill("httponly");
    await panel.getByText("1 issue of 2").waitFor();
    await issues.first().locator("summary").first().click();
    // The value of a cookie is a secret, even in a result that only its owner opens.
    const seen = panel.getByText("Set-Cookie: cart=[hidden]; Path=/").first();
    await seen.waitFor();
    await look("issue-technical");
    await page.getByRole("button", { name: "Simple words" }).click();
    await seen.waitFor({ state: "hidden" });
    await panel.getByText("What the check saw").click();
    await seen.waitFor();
    await look("issue");

    // The owner's word is kept apart from what a check has shown.
    await panel.getByLabel("Your status", { exact: true }).last().selectOption("fixed");
    await panel.getByText("Only a new check can move this to the resolved list.").waitFor();
    await panel.getByRole("button", { name: "Clear filters" }).click();
    await page.getByRole("button", { name: "Simple words" }).click();

    await tab("Changes");
    const changes = await text(panel);
    assert.match(changes, /1 issue was resolved, 1 issue is still open and 1 issue is new/);
    assert.match(changes, /Make sure that every password and key in it was changed/, "a closed leak is not the end of it");
    await look("changes");
    await tab("Coverage");
    const coverage = await text(panel);
    assert.match(coverage, /did not finish/i);
    assert.match(coverage, /The site took too long to answer\. 1 check/);
    assert.match(coverage, /What this scan couldn't settle .*another user's information/, "an open question is not a check that failed");
    assert.ok(!/authorization|identities/i.test(coverage), "no technical terms in simple words");
    assert.match(coverage, /ran on 2 pages\./, "names that the scan tried are not counted as pages");
    assert.match(coverage, /Pages that were visited https:\/\/shop\.example\/ https:\/\/shop\.example\/account Other addresses that we tried .{80,400}? Show the 2 addresses/);
    await panel.getByRole("button", { name: "Show the 2 addresses" }).click();
    await panel.getByText(`https://${ASSET}/.env`, { exact: true }).waitFor();
    await look("coverage");

    /* Files */
    const stem = `bugsnaps-${ASSET}-${reports[NEW].finished_at.slice(0, 10)}`;
    const pdf = await save(page.getByRole("button", { name: "Download PDF" }));
    assert.equal(pdf.name, `${stem}.pdf`);
    assert.equal(pdf.bytes.subarray(0, 5).toString(), "%PDF-");
    await page.getByRole("button", { name: "Other files" }).click();
    for (const [name, ending, holds] of [
      ["Web page", ".html", /<!doctype html>[\s\S]*This is a partial result/],
      ["To-do list", "-to-do.md", /1 change is left out because of a note in BugSnaps[\s\S]*- \[ \] /],
      ["Developer tickets (Markdown)", "-tickets.md", /shop\.example/],
      ["Developer tickets (CSV)", "-tickets.csv", /,https:\/\/shop\.example\/,[\s\S]*BugSnaps result for shop\.example[\s\S]*This is a partial result/],
      ["Markdown report", ".md", /^# Security assessment: shop\.example/],
      ["Scan data (JSON)", ".json", new RegExp(`"scan_id": "${NEW}"`)],
      ["SARIF", ".sarif", /"version": "2\.1\.0"/],
    ]) {
      const file = await save(page.getByRole("button", { name: new RegExp(`^${name.replace(/[()]/g, "\\$&")}`) }));
      assert.equal(file.name, `${stem}${ending}`);
      assert.match(file.bytes.toString("utf8"), holds, name);
    }
    await page.getByRole("button", { name: "Other files" }).click();

    /* Keeping results on the device, only when asked */
    assert.equal(await page.evaluate(async () => (await indexedDB.databases()).filter((item) => /bugsnaps/i.test(item.name)).length), 0, "nothing is kept before it is asked for");
    await page.getByRole("button", { name: "Keep on this device" }).click();
    await page.getByText("Kept on this device until").waitFor();
    deleted = true;
    await page.reload();
    await page.getByText("This result is no longer here").waitFor();
    await look("gone");
    await page.getByRole("link", { name: "Open the saved result" }).click();
    await page.getByRole("tab", { name: /^Issues/ }).waitFor();
    assert.ok((await text()).includes("Some things to improve"));
    await tab("To do");
    assert.match(await text(panel), /Fixed, waiting for a check/, "the owner's note was kept too");
    await page.getByRole("button", { name: "Other files" }).click();
    assert.equal(await page.getByRole("button", { name: /^Scan data/ }).count(), 0, "a saved copy has no scan data to give");

    /* An imported list of software */
    await page.goto(`${base}/mypentest/app/import`);
    await page.getByRole("heading", { name: "Import a file" }).waitFor();
    await look("import");
    const choose = (name, content) => page.getByLabel("Choose a file to import").setInputFiles({ name, mimeType: "application/json", buffer: Buffer.from(content) });
    await choose("notes.txt", "Just some words.");
    await page.getByText("This file can't be used").waitFor();
    await choose("package-lock.json", LOCK);
    await page.getByRole("heading", { name: "This is what we read" }).waitFor();
    assert.match(await text(), /Software listed 3 packages/);
    await look("import-about");
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByLabel("Hold back private packages (optional)").fill("@mine/");
    await page.getByText("1 package is held back.").waitFor();
    assert.equal(lookups.length, 0, "nothing is sent before the button is pressed");
    await look("import-look-up");
    await page.getByRole("button", { name: "Look up 2 packages" }).click();
    await page.getByRole("tab", { name: /^Issues/ }).waitFor();
    assert.deepEqual(lookups, [{ packages: [{ ecosystem: "npm", name: "demo-cart", version: "1.4.0" }, { ecosystem: "npm", name: "demo-fine", version: "3.0.0" }] }], "only names and versions leave the device, and not the ones held back");
    const imported = await text();
    assert.match(imported, /This is a partial result: the lookup of known flaws is incomplete/);
    await tab("Coverage");
    assert.match(await text(panel), /You held back 1 package, so it was not looked up/);
    await tab("Issues");
    assert.match(await text(panel), /demo-cart 1\.4\.0/);
    assert.equal(await issues.count(), 1, "a package without an advisory is not a finding");
    await look("imported");

    // A report that another tool made is not presented as ours.
    await page.goto(`${base}/mypentest/app/import`);
    await choose("other.sarif", sarif("Example Tool", [{ ruleId: "js/x", level: "error", text: "A problem in the code", at: "src/a.js:1" }]));
    await page.getByLabel("What is this file about?").fill("Web shop");
    await page.getByRole("button", { name: "Show the result" }).click();
    await page.getByRole("tab", { name: /^Issues/ }).waitFor();
    assert.match(await text(), /BugSnaps did not run/);

    /* Saved results: a list, and a way to delete them all */
    await page.goto(`${base}/mypentest/app/history`);
    await page.getByRole("heading", { name: ASSET }).waitFor();
    await page.getByRole("heading", { name: "Web shop" }).waitFor();
    await look("saved");
    await page.getByRole("button", { name: "Delete everything" }).click();
    await page.getByRole("button", { name: "Delete everything", exact: true }).click();
    await page.getByRole("button", { name: "Keep results on this device" }).waitFor();
    assert.equal(await page.evaluate(async () => (await indexedDB.databases()).filter((item) => /bugsnaps/i.test(item.name)).length), 0, "nothing is left on the device");

    /* Scans without a result */
    await page.goto(`${base}/mypentest/app/assessment?id=${FAILED}`);
    await page.getByRole("heading", { name: "The scan did not finish" }).waitFor();
    assert.match(await text(), /The site stopped answering\. There is no result, so this says nothing about your site\..*E-12345678/);
    await look("failed");
    await page.goto(`${base}/mypentest/app/assessment?id=${GONE}`);
    await page.getByRole("heading", { name: "This result is no longer here" }).waitFor();

    assert.deepEqual(errors, [], "Unexpected browser errors");
    assert.deepEqual(outside, [], "nobody but the sign-in service was contacted");
    console.log("PASS: dashboard, result in both wordings, search, status, changes, coverage, 8 downloads, saved results, a deleted scan, an imported list with a look-up, another tool's report, deleting everything and scans without a result, at 320-1280px.");
  } finally {
    await browser.close();
  }
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
