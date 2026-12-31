// Check the public replay against the archived run, without making any scanner requests.
// Run with Chrome and playwright-core available, passing the local site port.
"use strict";
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const archive = require("../public/benchmarks/mypentest-web-flaws-2026-12-29.json");
const origin = "http://127.0.0.1:" + Number(process.argv[2] || 3156);

async function check() {
  const run = archive.runs.unseen;
  assert.equal(run.results.length, run.cases);
  assert.equal(run.results.filter(row => row.found).length, run.found);
  assert.equal(run.results.filter(row => row.repaired_flaw_still_reported).length, 0);
  assert.equal(run.repaired_flaw_still_reported, 0);
  const browser = await chromium.launch({ channel: "chrome", args: ["--disable-gpu"] });
  try {
    const page = await browser.newPage({ reducedMotion: "no-preference", serviceWorkers: "block" });
    await page.route("**/*", route => {
      const url = new URL(route.request().url());
      return url.origin === origin && !url.pathname.startsWith("/api/") ? route.continue() : route.abort();
    });
    await page.goto(origin + "/#benchmark", { timeout: 120000 });
    const consent = page.getByRole("button", { name: "Essential only" });
    if (await consent.isVisible()) await consent.click();
    const board = page.locator("#benchmark");
    await board.scrollIntoViewIfNeeded();
    const cells = board.locator(".test-cells button");
    assert.equal(await cells.count(), run.cases);
    assert.equal(await board.locator("h2").innerText().then(s => s.replace(/\s+/g, " ")),
      "We planted " + run.cases + " flaws. MyPentest caught " + run.found + ".");
    for (const [i, row] of run.results.entries()) {
      const cell = cells.nth(i);
      assert.equal(await cell.getAttribute("data-hit"), String(row.found));
      await cell.press("Enter");
      assert.equal(await board.locator(".test-detail strong").textContent(), row.name);
    }
    const replay = board.getByRole("button", { name: "Replay" });
    for (const motion of ["no-preference", "reduce"]) {
      await page.emulateMedia({ reducedMotion: motion });
      await replay.click();
      assert.equal(await board.locator(".test-cells").evaluate(el =>
        el.getAnimations({ subtree: true }).some(a => a.animationName === "show-result")), motion !== "reduce");
    }
    console.log("PASS published test cases, score, repaired controls, keyboard selection and motion");
  } finally {
    await browser.close();
  }
}
check().catch(error => { console.error(error); process.exitCode = 1; });
