const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");
function compile(file, requireFn) {
  const source = fs.readFileSync(file, "utf8");
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  const mod = { exports: {} }; vm.runInNewContext(code, { module: mod, exports: mod.exports, require: requireFn, Date });
  return mod.exports;
}
const status = compile("lib/endpointradar/defender-tamper.ts", require).defenderTamperStatus;
const servicing = compile("lib/endpointradar/secure-boot-servicing.ts", require).secureBootServicing;
const safeServicing = value => JSON.parse(JSON.stringify(servicing(value)));
assert.deepEqual(safeServicing({state:"updated", error_code: 0}), {status:"Updated", error:"0x00000000"});
assert.deepEqual(safeServicing({state:"in_progress", error_code: 2147483648}), {status:"In progress", error:"0x80000000"});
assert.deepEqual(safeServicing({state:"not_started", error_code: 4294967295}), {status:"Not started", error:"0xFFFFFFFF"});
for (const invalid of [undefined, null, [], "x", {state:"__proto__", error_code:"0"}, {state:"UPDATED", error_code:-1}, {state:"bad",error_code: 4294967296}]) assert.deepEqual(safeServicing(invalid), {status:"Unknown", error:"Unknown"});
assert.equal(status(true), "Enabled");
assert.equal(status(false), "Disabled");
for (const value of [undefined, null, "true", "false", 0, {}, []]) assert.equal(status(value), "Unknown");
const normalize = compile("app/endpointradar/app/workspace.tsx", name => name === "@/lib/endpointradar/defender-tamper" ? { defenderTamperStatus: status } : name === "@/lib/endpointradar/secure-boot-servicing" ? {secureBootServicing: servicing} : name.startsWith(".") || name.startsWith("@/components/") ? {} : require(name)).normalize;
const imported = normalize({vulnerabilities: [], secure_boot_servicing: {state:"in_progress", error_code: 2147483648}});
assert.equal(imported.servicingStatus, "In progress");
assert.equal(imported.servicingError, "0x80000000");
assert.equal(normalize({vulnerabilities: []}).servicingStatus, "Unknown");
assert.equal(normalize({vulnerabilities: []}).servicingError, "Unknown");
for (const [raw, expected] of [[true, "Enabled"], [false, "Disabled"], [null, "Unknown"], [undefined, "Unknown"], ["true", "Unknown"]]) {
  assert.equal(normalize({vulnerabilities: [], antivirus: {defender_tamper_protection: raw}}).defenderTamper, expected);
}
assert.equal(normalize({vulnerabilities: []}).defenderTamper, "Unknown");
const checked = normalize({ vulnerabilities: [], posture_checks: [{ id: "Firewall", status: "fail", evidence: "Off" }, { id: "Bad", status: "ok" }, null, { status: "pass" }] });
assert.deepEqual(JSON.parse(JSON.stringify(checked.checks)), [{ id: "Firewall", status: "fail", evidence: "Off" }]);
assert.equal("checks" in normalize({ vulnerabilities: [], posture_checks: { av_status: "Enabled" } }), false, "older scans have no named checks");
if (process.argv[2]) {
  // A real result from public/downloads/endpointradar/check-my-pc.ps1.
  const result = normalize(JSON.parse(fs.readFileSync(process.argv[2], "utf8")));
  assert.ok(result.checks.length >= 8 && result.date && result.hostname !== "Unnamed endpoint");
  for (const field of ["antivirus", "firewall", "secureBoot", "driveEncryption"]) assert.ok(result[field], field);
  console.log("PASS PC check file imports with", result.checks.length, "checks and", result.findings.length, "finding(s)");
}
console.log("PASS Defender tamper import states and legacy/invalid input");
