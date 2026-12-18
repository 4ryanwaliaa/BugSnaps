"use strict";

/*
 * Deterministic quality, SEO, and E2E-parity validator for all blog posts in lib/blog.ts.
 *
 * Usage:
 *   node scripts/check-blog-quality.cjs
 *   node scripts/check-blog-quality.cjs --allow-short
 *   node scripts/check-blog-quality.cjs --slug <slug>
 *   node scripts/check-blog-quality.cjs --report <path> [--json]
 */

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const ts = require("typescript");
const { estimateSerpTitlePixels, stripBrandSuffix } = require("./e2e-seo/checks/tier4-ctr-authenticity.cjs");

const root = path.resolve(__dirname, "..");
const args = process.argv.slice(2);

function option(name, fallback = null) {
  const idx = args.indexOf(name);
  return idx >= 0 && idx + 1 < args.length ? args[idx + 1] : fallback;
}

const allowShort = args.includes("--allow-short");
const jsonOut = args.includes("--json");
const reportPath = option("--report", null);
const filterSlug = option("--slug", null);

const cache = new Map();
function loadTs(file) {
  const abs = path.resolve(root, file);
  if (cache.has(abs)) return cache.get(abs).exports;
  const mod = { exports: {} };
  cache.set(abs, mod);
  const code = ts.transpileModule(fs.readFileSync(abs, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    fileName: abs,
  }).outputText;
  const localRequire = (id) => {
    if (id.startsWith("@/")) return loadTs(`${id.slice(2)}.ts`);
    if (id.startsWith(".")) return loadTs(`${path.relative(root, path.resolve(path.dirname(abs), id))}.ts`);
    return require(id);
  };
  vm.runInNewContext(code, { module: mod, exports: mod.exports, require: localRequire, URL, Date, console }, { filename: abs });
  return mod.exports;
}

const { posts, postWordCount } = loadTs("lib/blog.ts");

const MANDATORY_BREACH_SUMMARY_SLUGS = new Set([
  // recent-breaches.ts (2)
  "binance-crypto-hack-october-2026-explained",
  "recent-data-breaches-october-2026",
  // recent-advisories.ts (3)
  "react2shell-cve-2025-55182-website-check",
  "react-server-components-dos-source-code-exposure",
  "nextjs-october-2026-security-update-rce",
  // framework-advisories.ts (4)
  "nextjs-next-og-imageresponse-rce-september-2026",
  "nextjs-windows-server-rce-august-2026",
  "nextjs-rewrites-ssrf-destination-hostname",
  "nextjs-middleware-authorization-bypass-cve-2025-29927",
  // security-response.ts (3)
  "website-vulnerability-scan-clean-report-cve-coverage",
  "verify-react-nextjs-security-patch-production",
  "suspected-rce-website-incident-response-checklist",
  // vulnerability-decisions.ts (4)
  "react2shell-vs-log4shell-vs-shellshock",
  "react2shell-waf-protection-vs-patching",
  "sca-vs-dast-new-cve-website-checks",
  "preview-deployments-framework-vulnerability-checklist",
  // search-intent.ts (3)
  "windows-security-event-ids-1102-4672-5140-5145-guide",
  "lookalike-domain-courier-and-ecommerce-phishing-check",
  "bola-idor-api-testing-paired-account-playbook",
  // product-workflows.ts (3)
  "how-to-read-a-suspicious-url",
  "phishing-link-checker-results-explained",
  "breach-exposure-check-results-explained",
  // why-pentesting.ts (1)
  "the-real-cost-of-a-data-breach",
  // vulnerability-deepdives.ts (15)
  "bola-idor-vulnerability-prevention-guide",
  "ssrf-cloud-metadata-exploitation-prevention",
  "sql-injection-modern-frameworks-guide",
  "cross-site-scripting-xss-defense-modern-web",
  "jwt-security-best-practices-attack-vectors",
  "cors-misconfiguration-data-theft-risks",
  "mass-assignment-parameter-tampering-defense",
  "race-conditions-business-logic-attacks",
  "broken-authentication-session-hijacking",
  "server-side-template-injection-ssti-guide",
  "file-upload-vulnerabilities-webshell-prevention",
  "security-headers-complete-implementation-guide",
  "subdomain-takeover-detection-mitigation",
  "open-redirect-vulnerabilities-oauth-theft",
  "secrets-leakage-in-frontend-javascript",
]);

// Parity with scripts/e2e-seo/lib/html-parser.cjs (T3.1)
const FAQ_INTENT_RE =
  /\b(?:faq|frequently asked questions|common questions|questions people ask|your questions answered|quick answers|questions about)\b/i;

// Parity with scripts/e2e-seo/checks/tier4-ctr-authenticity.cjs (T4.1 & T4.2)
const STOPWORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "your", "you", "are",
  "was", "were", "has", "have", "had", "not", "but", "can", "all", "any",
  "how", "what", "why", "when", "where", "who", "which", "into", "onto",
  "about", "more", "than", "then", "also", "just", "only", "over", "under",
  "use", "using", "used", "via", "per", "out", "off", "our", "its", "bugsnaps",
]);
const QUESTION_RE = /\?\s*$/;
const GENERAL_NEGATION_RE =
  /\b(?:not|never|cannot|can't|does\s+not|doesn't|do\s+not|did\s+not|has\s+not|have\s+not|is\s+not|are\s+not|no\s+\w+\s+can|no\s+scanner\s+can|no\s+tool\s+can|neither|nor|unavailable|outside\s+the\s+current|on\s+the\s+roadmap|planned|not\s+currently|no\s+inflated|no\s+borrowed|no\s+testimonials|no\s+completed|pending|without\s+(?:claiming|promising|guaranteeing))\b/i;
const THIRD_PARTY_PROVIDER_RE = /\b(?:vercel|render|firebase|google|aws|cloudflare|github|paypal|razorpay)\b/i;
const CUSTOMER_READINESS_RE =
  /\b(?:preparing\s+for|readiness|for\s+your|auditors?|audit\s+evidence|your\s+(?:soc\s*2|iso\s*27001|compliance)|(?:soc\s*2|iso\s*27001|csa\s*star|pci\s*dss|hipaa)[\s-]+(?:compliant|ready|aligned)\s+(?:penetration\s+test(?:ing)?|pentest(?:ing)?|security\s+test(?:ing)?|audit)?\s*(?:documentation|reports?|reporting|deliverables?|evidence|assessments?|testing))\b/i;

const BANNED_AI_CLICHES = [
  "in today's rapidly evolving",
  "in today’s rapidly evolving",
  "delve into",
  "tapestry of",
  "it is crucial to note",
  "it's crucial to note",
  "it’s crucial to note",
  "testament to",
  "double-edged sword",
  "seamless integration",
  "holistic approach",
  "game-changer",
  "game changer",
  "in conclusion",
  "let's embark on",
  "let’s embark on",
  "navigate the complexities",
];

function getTodayIST() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function isValidCalendarDate(str) {
  const m = String(str || "").match(/^(\d{4}-\d{2}-\d{2})$/);
  if (!m) return null;
  const iso = m[1];
  const tsVal = Date.parse(`${iso}T00:00:00Z`);
  if (!Number.isFinite(tsVal)) return null;
  if (new Date(tsVal).toISOString().slice(0, 10) !== iso) return null;
  return iso;
}

function hasUnbalancedDelimiters(text) {
  let paren = 0;
  let dquotes = 0;
  for (const ch of text) {
    if (ch === "(") paren++;
    else if (ch === ")") {
      paren--;
      if (paren < 0) return true;
    } else if (ch === '"') {
      dquotes++;
    }
  }
  return paren !== 0 || dquotes % 2 !== 0;
}

function hasTruncatedOrDanglingEnding(text) {
  const trimmed = String(text || "").trim();
  if (!trimmed) return false;
  if (/(?:\.\.\.|…|[,:\-])$/.test(trimmed)) return true;
  if (/(?:checking|signing|logging|opting|built|baked|dropped|locked|tuned|dialed)\s+in$/i.test(trimmed)) {
    return false;
  }
  if (/\s+(?:with|for|and|or|to|of|in|by|the|a|an)$/i.test(trimmed)) return true;
  return false;
}

function extractDomainTokens(text) {
  const cleaned = String(text || "")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ");
  const out = new Set();
  for (const raw of cleaned.split(/\s+/)) {
    const tok = raw.replace(/^-+|-+$/g, "");
    if (tok.length >= 3 && !STOPWORDS.has(tok)) out.add(tok);
  }
  return out;
}

function splitSentences(text) {
  if (!text) return [];
  return text
    .split(/\n+/)
    .flatMap((line) => line.split(/(?<=[.!?])\s+(?=[A-Z0-9"'(])/))
    .map((s) => s.trim())
    .filter(Boolean);
}

function extractBlockTexts(block) {
  switch (block.type) {
    case "ul":
    case "ol":
      return block.items || [];
    case "table":
      return [block.caption, ...(block.head || []), ...(block.rows || []).flat()];
    case "quote":
      return [block.text, block.attribution].filter(Boolean);
    default:
      return [block.text];
  }
}

function getRenderedTitle(rawTitle) {
  const TITLE_SUFFIX = " - BugSnaps";
  const MAX_TITLE_LENGTH = 58;
  if (!rawTitle) return "";
  return rawTitle.length + TITLE_SUFFIX.length > MAX_TITLE_LENGTH ? rawTitle : `${rawTitle}${TITLE_SUFFIX}`;
}

const errors = [];
const warnings = [];
const fail = (slug, ruleId, message) => errors.push({ slug, ruleId, message });
const warn = (slug, ruleId, message) => warnings.push({ slug, ruleId, message });

const todayIST = getTodayIST();
const targetPosts = filterSlug ? posts.filter((p) => p.slug === filterSlug) : posts;

if (filterSlug && targetPosts.length === 0) {
  fail(filterSlug, "SLUG-NOT-FOUND", `No post found with slug "${filterSlug}"`);
}

// Global uniqueness & cluster boilerplate checks across all 83 posts
const seenSlugs = new Set();
const seenTitles = new Map();
const seenDescriptions = new Map();
const prefixCounts = new Map();
const suffixCounts = new Map();

for (const p of posts) {
  if (seenSlugs.has(p.slug)) fail(p.slug, "DUPLICATE-SLUG", `Duplicate slug "${p.slug}"`);
  seenSlugs.add(p.slug);

  const renderedTitle = getRenderedTitle(p.title);
  const stripped = stripBrandSuffix(renderedTitle).toLowerCase();

  if (seenTitles.has(renderedTitle)) {
    fail(p.slug, "DUPLICATE-TITLE", `Duplicate rendered title with "${seenTitles.get(renderedTitle)}"`);
  } else {
    seenTitles.set(renderedTitle, p.slug);
  }

  if (seenDescriptions.has(p.description)) {
    fail(p.slug, "DUPLICATE-DESCRIPTION", `Duplicate description with "${seenDescriptions.get(p.description)}"`);
  } else {
    seenDescriptions.set(p.description, p.slug);
  }

  const words = stripped.split(/\s+/).filter(Boolean);
  if (words.length >= 4) {
    const prefix4 = words.slice(0, 4).join(" ");
    if (prefix4.length >= 28 && !prefix4.startsWith("mypentest vs ")) {
      if (!prefixCounts.has(prefix4)) prefixCounts.set(prefix4, []);
      prefixCounts.get(prefix4).push(p.slug);
    }
  }
  for (let start = 1; start < words.length; start++) {
    const suf = words.slice(start).join(" ");
    if (suf.length >= 20) {
      if (!suffixCounts.has(suf)) suffixCounts.set(suf, []);
      suffixCounts.get(suf).push(p.slug);
    }
  }
}

for (const [prefix, slugs] of prefixCounts.entries()) {
  if (slugs.length >= 3) {
    fail(slugs[0], "T4.1-PREFIX-BOILERPLATE", `4-word title prefix "${prefix}" shared across ${slugs.length} posts (${slugs.join(", ")})`);
  }
}
const flaggedSuffixes = [...suffixCounts.entries()]
  .filter(([, slugs]) => slugs.length >= 5)
  .sort((a, b) => b[0].length - a[0].length);
for (const [suf, slugs] of flaggedSuffixes) {
  fail(slugs[0], "T4.1-SUFFIX-BOILERPLATE", `Trailing title suffix "${suf}" shared across ${slugs.length} posts (${slugs.join(", ")})`);
}

const summaryRows = [];

for (const p of targetPosts) {
  const wc = postWordCount(p);
  const hasSummary = Boolean(
    p.breachSummary &&
      typeof p.breachSummary.incident === "string" &&
      p.breachSummary.incident.trim() &&
      typeof p.breachSummary.whatHappened === "string" &&
      p.breachSummary.whatHappened.trim() &&
      typeof p.breachSummary.whyItHappened === "string" &&
      p.breachSummary.whyItHappened.trim()
  );
  const httpsSources = (p.related || []).filter((r) => typeof r.href === "string" && r.href.startsWith("https://"));
  const keywordCount = Array.isArray(p.keywords)
    ? p.keywords.filter((k) => typeof k === "string" && k.trim().length > 0).length
    : 0;

  summaryRows.push({
    slug: p.slug,
    words: wc,
    readingMinutes: p.readingMinutes,
    keywords: keywordCount,
    httpsSources: httpsSources.length,
    hasBreachSummary: hasSummary,
    mandatoryBreachSummary: MANDATORY_BREACH_SUMMARY_SLUGS.has(p.slug),
  });

  // 1. Word count floor (> 3,000 words)
  if (wc <= 3000) {
    const msg = `Word count is ${wc} (must be strictly > 3000 words)`;
    if (allowShort) warn(p.slug, "WORD-COUNT-SHORT", msg);
    else fail(p.slug, "WORD-COUNT-SHORT", msg);
  }

  // 2. BreachSummary completeness
  if (MANDATORY_BREACH_SUMMARY_SLUGS.has(p.slug) && !hasSummary) {
    fail(p.slug, "MISSING-BREACH-SUMMARY", "Mandatory breach/attack post is missing complete breachSummary (incident, whatHappened, whyItHappened)");
  } else if (p.breachSummary && !hasSummary) {
    fail(p.slug, "INCOMPLETE-BREACH-SUMMARY", "Optional breachSummary is present but missing required non-empty fields");
  }

  // 3. External HTTPS sources (>= 3)
  if (httpsSources.length < 3) {
    fail(p.slug, "INSUFFICIENT-SOURCES", `Found ${httpsSources.length} https:// external sources in related (minimum 3 required)`);
  }

  // 4. Keywords present
  if (keywordCount === 0) {
    fail(p.slug, "MISSING-KEYWORDS", "Post is missing non-empty keywords array");
  }

  // 5. Title & Description SEO (T4.1 + check-seo parity)
  const renderedTitle = getRenderedTitle(p.title);
  const strippedTitle = stripBrandSuffix(renderedTitle);
  if (!p.title || renderedTitle.length < 15) {
    fail(p.slug, "TITLE-TOO-SHORT", `Rendered title too short (${renderedTitle.length} chars)`);
  }
  if (renderedTitle.length > 65) {
    fail(p.slug, "TITLE-TOO-LONG", `Rendered title "${renderedTitle}" is ${renderedTitle.length} chars (> 65 limit)`);
  } else if (renderedTitle.length > 58) {
    warn(p.slug, "TITLE-OVER-58", `Rendered title "${renderedTitle}" is ${renderedTitle.length} chars (> 58 CTR target)`);
  }
  const titlePx = estimateSerpTitlePixels(renderedTitle);
  if (titlePx > 600) {
    fail(p.slug, "TITLE-PIXELS-OVER-600", `Rendered title estimated width ${titlePx}px exceeds 600px limit`);
  }
  if (hasTruncatedOrDanglingEnding(strippedTitle) || hasUnbalancedDelimiters(strippedTitle)) {
    fail(p.slug, "TITLE-DANGLING-OR-UNBALANCED", `Title has truncated, dangling, or unbalanced ending: "${strippedTitle}"`);
  }

  if (!p.description || p.description.length < 110 || p.description.length > 165) {
    fail(p.slug, "DESCRIPTION-LENGTH", `Description length ${p.description ? p.description.length : 0} outside 110-165 chars`);
  } else if (p.description.length > 150) {
    warn(p.slug, "DESCRIPTION-OVER-150", `Description length ${p.description.length} exceeds 150-char CTR target`);
  }
  if (p.description && (hasTruncatedOrDanglingEnding(p.description) || hasUnbalancedDelimiters(p.description))) {
    fail(p.slug, "DESCRIPTION-DANGLING-OR-UNBALANCED", "Description has truncated, dangling, or unbalanced ending");
  }
  if (p.description && (p.description === strippedTitle || p.description === p.title)) {
    fail(p.slug, "DESCRIPTION-DUPLICATES-TITLE", "Description duplicates title");
  }

  // Title/body token overlap
  const firstParagraph = p.body.find((b) => b.type === "p")?.text || "";
  const titleTokens = extractDomainTokens(strippedTitle);
  const bodyTokens = extractDomainTokens(`${p.title} ${firstParagraph}`);
  if (titleTokens.size >= 2) {
    let overlap = 0;
    for (const tok of titleTokens) {
      if (bodyTokens.has(tok)) overlap++;
    }
    if (overlap === 0) {
      fail(p.slug, "TITLE-INTENT-MISMATCH", "Title domain tokens do not overlap with lead paragraph");
    }
  }

  // 6. Date checks (AUTH-NO-FUTURE-DATES)
  const pubIso = isValidCalendarDate(p.published);
  if (!pubIso) {
    fail(p.slug, "AUTH-NO-FUTURE-DATES", `Invalid published date "${p.published}"`);
  } else if (pubIso > todayIST) {
    fail(p.slug, "AUTH-NO-FUTURE-DATES", `Future published date ${pubIso} > ${todayIST}`);
  }
  if (p.updated !== undefined) {
    const updIso = isValidCalendarDate(p.updated);
    if (!updIso) {
      fail(p.slug, "AUTH-NO-FUTURE-DATES", `Invalid updated date "${p.updated}"`);
    } else if (updIso > todayIST) {
      fail(p.slug, "AUTH-NO-FUTURE-DATES", `Future updated date ${updIso} > ${todayIST}`);
    }
  }

  // 7. Heading hierarchy & FAQ_INTENT_RE parity (T3.1 & check-seo)
  let seenH2 = false;
  for (let i = 0; i < p.body.length; i++) {
    const block = p.body[i];
    if (block.type === "h2") {
      seenH2 = true;
      if (!block.text || !block.text.trim()) {
        fail(p.slug, "EMPTY-HEADING", `Empty h2 heading at body[${i}]`);
      } else if (FAQ_INTENT_RE.test(block.text)) {
        fail(p.slug, "T3.1-FAQ-INTENT-HEADING", `h2 heading "${block.text}" matches FAQ_INTENT_RE without FAQPage schema`);
      }
    } else if (block.type === "h3") {
      if (!seenH2) {
        fail(p.slug, "HEADING-ORDER", `h3 heading "${block.text}" appears before first h2 (would skip H1 -> H3)`);
      }
      if (!block.text || !block.text.trim()) {
        fail(p.slug, "EMPTY-HEADING", `Empty h3 heading at body[${i}]`);
      } else if (FAQ_INTENT_RE.test(block.text)) {
        fail(p.slug, "T3.1-FAQ-INTENT-HEADING", `h3 heading "${block.text}" matches FAQ_INTENT_RE without FAQPage schema`);
      }
    }
  }

  // 8. T4.2 Authenticity guardrails + AI cliché scan
  const allTextChunks = [
    p.title,
    p.description,
    ...(p.breachSummary
      ? [
          p.breachSummary.incident,
          p.breachSummary.whatHappened,
          p.breachSummary.whyItHappened,
          p.breachSummary.affected,
          p.breachSummary.dateOrWindow,
        ].filter(Boolean)
      : []),
    ...p.body.flatMap(extractBlockTexts),
  ];

  const fullText = allTextChunks.join("\n");
  const fullLower = fullText.toLowerCase();

  for (const cliche of BANNED_AI_CLICHES) {
    if (fullLower.includes(cliche)) {
      fail(p.slug, "BANNED-AI-CLICHE", `Contains banned AI cliché "${cliche}"`);
    }
  }

  for (const sentence of splitSentences(fullText)) {
    const isQuestion = QUESTION_RE.test(sentence);
    const hasNegation = GENERAL_NEGATION_RE.test(sentence);

    if (/\b(?:zero|0%?|no|eliminat(?:e|es|ing)|free\s+of|without\s+any)[- ]+false[- ]+positives?\b/i.test(sentence)) {
      if (!isQuestion && !hasNegation) {
        fail(p.slug, "AUTH-NO-ZERO-FP", `Claimed zero/eliminated false positives: "${sentence}"`);
      }
    }

    const guaranteeMatch =
      /\b100%\s*(?:detection|accuracy|coverage|catch|recall|precision|secure|safe|protected)\b/i.test(sentence) ||
      /\b(?:catches?|finds?|detects?|stops?|prevents?)\s+(?:every|all|100%\s+of)\s+(?:vulnerabilities|flaws|bugs|exploits|attacks|breaches|threats)\b/i.test(sentence) ||
      /\bguaranteed\s+(?:detection|coverage|compliance|acceptance|security)\b/i.test(sentence) ||
      /\bguarantees?\s+(?:complete\s+(?:legal|security|protection)|reproducible\s+evidence)\b/i.test(sentence) ||
      /\bdefinitive,\s*proven\s+detection\b/i.test(sentence) ||
      /\bdefinitive\s+(?:and\s+)?proven\s+detection\b/i.test(sentence);
    if (guaranteeMatch && !isQuestion && !hasNegation && !/\bnot\s+a\b/i.test(sentence)) {
      fail(p.slug, "AUTH-NO-GUARANTEED-DETECTION", `Unverified detection/legal guarantee claim: "${sentence}"`);
    }

    const selfCertMatch =
      /(?:\b(?:bugsnaps|mypentest|endpointradar|phishlens|myrecon|we|our\s+(?:company|platform|service|tool))\b[^.!?]{0,70}\b(?:soc\s*2|iso\s*27001|csa\s*star|pci\s*dss|hipaa)\b[^.!?]{0,50}\b(?:certified|certification|type\s*ii|type\s*2|attestation|attested|compliant|compliance|listed|listing|audited)\b)|(?:\b(?:soc\s*2|iso\s*27001|csa\s*star|pci\s*dss|hipaa)\s+(?:certified|type\s*ii|type\s*2|attested|attestation)\b[^.!?]{0,60}\b(?:bugsnaps|mypentest|endpointradar|phishlens|myrecon)\b)|\b(?:certified\s+retesting|verified\s+auditor\s+attestations?|satisfy\s+soc\s*2)\b/i.test(
        sentence
      );
    if (selfCertMatch && !isQuestion && !hasNegation && !THIRD_PARTY_PROVIDER_RE.test(sentence) && !CUSTOMER_READINESS_RE.test(sentence)) {
      fail(p.slug, "AUTH-NO-SELF-CERT", `Unverified self-certification claim: "${sentence}"`);
    }

    const fabricatedMatch =
      /\b(?:trusted\s+by|used\s+by|over|more\s+than)\s*\d[\d,]*(?:\+|\s*(?:k|thousand|million))?\s+(?:companies|enterprises|teams|developers|organizations|organisations|customers|clients)\b/i.test(
        sentence
      ) ||
      /\b(?:customer\s+(?:testimonials?|logos?|case\s+studies|reviews)|what\s+our\s+customers\s+say|fortune\s+500\s+(?:clients|customers))\b/i.test(
        sentence
      ) ||
      /\b(?:mypentest|bugsnaps)\s+(?:outperforms?|beats?|scored\s+\d+%)\b/i.test(sentence) ||
      /\breduces?\s+(?:average\s+)?mttr\s+from\s+\w+\s+to\s+\w+/i.test(sentence);
    if (fabricatedMatch && !isQuestion && !hasNegation) {
      fail(p.slug, "AUTH-NO-FABRICATED-PROOF", `Fabricated social proof / unverified quantitative claim: "${sentence}"`);
    }

    const unshippedMatch =
      /\b(?:mypentest|bugsnaps)\b[^.!?]{0,90}\b(?:native\s+ci(?:\/cd)?\s+(?:triggers?|integration)|github\s+actions\s+integration|scheduled\s+(?:retests?|scans?)|cron\s+scans?|openapi(?:\s*\/\s*swagger)?\s+import|swagger\s+import|unlimited\s+free\s+scans?|headless[- ]+browser|proof[- ]+of[- ]+exploit)\b/i.test(
        sentence
      ) ||
      /\bmyrecon\b[^.!?]{0,50}\b(?:feeds?|pipes?|sends?|passes?|pushes?)\b[^.!?]{0,50}\bmypentest\b/i.test(sentence) ||
      /\bmypentest\b[^.!?]{0,60}\bfree\s+(?:to\s+run\s+)?on\s+every\s+release\b/i.test(sentence) ||
      /\bunlimited\s+free\s+scans?\b/i.test(sentence);
    if (unshippedMatch && !isQuestion && !hasNegation && !/\bseparate\s+from\b/i.test(sentence)) {
      fail(p.slug, "AUTH-NO-UNSHIPPED-MYPENTEST-CLAIMS", `Unshipped or contradictory product capability claim: "${sentence}"`);
    }
  }
}

const ruleBreakdown = {};
for (const err of errors) {
  ruleBreakdown[err.ruleId] = (ruleBreakdown[err.ruleId] || 0) + 1;
}
const warnBreakdown = {};
for (const w of warnings) {
  warnBreakdown[w.ruleId] = (warnBreakdown[w.ruleId] || 0) + 1;
}

const report = {
  checkedAt: new Date().toISOString(),
  todayIST,
  totalPostsInCatalog: posts.length,
  postsChecked: targetPosts.length,
  allowShort,
  errorCount: errors.length,
  warningCount: warnings.length,
  ruleBreakdown,
  warnBreakdown,
  postsOver3000Words: summaryRows.filter((r) => r.words > 3000).length,
  mandatoryBreachSummariesComplete: summaryRows.filter((r) => r.mandatoryBreachSummary && r.hasBreachSummary).length,
  mandatoryBreachSummariesTotal: MANDATORY_BREACH_SUMMARY_SLUGS.size,
  postsWith3PlusHttpsSources: summaryRows.filter((r) => r.httpsSources >= 3).length,
  postsWithKeywords: summaryRows.filter((r) => r.keywords > 0).length,
  errors,
  warnings,
  posts: summaryRows,
};

if (reportPath) {
  fs.writeFileSync(path.resolve(reportPath), JSON.stringify(report, null, 2) + "\n");
}

if (jsonOut) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(
    `Blog Quality Check: ${targetPosts.length}/${posts.length} posts checked | >3000w: ${report.postsOver3000Words}/${targetPosts.length} | mandatory breachSummary: ${report.mandatoryBreachSummariesComplete}/${report.mandatoryBreachSummariesTotal} | >=3 HTTPS sources: ${report.postsWith3PlusHttpsSources}/${targetPosts.length} | keywords: ${report.postsWithKeywords}/${targetPosts.length}`
  );
  console.log(`Errors: ${errors.length}, Warnings: ${warnings.length}${allowShort ? " (--allow-short active)" : ""}`);
  if (Object.keys(ruleBreakdown).length > 0) {
    console.log("Error breakdown by rule:");
    for (const [rule, count] of Object.entries(ruleBreakdown).sort((a, b) => b[1] - a[1])) {
      console.log(`  - ${rule}: ${count}`);
    }
  }
  if (Object.keys(warnBreakdown).length > 0) {
    console.log("Warning breakdown by rule:");
    for (const [rule, count] of Object.entries(warnBreakdown).sort((a, b) => b[1] - a[1])) {
      console.log(`  - ${rule}: ${count}`);
    }
  }
  if (errors.length > 0) {
    console.log("\nSample errors (first 20):");
    for (const err of errors.slice(0, 20)) {
      console.error(`  FAIL [${err.ruleId}] ${err.slug}: ${err.message}`);
    }
  }
}

process.exitCode = errors.length > 0 ? 1 : 0;
