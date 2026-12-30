// Public pages only. No sign-in, payment submission, location overrides or real device data.
"use strict";
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");

const origin = "https://bugsnaps.in";
const destinations = ["/mypentest/app/billing", "/phishing-detector/team", "/endpointradar/managed"];

async function run() {
  assert.deepEqual(process.argv.slice(2), ["--production"], "Run explicitly with --production");
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    page.setDefaultTimeout(25000);
    const errors = [];
    page.on("pageerror", error => errors.push(error.name));
    // Output only the country. A hosted runner may be outside the US.
    const trace = await page.goto("https://www.cloudflare.com/cdn-cgi/trace");
    assert.equal(trace.status(), 200);
    const country = (await trace.text()).match(/^loc=([A-Z]{2})\s*$/m)?.[1];
    assert.ok(country && country !== "XX", "Could not verify runner country");
    console.log("Runner network country:", country);
    const region = country === "IN" ? "in" : "intl";

    async function visit(path) {
      const response = await page.goto(origin + path, { waitUntil: "domcontentloaded", timeout: 45000 });
      assert.equal(response.status(), 200, path);
      assert.equal(page.url(), origin + path);
    }
    const click = name => page.getByRole("button", { name, exact: true }).first().click();
    await visit("/");
    await click("Essential only");
    await page.getByRole("button", { name: "Essential only" }).waitFor({ state: "hidden" });
    const quickTools = page.getByRole("navigation", { name: "Free security tools" });
    for (const target of ["/free-website-security-check", "/phishing-detector", "/email-breach-check", "/endpointradar/scan", "/wifi-device-checker"]) {
      assert.equal(await quickTools.locator('a[href="' + target + '"]').count(), 1, target);
    }
    await click("Products");
    const menu = page.locator("#product-navigation");
    for (const target of ["/mypentest", "/endpointradar", "/phishing-detector", "/myrecon", "/wifi-device-checker", "/products"]) {
      assert.ok(await menu.locator('a[href="' + target + '"]').isVisible(), target);
    }
    await menu.locator('a[href="/endpointradar"]').click();
    await page.waitForURL(origin + "/endpointradar");
    await click("Office printer");
    assert.match(await page.locator(".er-detail").innerText(), /192\.0\.2\.28/);
    await page.getByText("Check my Wi-Fi", { exact: true }).first().click();
    await page.waitForURL(origin + "/wifi-device-checker");
    await click("Try a demo");
    await page.locator(".wifi-output li").first().waitFor();
    assert.equal(await page.locator(".wifi-output li").count(), 5);
    console.log("PASS product navigation, free tools, EndpointRadar demo and Wi-Fi comparison");

    async function checkOffers(choice) {
      const usd = choice === "intl";
      const grid = page.locator('section[aria-labelledby="per-tool-title"]');
      const prices = (await grid.innerText()).split(/\s+/);
      assert.match(await page.locator("body").innerText(), usd ? /pay US\$4\.99 once for 2 full scans, or US\$9\.99 a month/ : /pay ₹499 once for 2 full scans, or ₹999 a month/);
      for (const price of usd ? ["US$9.99", "US$0.99", "US$3.99"] : ["₹999", "₹99", "₹399"]) {
        assert.ok(prices.includes(price), "Missing regional offer " + price);
      }
      for (const path of destinations) {
        assert.equal(await grid.locator('a[href="' + path + '?region=' + choice + '"]').count(), 1);
        const other = usd ? "in" : "intl";
        assert.equal(await page.locator('a[href="' + path + '?region=' + other + '"]').count(), 0);
      }
    }
    await visit("/pricing");
    await checkOffers(region);
    console.log("PASS default pricing without overrides:", region === "intl" ? "USD" : "INR");
    for (const choice of region === "in" ? ["intl", "in"] : ["in", "intl"]) {
      await click(choice === "in" ? "₹ INR" : "US$ USD");
      await page.waitForURL(origin + "/pricing?region=" + choice + "#per-tool-title", { waitUntil: "domcontentloaded" });
      await checkOffers(choice);
    }
    console.log("PASS both currency changes and subscription links");
    for (const path of destinations) {
      await visit(path + "?region=intl");
      // The header also says "Sign in", hidden in the menu on phones.
      await page.getByRole("button", { name: /continue with google/i }).first().waitFor();
      assert.doesNotMatch(await page.locator("body").innerText(), /setup is pending/i);
      console.log("PASS public sign-in screen", path);
    }
    await visit("/small-business-cybersecurity-tools");
    const calculator = page.locator("#estimate");
    const boxes = calculator.getByRole("checkbox");
    await boxes.first().waitFor();
    assert.equal(await boxes.count(), 3);
    const totals = ["US$9.99", "US$10.98", "US$14.97"];
    for (const [index, total] of totals.entries()) {
      await boxes.nth(index).check();
      await calculator.getByText(total, { exact: true }).and(calculator.locator("[aria-live]")).waitFor();
    }
    console.log("PASS USD monthly calculator and all intermediate totals");
    assert.deepEqual(errors, [], "Unexpected browser exception");
    console.log("PASS storefront from " + country + ". No financial transaction attempted.");
  } finally {
    await browser.close();
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
