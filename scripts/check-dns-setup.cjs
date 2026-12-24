/* The DNS name customers are told to type, the file instructions, and which addresses can't be verified.
 * Run: node scripts/check-dns-setup.cjs. No network. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
function load(name) {
  const mod = { exports: {} };
  const source = fs.readFileSync(path.resolve(__dirname, "../lib/mypentest", name), "utf8");
  new Function("module", "exports", ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText)(mod, mod.exports);
  return mod.exports;
}
const { likelyZone, recordHost, sharedHost, dnsRequestText, DNS_PROVIDERS } = load("dns-setup.ts");
const { FILE_SITES, PROOF_FOLDER, fileIssueHelp, fileRequestText } = load("file-proof.ts");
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
// A site on a shared address can be proved with a file, if its host lets you add one.
for (const host of ["myapp.vercel.app", "myapp.netlify.app", "user.github.io"]) assert.equal(sharedHost(host).canUpload, true, host);
for (const host of ["mysite.wixsite.com", "shop.myshopify.com", "blog.wordpress.com", "site.webflow.io", "vercel.app", "github.io"]) assert.equal(sharedHost(host).canUpload, false, host);

const proof = { name: "bugsnaps-verification.txt", url: `https://app.example.com/${PROOF_FOLDER}/bugsnaps-verification.txt`, content: "bugsnaps-verification=fixture" };
const forward = fileRequestText("app.example.com", proof);
for (const part of [proof.name, proof.url, proof.content, "app.example.com"]) assert.ok(forward.includes(part), part);
for (const site of FILE_SITES) {
  const steps = site.steps(proof.name).join(" ");
  if (site.dnsInstead) assert.match(steps, /DNS record/, site.id);
  else for (const part of [PROOF_FOLDER, proof.name]) assert.ok(steps.includes(part), `${site.id}: ${part}`);
}
// Every reason the engine gives has its own heading; an unknown one still says something.
const titles = ["file_missing", "file_mismatch", "file_blocked", "file_redirect", "file_unreachable", "something_new"].map((code) => fileIssueHelp(code).title);
assert.equal(new Set(titles).size, titles.length); assert.ok(titles.every(Boolean));

const request = dnsRequestText("app.example.com", `${R}.app.example.com`, "bugsnaps-verification=fixture");
for (const part of ["Type: TXT", `Name: ${R}.app\n`, `${R}.app.example.com`, "bugsnaps-verification=fixture"]) assert.ok(request.includes(part), part);
for (const provider of DNS_PROVIDERS) assert.ok(provider.nameLabel && provider.valueLabel && provider.steps("example.com").length === 3, provider.id);
console.log("PASS: DNS record names, file instructions, shared hosting addresses and the message for a DNS manager.");
