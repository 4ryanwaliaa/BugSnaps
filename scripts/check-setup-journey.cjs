/* Walks the MyPentest setup in a real browser with a made-up account.
 * Firebase and the engine are answered here, so nothing real is contacted.
 * Run against a local dev server: node scripts/check-setup-journey.cjs http://localhost:3000 [screenshot folder]
 */
const assert = require("node:assert/strict");
const path = require("node:path");
const { chromium } = require("playwright-core");

const base = process.argv[2];
const shots = process.argv[3];
assert.match(base ?? "", /^http:\/\/(localhost|127\.0\.0\.1):\d+$/, "Pass a local dev server address");
const part = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
const now = Math.floor(Date.now() / 1000);
const token = `${part({ alg: "none" })}.${part({ sub: "fixture-user", user_id: "fixture-user", iat: now, exp: now + 3600 })}.x`;

async function main() {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    page.setDefaultTimeout(40000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.stack));
    // How the pretend engine answers "is the record there?"
    let dns = "missing";
    // And how it answers "is the file there?"
    let file = "file_missing";
    const calls = [];
    let claimed = "app.example.com";
    const cors = { "access-control-allow-origin": base, "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
    await context.route(/googleapis\.com/, (route) => {
      const url = route.request().url();
      const user = { localId: "fixture-user", email: "fixture@example.test", emailVerified: true, providerUserInfo: [] };
      const json = url.includes("accounts:signUp") ? { idToken: token, refreshToken: "fixture", expiresIn: "3600", ...user }
        : url.includes("accounts:lookup") ? { users: [user] } : {};
      return route.fulfill({ status: 200, headers: cors, json });
    });
    await context.route(/\/mypentest\/api\//, (route) => {
      const url = new URL(route.request().url()).pathname;
      const body = route.request().postDataJSON?.() ?? null;
      calls.push({ url, body });
      const asset = url.endsWith("/authorizations") ? body.asset : claimed;
      claimed = asset;
      const method = body?.method;
      const authorization = { id: "auth-1", asset, status: url.endsWith("/verify") ? "valid" : "unverified", scope: { includes: [{ host: asset }] }, tier_ceiling: "passive", expires_at: new Date(Date.now() + 1e9).toISOString(), verified_at: null, attester: {} };
      if (url.endsWith("/state")) {
        return route.fulfill({ json: { dns_verification: true, authorizations: [], scans: [], checks: [], intelligence: {}, account: { uid: "fixture-user", email: null, email_verified: true, subscription: null, trial: null, usage: { scans_used: 0, window_days: 30, active_jobs: 0 }, plan: { name: "free", title: "Free", price: 0, max_scans: 1, lifetime_scans: true, scan_window_days: 30, severities: ["medium", "low", "info"], max_concurrent_scans: 1, max_targets_per_scan: 200, max_crawl_pages: 500, allow_active_safe: true, period_days: 30 } } } });
      }
      if (url.endsWith("/verify") && method === "http-file") {
        if (file === "found") return route.fulfill({ json: { authorization } });
        return route.fulfill({ status: 400, json: { error: `Engine message for ${file}.`, code: file, redirect_host: file === "file_redirect" ? "www.example.com" : null } });
      }
      if (url.endsWith("/verify")) {
        if (dns === "forgotten") { dns = "missing"; return route.fulfill({ status: 404, json: { error: "No such authorization." } }); }
        if (dns === "missing") return route.fulfill({ status: 400, json: { error: "No TXT record at _bugsnaps-authorization.app.example.com matched the expected value. Found 0 record(s). ", code: "dns_missing" } });
        if (dns === "wrong") return route.fulfill({ status: 400, json: { error: "No TXT record at _bugsnaps-authorization.app.example.com matched the expected value. Found 1 record(s). ", code: "dns_mismatch" } });
        return route.fulfill({ json: { authorization } });
      }
      if (url.endsWith("/authorizations")) {
        return route.fulfill({ json: { authorization, challenge: { record_name: `_bugsnaps-authorization.${asset}`, record_value: "bugsnaps-verification=fixture", instructions: "", file: body.include_subdomains || body.ports ? null : { name: "bugsnaps-verification.txt", path: "/.well-known/bugsnaps-verification.txt", url: `https://${asset}/.well-known/bugsnaps-verification.txt`, content: "bugsnaps-verification=fixture" } } } });
      }
      // Plans aren't part of this walk; the pages must cope without them.
      return route.fulfill({ status: 503, json: { error: "Not part of this check." } });
    });
    const shot = (name) => shots ? page.screenshot({ path: path.join(shots, `journey-${name}.png`), fullPage: true }) : null;
    const fits = async (name) => {
      for (const width of [320, 375, 430, 1280, 390]) {
        await page.setViewportSize({ width, height: 844 });
        const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        assert.ok(over <= 0, `${name} is ${over}px too wide at ${width}px`);
      }
    };

    // A hosting address is called out before anyone makes an account for it.
    await page.goto(`${base}/mypentest/app/new?target=fixture.wixsite.com`);
    await page.getByText("You can't verify a wixsite.com address").waitFor();
    await shot("shared-host");
    // One that takes a file isn't turned away.
    await page.goto(`${base}/mypentest/app/new?target=fixture.vercel.app`);
    await page.getByRole("heading", { name: "Create your free account" }).waitFor();
    assert.equal(await page.getByText("You can't verify").count(), 0);

    await page.goto(`${base}/mypentest/app/new?target=app.example.com`);
    await page.getByRole("heading", { name: "Create your free account" }).waitFor();
    await fits("Sign-up"); await shot("sign-up");
    await page.getByPlaceholder("you@company.com").fill("fixture@example.test");
    await page.getByPlaceholder("At least 8 characters").fill("fixture-password");
    await page.getByRole("button", { name: "Create account", exact: true }).click();

    await page.getByRole("heading", { name: "Which website do you want to test?" }).waitFor();
    assert.equal(await page.getByLabel("Website", { exact: true }).inputValue(), "app.example.com");
    await fits("Website step"); await shot("website");
    await page.getByRole("checkbox", { name: /I own this domain/ }).check();
    await page.getByRole("button", { name: "Continue", exact: true }).click();

    await page.getByRole("heading", { name: "Prove app.example.com is yours" }).waitFor();
    // The file comes first: it works as soon as it is live.
    assert.ok(await page.getByRole("radio", { name: /Upload a small file/ }).isChecked());
    await page.getByText("https://app.example.com/.well-known/bugsnaps-verification.txt").waitFor();
    const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download the file" }).click()]);
    assert.equal(download.suggestedFilename(), "bugsnaps-verification.txt");
    assert.equal(require("node:fs").readFileSync(await download.path(), "utf8").trim(), "bugsnaps-verification=fixture");
    await page.getByRole("button", { name: "WordPress or cPanel hosting" }).click();
    await page.getByText(/public_html/).first().waitFor();
    await fits("File step"); await shot("file");
    await page.getByRole("button", { name: "I've uploaded it. Check now" }).click();
    await page.getByText("The file isn't there yet").waitFor();
    await fits("File missing"); await shot("file-missing");
    for (const [code, heading] of [["file_mismatch", "The file is there, but the code is different"], ["file_blocked", "Your site blocked our request"], ["file_unreachable", "We couldn't open your site"], ["file_redirect", "Your site sends visitors to another address"]]) {
      file = code;
      await page.getByRole("button", { name: "Check again" }).click();
      await page.getByText(heading).waitFor();
    }
    await page.getByRole("button", { name: /www\.example\.com/ }).waitFor();
    await fits("File redirect"); await shot("file-redirect");

    // The other way. example.com is the zone, so the box needs the ".app" part too.
    await page.getByText("Add a DNS record", { exact: true }).click();
    await page.getByText("_bugsnaps-authorization.app", { exact: true }).waitFor();
    await page.getByRole("button", { name: "Cloudflare" }).click();
    await page.getByText("Open DNS, then Records.").waitFor();
    await fits("DNS step"); await shot("dns");

    await page.getByRole("button", { name: "I've added the record" }).click();
    await page.getByText("Not visible yet. That's normal.").waitFor();
    await shot("waiting");

    // A record with the wrong value is not "normal": say so and show the right one.
    dns = "wrong";
    await page.getByRole("button", { name: "Check now" }).click();
    await page.getByText("We found a TXT record there, but the value doesn't match").waitFor();
    assert.equal(await page.getByText("Not visible yet").count(), 0);
    await fits("Wrong value"); await shot("wrong");
    dns = "missing";

    // Leaving and coming back continues where they were.
    await page.goto(`${base}/mypentest/app`);
    await page.getByRole("heading", { name: "Finish setting up app.example.com" }).waitFor();
    await fits("Dashboard"); await shot("dashboard-unfinished");
    await page.getByRole("link", { name: "Continue" }).click();
    await page.getByRole("heading", { name: "Prove app.example.com is yours" }).waitFor();

    await page.getByText("Add a DNS record", { exact: true }).click();

    // The engine forgot the claim, then the record appears: found with no further click.
    dns = "forgotten";
    const claims = () => calls.filter((call) => call.url.endsWith("/authorizations")).length;
    const before = claims();
    await page.getByRole("button", { name: "I've added the record" }).click();
    await page.getByText("Not visible yet. That's normal.").waitFor();
    assert.equal(claims(), before + 1, "a forgotten claim is made again");
    dns = "found";
    await page.getByRole("heading", { name: "Ready to scan app.example.com" }).waitFor();
    await fits("Start step"); await shot("ready");

    await page.goto(`${base}/mypentest/app`);
    await page.getByRole("heading", { name: "Run your first scan" }).waitFor();
    assert.equal(await page.getByText("Finish setting up").count(), 0, "a finished domain is not offered again");
    await fits("First visit"); await shot("dashboard-first");

    // A site proved here before is looked up once, and goes straight to the scan.
    await page.goto(`${base}/mypentest/app/new?target=app.example.com`);
    await page.getByRole("checkbox", { name: /I own this domain/ }).check();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByRole("heading", { name: "Ready to scan app.example.com" }).waitFor();

    // Another site, proved with the file.
    file = "found";
    await page.goto(`${base}/mypentest/app/new?target=shop.example.net`);
    await page.getByRole("checkbox", { name: /I own this domain/ }).check();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByRole("button", { name: "I've uploaded it. Check now" }).click();
    await page.getByRole("heading", { name: "Ready to scan shop.example.net" }).waitFor();

    // Subdomains need the DNS record, and the page says how to use a file instead.
    file = "file_missing"; dns = "missing";
    await page.goto(`${base}/mypentest/app/new?target=example.org`);
    await page.getByText("Advanced: subdomains and extra ports").click();
    await page.getByRole("checkbox", { name: /Include subdomains/ }).check();
    await page.getByRole("checkbox", { name: /I own this domain/ }).check();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByRole("heading", { name: "Prove example.org is yours" }).waitFor();
    assert.equal(await page.getByRole("radio").count(), 0);
    await page.getByRole("button", { name: "Test only example.org and upload a file instead" }).click();
    await page.getByRole("radio", { name: /Upload a small file/ }).waitFor();
    assert.deepEqual(errors, [], "Unexpected browser errors");
    console.log("PASS: sign-up, website, file steps and problems, DNS steps, wrong value, automatic recheck, resume, forgotten claim, first dashboard, returning site and subdomains, at 320-1280px.");
  } finally {
    await browser.close();
  }
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
