"use strict";

/*
 * Every page should say what it is about in a sentence or two before the
 * detail, marked with data-ai-summary.
 *
 *   node scripts/check-page-summaries.cjs                  every post has a summary
 *   node scripts/check-page-summaries.cjs --base <origin>  and every sitemap page shows one
 */

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");

const root = path.resolve(__dirname, "..");
const cache = new Map();
function load(file) {
  if (cache.has(file)) return cache.get(file).exports;
  const mod = { exports: {} };
  cache.set(file, mod);
  const code = ts.transpileModule(fs.readFileSync(path.join(root, file), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const localRequire = (id) => (id.startsWith("@/") ? load(`${id.slice(2)}.ts`) : require(id));
  vm.runInNewContext(code, { module: mod, exports: mod.exports, require: localRequire, URL, Date, console });
  return mod.exports;
}

const { posts } = load("lib/blog.ts");
const { BLOG_SUMMARIES } = load("lib/blog-summaries.ts");
const slugs = new Set(posts.map((post) => post.slug));
for (const post of posts) {
  assert(post.breachSummary || BLOG_SUMMARIES[post.slug], `No summary: ${post.slug}`);
}
for (const [slug, text] of Object.entries(BLOG_SUMMARIES)) {
  assert(slugs.has(slug), `Summary for a post that does not exist: ${slug}`);
  const words = text.split(/\s+/).length;
  assert(words >= 20 && words <= 70, `Summary should be 20-70 words, is ${words}: ${slug}`);
}
console.log(`All ${posts.length} posts have a summary.`);

const baseIndex = process.argv.indexOf("--base");
const base = baseIndex > 0 ? process.argv[baseIndex + 1] : null;

// Heroes without one yet. The videos have no text; /mypentest has its own work under way.
const EXCEPTIONS = new Set(["/mypentest", "/watch/mypentest", "/watch/myrecon"]);

async function checkPages() {
  const { SITEMAP_PAGES } = load("lib/sitemap-pages.ts");
  const queue = SITEMAP_PAGES.map((page) => page.path);
  const missing = [];
  await Promise.all(
    Array.from({ length: 12 }, async () => {
      for (let page = queue.pop(); page; page = queue.pop()) {
        const response = await fetch(new URL(page, base));
        const html = await response.text();
        if (!response.ok) missing.push(`${page} (HTTP ${response.status})`);
        else if (!html.includes('data-ai-summary="') && !EXCEPTIONS.has(page)) missing.push(page);
      }
    }),
  );
  assert.equal(missing.length, 0, `No summary shown on: ${missing.sort().join(", ")}`);
  console.log(`All ${SITEMAP_PAGES.length - EXCEPTIONS.size} checked pages show a summary.`);
}

if (base) checkPages().catch((error) => { console.error(error.message); process.exit(1); });
