/* Loads this project's TypeScript modules in plain Node, for the check scripts.
 * Types are removed, not checked (npx tsc --noEmit does that). Only relative
 * and "@/" imports are resolved here; anything else must be passed in.
 */
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

const root = path.resolve(__dirname, "..");

function loadTs(modules = {}, globals = {}) {
  const cache = new Map();
  const find = (relative) => {
    for (const suffix of ["", ".ts", ".tsx", "/index.ts", "/index.tsx"]) {
      const full = path.join(root, `${relative}${suffix}`);
      if (fs.existsSync(full) && fs.statSync(full).isFile()) return path.relative(root, full).replace(/\\/g, "/");
    }
    throw new Error(`Missing module: ${relative}`);
  };
  const load = (relative) => {
    const file = find(relative);
    if (cache.has(file)) return cache.get(file).exports;
    const module = { exports: {} };
    cache.set(file, module);
    if (file.endsWith(".json")) return (module.exports = JSON.parse(fs.readFileSync(path.join(root, file), "utf8")));
    const code = ts.transpileModule(fs.readFileSync(path.join(root, file), "utf8"), {
      fileName: file,
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
    }).outputText;
    const wrapped = vm.runInThisContext(`(function (module, exports, require, ${Object.keys(globals).join(", ") || "_unused"}) {${code}\n})`, { filename: path.join(root, file) });
    wrapped(module, module.exports, (id) => {
      if (Object.hasOwn(modules, id)) return modules[id];
      if (id.startsWith("@/")) return load(id.slice(2));
      if (id.startsWith(".")) return load(path.relative(root, path.resolve(path.dirname(path.join(root, file)), id)).replace(/\\/g, "/"));
      throw new Error(`Unexpected import of "${id}" in ${file}`);
    }, ...Object.values(globals));
    return module.exports;
  };
  return load;
}

module.exports = { loadTs, root };
