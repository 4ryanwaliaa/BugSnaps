/* Opens every reference that MyPentest's explanations link to.
 *
 *   node scripts/check-assurance-links.cjs
 *
 * It uses the network, so it isn't part of the automatic checks. Run it after
 * changing lib/mypentest/assurance/guides. "Refused" means that the site turns
 * away programs; open those links in a browser once.
 */
const { loadTs } = require("./load-ts.cjs");
const { REF } = loadTs()("lib/mypentest/assurance/guides/types.ts");

const REFUSES_PROGRAMS = new Set([401, 403, 405, 429]);

async function open(url) {
  try {
    const response = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 (compatible; link-check)", accept: "text/html" }, redirect: "follow", signal: AbortSignal.timeout(20_000) });
    const page = response.ok ? await response.text() : "";
    const title = /<title[^>]*>([^<]{0,140})/i.exec(page)?.[1].replace(/\s+/g, " ").trim() ?? "";
    const gone = response.ok && /page not found|404|doesn.t exist/i.test(title);
    return { state: gone ? "BROKEN" : response.ok ? "ok" : REFUSES_PROGRAMS.has(response.status) ? "refused" : "BROKEN", detail: `${response.status} ${title}${response.url !== url ? ` -> ${response.url}` : ""}` };
  } catch (error) {
    return { state: "BROKEN", detail: String(error.cause?.code ?? error.message) };
  }
}

(async () => {
  const queue = Object.entries(REF);
  const results = [];
  await Promise.all(Array.from({ length: 10 }, async () => {
    for (let next = queue.shift(); next; next = queue.shift()) results.push({ name: next[0], url: next[1].url, ...(await open(next[1].url)) });
  }));
  results.sort((a, b) => a.state.localeCompare(b.state) || a.name.localeCompare(b.name));
  for (const item of results) console.log(`${item.state.padEnd(8)} ${item.name.padEnd(18)} ${item.detail.slice(0, 190)}${item.state === "ok" ? "" : `  ${item.url}`}`);
  const broken = results.filter((item) => item.state === "BROKEN").length;
  console.log(`\n${results.length} links: ${results.filter((item) => item.state === "ok").length} open, ${results.filter((item) => item.state === "refused").length} refuse programs, ${broken} broken.`);
  process.exitCode = broken ? 1 : 0;
})();
