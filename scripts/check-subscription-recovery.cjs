/*
 * A subscription approved at Razorpay or PayPal must never be lost or cancelled
 * by this site. Runs the real plan panels' recovery helper, and checks the
 * order the panels call the engine in, without a browser or a network.
 *
 *   node scripts/check-subscription-recovery.cjs
 */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const mod = { exports: {} };
new Function("exports", "module", ts.transpileModule(read("lib/mypentest/subscription-recovery.ts"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText)(mod.exports, mod);
const { isRunning, recheckUntilRunning } = mod.exports;

(async () => {
  for (const [status, running] of [["trialing", true], ["active", true], ["pending", false], ["none", false], ["canceled", false], ["past_due", false]]) {
    assert.equal(isRunning({ status }), running, status);
  }

  const answers = [{ status: "pending" }, new Error("provider is slow"), { status: "trialing" }, { status: "active" }];
  let reads = 0;
  const read4 = async () => { const next = answers[reads++]; if (next instanceof Error) throw next; return next; };
  assert.deepEqual(await recheckUntilRunning(read4, () => true, [1, 1, 1, 1]), { status: "trialing" }, "an error in between must not stop the recheck");
  assert.equal(reads, 3, "it stops asking once the plan runs");

  let asked = 0;
  assert.equal(await recheckUntilRunning(async () => { asked += 1; return { status: "pending" }; }, () => true, [1, 1]), null);
  assert.equal(asked, 2, "it gives up after the last delay");
  assert.equal(await recheckUntilRunning(async () => { throw new Error("must not be called"); }, () => false, [1]), null, "leaving the page stops it");

  // Starting a checkout cancels an unconfirmed one at the engine, so both panels
  // must read the provider before they start, and stop if a plan already runs.
  for (const [file, refresh, start] of [
    ["components/pricing/tool-subscription-panel.tsx", "api.refreshToolSubscription(", "api.startToolSubscription("],
    ["components/mypentest/app/subscription-panel.tsx", "api.refreshSubscription(", "api.startSubscription("],
  ]) {
    const source = read(file);
    const body = source.slice(source.indexOf("async function prepare("));
    const asks = body.indexOf(refresh), starts = body.indexOf(start), guard = body.indexOf("isRunning(latest)");
    assert(asks > 0 && starts > 0, `${file}: refresh and start calls not found`);
    assert(asks < guard && guard < starts, `${file} must re-read the provider, and stop if a plan runs, before starting a checkout`);
    assert(/=== "pending"\) throw/.test(body.slice(0, starts)), `${file} must not start over a pending checkout it couldn't re-read`);
    // The PayPal page, Razorpay and PayPal's card button all go through that one place.
    assert.equal(source.split(start).length - 1, 1, `${file} starts checkouts in one place only`);
    assert.equal(source.split("await prepare(").length - 1, 2, `${file}: the buttons and the card form both prepare first`);
  }
  console.log("PASS subscription recovery: running states, retries through errors, giving up, leaving the page, and provider re-read before every new checkout.");
})().catch((error) => { console.error(error); process.exitCode = 1; });
