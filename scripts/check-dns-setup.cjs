/* The DNS name customers are told to type, and which addresses can't be verified.
 * Run: node scripts/check-dns-setup.cjs. No network. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const file = path.resolve(__dirname, "../lib/mypentest/dns-setup.ts");
const mod = { exports: {} };
new Function("module", "exports", ts.transpileModule(fs.readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText)(mod, mod.exports);
const { likelyZone, recordHost, sharedHost, dnsRequestText, DNS_PROVIDERS } = mod.exports;
const R = "_bugsnaps-authorization";

for (const [host, zone, name] of [
  ["example.com", "example.com", R],
  ["app.example.com", "example.com", `${R}.app`],
  ["www.example.com", "example.com", `${R}.www`],
  ["a.b.example.com", "example.com", `${R}.a.b`],
  ["example.co.in", "example.co.in", R],
  ["shop.example.co.in", "example.co.in", `${R}.shop`],
  ["example.co.uk", "example.co.uk", R],
  ["app.example.io", "example.io", `${R}.app`],
]) {
  assert.equal(likelyZone(host), zone, host);
  assert.equal(recordHost(`${R}.${host}`, host), name, host);
  // What the provider publishes must be the exact name the engine looks up.
  assert.equal(`${recordHost(`${R}.${host}`, host)}.${zone}`, `${R}.${host}`, host);
}
assert.equal(sharedHost("myapp.vercel.app").name, "Vercel");
assert.equal(sharedHost("user.github.io").name, "GitHub Pages");
for (const own of ["vercel.com", "notvercel.app", "example.com", null, ""]) assert.equal(sharedHost(own), null, String(own));
const request = dnsRequestText("app.example.com", `${R}.app.example.com`, "bugsnaps-verification=fixture");
for (const part of ["Type: TXT", `Name: ${R}.app\n`, `${R}.app.example.com`, "bugsnaps-verification=fixture"]) assert.ok(request.includes(part), part);
for (const provider of DNS_PROVIDERS) assert.ok(provider.nameLabel && provider.valueLabel && provider.steps("example.com").length === 3, provider.id);
console.log("PASS: DNS record names, shared hosting addresses and the message for a DNS manager.");
