// Run against a local production build with playwright-core and Chrome available.
// All API requests are intercepted. No scans, account creation or login are performed.
"use strict";
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const origin = "http://127.0.0.1:" + Number(process.argv[2] || 3156);
const report = {
  domain: "example.com", grade: "B", score: 86,
  counts: { info: 0, low: 1 }, passes: [], unchecked: [],
  findings: [{ id: "fixture", severity: "low", category: "website", title: "Sample issue",
    detail: "An example result.", remediation: "Example recommendation." }],
};

async function test() {
  const browser = await chromium.launch({ channel: "chrome", args: ["--disable-gpu"] });
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 900 }, serviceWorkers: "block" });
    page.setDefaultTimeout(35000);
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    let requests = 0, release;
    const delay = new Promise(resolve => { release = resolve; });
    await page.route("**/*", async route => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) return route.abort();
      if (url.pathname === "/api/security-check") {
        requests++;
        if (requests === 1) await delay;
        return route.fulfill({ json: { report } });
      }
      if (url.pathname.startsWith("/api/")) return route.fulfill({ status: 204 });
      return route.continue();
    });
    const click = name => page.getByRole("button", { name, exact: true }).first().click();
    const visit = async path => {
      const response = await page.goto(origin + path, { timeout: 90000 });
      assert.equal(response.status(), 200);
    };
    await visit("/");
    await click("Essential only");
    await click("Pause animation");
    await click("Resume animation");
    await click("Try an example");
    for (const [name, path] of [
      ["Website", "/free-website-security-check"], ["SSL certificate", "/ssl-certificate-checker"],
      ["Email security", "/spf-dmarc-checker"], ["Headers", "/security-headers-checker"],
    ]) {
      await click(name);
      assert.equal(await page.locator(".mini-report a").getAttribute("href"), path);
      await page.locator(".mini-report summary").first().click();
    }
    assert.equal(requests, 0);
    await click("Close example");
    await page.keyboard.press("Control+k");
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("textbox").fill("certificate");
    await page.keyboard.press("ArrowDown");
    assert.equal(await dialog.locator(":focus").getAttribute("href"), "/ssl-certificate-checker");
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    console.log("PASS motion, examples without requests, finder and keyboard navigation");
    await page.locator(".scan-deck input").fill("example.com");
    await click("Scan for free");
    await page.waitForURL(origin + "/security-headers-checker?domain=example.com#checker");
    await click("Cancel check");
    release();
    await click("Check my site free");
    await page.locator(".report-grade").waitFor();
    assert.equal(requests, 2);
    await page.getByRole("group", { name: "Filter results" }).getByText("Email").click();
    assert.equal(await page.getByText("Sample issue").count(), 0);
    await page.getByRole("group", { name: "Filter results" }).getByText("All").click();
    await page.getByText("Sample issue").click();
    await page.getByText("Example recommendation.").waitFor();
    await page.getByRole("link", { name: "Sign in & save report" }).click();
    await page.waitForURL(origin + "/my-sites?site=example.com");
    assert.equal(await page.evaluate(() => sessionStorage.getItem("bugsnaps:save-site")), "example.com");
    assert.match(await page.locator("h1").innerText(), /example.com/);
    console.log("PASS check handoff, cancellation, retry, filter, fixes and save intent");
    await page.setViewportSize({ width: 360, height: 810 });
    await click("Continue with email");
    await click("Create account");
    await page.locator(".signin-card").getByRole("alert").filter({ hasText: "Enter a valid email" }).waitFor();
    await click("Show password");
    assert.equal(await page.locator("input[autocomplete=new-password]").getAttribute("type"), "text");
    await click("Hide password");
    await click("Sign in");
    await click("Forgot password?");
    await page.getByRole("button", { name: "Send reset link" }).waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
    console.log("PASS mobile registration, validation, password visibility, sign-in and reset controls");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await visit("/pricing");
    assert.equal(await page.locator(".motion-switch").isVisible(), false);
    await click("Several tools");
    await page.locator(".plan-choice a").click();
    await page.waitForURL(origin + "/pricing#suite-title");
    await visit("/guides/api-security-test-cases");
    await page.evaluate(() => scrollTo(0, 1300));
    await page.locator(".reading-tools summary").click();
    const first = page.locator(".reading-tools nav a").first();
    const hash = await first.getAttribute("href");
    await first.click();
    await page.waitForURL(origin + "/guides/api-security-test-cases" + hash);
    console.log("PASS reduced motion, plan selection and mobile guide navigation");
    // A dark OS preference must not turn individual tools into dark islands.
    await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
    for (const path of ["/", "/mypentest/app", "/my-sites", "/phishing-detector",
      "/email-breach-check", "/wifi-device-checker", "/endpointradar/app",
      "/endpointradar-console/index.html", "/mypentest/example-report"]) {
      await visit(path);
      const layout = await page.evaluate(async () => {
        await document.fonts.ready;
        const panels = [...document.querySelectorAll("body, main, header, section, article, footer, form, .panel, .tool-panel, .signin-card")];
        const dark = panels.filter(el => {
          if (el.offsetWidth < innerWidth * 0.65 || el.offsetHeight < 65) return false;
          const rgb = getComputedStyle(el).backgroundColor.match(/^rgb\((\d+), (\d+), (\d+)\)$/);
          return rgb && Math.max(...rgb.slice(1).map(Number)) < 145;
        });
        return {
          scheme: getComputedStyle(document.documentElement).colorScheme,
          overflow: document.documentElement.scrollWidth - innerWidth,
          dark: dark.map(el => el.tagName + "." + el.className),
        };
      });
      assert.deepEqual(layout, { scheme: "light", overflow: 0, dark: [] }, path);
    }
    console.log("PASS light panels and mobile widths with a dark OS preference");
    assert.deepEqual(errors, []);
  } finally { await browser.close(); }
}
test().catch(error => { console.error(error); process.exitCode = 1; });
