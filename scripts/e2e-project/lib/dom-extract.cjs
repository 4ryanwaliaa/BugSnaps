"use strict";

const {
  decodeEntities,
  normalizeForParity,
  parseHtml,
  extractVisibleText,
  extractVisibleLines,
  extractHeadings,
  flattenJsonLd,
  extractPage: baseExtractPage,
  isStaticAssetUrl,
  findFirst,
  findAll,
} = require("../../e2e-seo/lib/html-parser.cjs");
const { normalizePath } = require("./http.cjs");

function extractPage(html, routePath, canonicalOrigin = "https://bugsnaps.in") {
  const parsed = baseExtractPage(html, routePath, canonicalOrigin);
  const tree = parseHtml(html);
  const headerNodes = findAll(tree, (n) => n.tag === "header");
  const footerNodes = findAll(tree, (n) => n.tag === "footer");
  parsed.headerText = headerNodes.map((n) => extractVisibleText(n)).filter(Boolean).join("\n");
  parsed.footerText = footerNodes.map((n) => extractVisibleText(n)).filter(Boolean).join("\n");
  return parsed;
}

const ADR_ACRONYM_RE = /\bADR\b/;
const ADR_PHRASE_RE = /\b(?:Automated|Active)\s+Detection\s+(?:&|and)\s+Response\b/i;
const STALE_NON_EDR_RE =
  /(?:\bnot\s+an\s+(?:endpoint\s+detection\s+and\s+response\s*\(?\s*EDR\s*\)?|EDR(?:\s+(?:platform|agent|tool|solution))?)\b|\bIs\s+EndpointRadar\s+(?:an|a\s+free)\s+EDR[^?]*\?\s*No\b)/i;

const PRODUCT_KEYWORDS = {
  mypentest: /\bmypentest\b/i,
  phishlens: /\bphishlens\b/i,
  endpointradar: /\bendpointradar\b/i,
  myrecon: /\bmyrecon\b/i,
};

function extractPathFromUrl(rawUrl, canonicalOrigin = "https://bugsnaps.in") {
  if (!rawUrl || typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.startsWith("#") || /^(?:mailto:|tel:|javascript:)/i.test(trimmed)) {
    return null;
  }
  try {
    const u = new URL(trimmed, canonicalOrigin + "/");
    if (u.origin !== canonicalOrigin) return null;
    return normalizePath(u.pathname);
  } catch {
    return null;
  }
}

function extractVideos(html, root = null) {
  const tree = root || parseHtml(html);
  const videoNodes = findAll(tree, (n) => n.tag === "video");
  const videos = videoNodes.map((v) => {
    const directSrc = (v.attrs.src || "").trim();
    const childSources = findAll(v, (n) => n.tag === "source").map((s) => ({
      src: (s.attrs.src || "").trim(),
      type: (s.attrs.type || "").trim().toLowerCase(),
    }));
    const sources = [...childSources];
    if (directSrc && !sources.some((s) => s.src === directSrc)) {
      const inferredType = /\.mp4(?:$|\?)/i.test(directSrc)
        ? "video/mp4"
        : /\.webm(?:$|\?)/i.test(directSrc)
          ? "video/webm"
          : (v.attrs.type || "").trim().toLowerCase();
      sources.unshift({ src: directSrc, type: inferredType });
    }
    const tracks = findAll(v, (n) => n.tag === "track").map((t) => ({
      kind: (t.attrs.kind || "").trim().toLowerCase(),
      src: (t.attrs.src || "").trim(),
      srclang: (t.attrs.srclang || t.attrs.srcLang || "").trim().toLowerCase(),
      label: (t.attrs.label || "").trim(),
    }));
    return {
      src: directSrc,
      poster: (v.attrs.poster || "").trim(),
      controls: Object.prototype.hasOwnProperty.call(v.attrs, "controls"),
      preload: (v.attrs.preload || "").trim().toLowerCase(),
      sources,
      tracks,
    };
  });

  const eagerYoutubeIframes = (html || "").match(/<iframe\b[^>]*src\s*=\s*["'][^"']*youtube/gi) || [];
  const hasTutorialHowToUse = Boolean(
    html && html.includes('id="how-to-use"') && html.includes("https://www.youtube.com/watch?v=wZM29H-GTvU")
  );

  return {
    videos,
    eagerYoutubeIframeCount: eagerYoutubeIframes.length,
    hasTutorialHowToUse,
  };
}

function extractNavAndFooter(html, canonicalOrigin = "https://bugsnaps.in", root = null) {
  const tree = root || parseHtml(html);
  const headerNode = findFirst(tree, (n) => n.tag === "header");
  const navNodes = findAll(tree, (n) => n.tag === "nav");
  const footerNode = findFirst(tree, (n) => n.tag === "footer");
  const mainNode = findFirst(tree, (n) => n.tag === "main");

  function collectLinks(node) {
    if (!node) return [];
    return findAll(node, (n) => n.tag === "a" && typeof n.attrs.href === "string").map((a) => ({
      href: a.attrs.href.trim(),
      path: extractPathFromUrl(a.attrs.href, canonicalOrigin),
      text: extractVisibleText(a),
    }));
  }

  const headerLinks = collectLinks(headerNode);
  const navLinks = navNodes.flatMap(collectLinks);
  const footerLinks = collectLinks(footerNode);
  const mainLinks = collectLinks(mainNode);

  return {
    headerLinks,
    navLinks,
    footerLinks,
    mainLinks,
    headerPaths: new Set(headerLinks.map((l) => l.path).filter(Boolean)),
    navPaths: new Set(navLinks.map((l) => l.path).filter(Boolean)),
    footerPaths: new Set(footerLinks.map((l) => l.path).filter(Boolean)),
    mainPaths: new Set(mainLinks.map((l) => l.path).filter(Boolean)),
  };
}

function collectJsonLdStrings(value, out = []) {
  if (typeof value === "string") {
    out.push(value);
  } else if (Array.isArray(value)) {
    for (const item of value) collectJsonLdStrings(item, out);
  } else if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      if (k === "@context" || k === "@id" || k === "url" || k === "contentUrl" || k === "thumbnailUrl") continue;
      collectJsonLdStrings(v, out);
    }
  }
  return out;
}

function extractAdrViolations(parsed, rawExtraTexts = []) {
  const findings = [];
  if (!parsed) return findings;

  const segments = [
    { label: "<title>", text: parsed.title || "" },
    { label: 'meta[name="description"]', text: parsed.description || "" },
    { label: 'meta[property="og:title"]', text: parsed.meta?.["og:title"] || "" },
    { label: 'meta[property="og:description"]', text: parsed.meta?.["og:description"] || "" },
    { label: "<header>", text: parsed.headerText || "" },
    { label: "<main>", text: parsed.mainText || "" },
    { label: "<footer>", text: parsed.footerText || "" },
    { label: "JSON-LD", text: collectJsonLdStrings(parsed.jsonLdNodes || []).join("\n") },
  ];

  for (let i = 0; i < rawExtraTexts.length; i++) {
    segments.push({ label: `extra[${i}]`, text: rawExtraTexts[i] || "" });
  }

  for (const seg of segments) {
    if (!seg.text) continue;
    const acronymMatch = seg.text.match(ADR_ACRONYM_RE);
    if (acronymMatch) {
      const idx = acronymMatch.index || 0;
      const snippet = seg.text.slice(Math.max(0, idx - 30), idx + 40).replace(/\s+/g, " ").trim();
      findings.push({ location: seg.label, kind: "ADR_ACRONYM", snippet });
    }
    const phraseMatch = seg.text.match(ADR_PHRASE_RE);
    if (phraseMatch) {
      const idx = phraseMatch.index || 0;
      const snippet = seg.text.slice(Math.max(0, idx - 25), idx + 55).replace(/\s+/g, " ").trim();
      findings.push({ location: seg.label, kind: "ADR_PHRASE", snippet });
    }
  }

  return findings;
}

function checkTextForAdr(text, label = "text") {
  const findings = [];
  if (!text) return findings;
  const acronymMatch = text.match(ADR_ACRONYM_RE);
  if (acronymMatch) {
    const idx = acronymMatch.index || 0;
    findings.push({
      location: label,
      kind: "ADR_ACRONYM",
      snippet: text.slice(Math.max(0, idx - 30), idx + 40).replace(/\s+/g, " ").trim(),
    });
  }
  const phraseMatch = text.match(ADR_PHRASE_RE);
  if (phraseMatch) {
    const idx = phraseMatch.index || 0;
    findings.push({
      location: label,
      kind: "ADR_PHRASE",
      snippet: text.slice(Math.max(0, idx - 25), idx + 55).replace(/\s+/g, " ").trim(),
    });
  }
  return findings;
}

function parseNumericPrice(raw) {
  const n = Number(String(raw || "").replace(/,/g, ""));
  return Number.isFinite(n) ? n : null;
}

function extractOffersFromJsonLd(jsonLdNodes = []) {
  const offers = [];
  function walk(node, parentName = "") {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      for (const item of node) walk(item, parentName);
      return;
    }
    const curName = typeof node.name === "string" ? node.name : parentName;
    if (node["@type"] === "Offer" || node["@type"] === "AggregateOffer") {
      offers.push({
        name: curName,
        price: node.price ?? node.lowPrice ?? null,
        priceCurrency: node.priceCurrency || "",
        description: node.description || "",
      });
    }
    if (node.offers) walk(node.offers, curName);
  }
  for (const node of jsonLdNodes) walk(node);
  return offers;
}

const BUNDLE_PHRASE_RE = /\ball[- ]?(?:bugsnaps[- ]?)?tools(?:\s+security)?\s+bundle/i;
const FAQ_HEADING_RE = /^\s*(?:frequently asked questions|questions people ask|faq|common questions)\b/i;
const NON_FAQ_BLOCK_TAGS = new Set([
  "address", "article", "aside", "blockquote", "br", "dd", "details",
  "dialog", "div", "dl", "dt", "fieldset", "figcaption", "figure",
  "footer", "form", "h1", "h2", "h3", "h4", "h5", "h6", "header",
  "hgroup", "hr", "li", "main", "nav", "ol", "p", "pre", "section",
  "summary", "table", "tbody", "td", "tfoot", "th", "thead", "tr", "ul",
]);
const NON_FAQ_SKIP_TAGS = new Set(["script", "style", "noscript", "template", "svg"]);

function classifyPriceMatch(text, matchIndex, matchLen, currency) {
  const before = text.slice(Math.max(0, matchIndex - 50), matchIndex).toLowerCase();
  const unlockBefore = text.slice(Math.max(0, matchIndex - 70), matchIndex).toLowerCase();
  const after = text.slice(matchIndex + matchLen, matchIndex + matchLen + 50).toLowerCase();
  const immediateAfter = text.slice(matchIndex + matchLen, matchIndex + matchLen + 22).toLowerCase();

  const isRecurring =
    /^\s*(?:\/\s*(?:mo|month|monthly)\b|per\s+month\b|\(\s*monthly\s*\)|monthly\b)/i.test(immediateAfter) ||
    (!/\/\s*monthly\s*$/i.test(before.slice(-16)) && /\bmonthly\s*:?\s*$/i.test(before.slice(-16)));

  const isOneTimeUnlock =
    /\b(?:report\s+)?unlock\b[^₹$.!?;,\n]{0,55}(?:(?:₹|US\$|\$)\s*[\d,.]+\s*\/\s*)?$/i.test(unlockBefore) ||
    /^\s*\(?\s*one[- ]time\s+unlock\b/i.test(immediateAfter) ||
    /\bunlock\b/i.test(immediateAfter);

  const isSavingsOrStrike =
    /\b(?:save|saves|saving|discount|off|total|standalone|was|regularly)\b[^₹$]{0,25}$/i.test(before) ||
    /(?:₹|US\$|\$)\s*[\d,.]+\s*\/\s*(?:mo|month|monthly)\s*$/i.test(before) ||
    /\bvs\.?\s*$/i.test(before) ||
    /^\s*(?:\/\s*(?:mo|month|monthly)\s*)?(?:\([^)]*%?\s*off\)|off\b|\bstandalone\b|\bregularly\b)/i.test(after);

  const isComparative =
    (currency === "inr" &&
      (/\bin\s+india\b[^₹$]{0,20}$/i.test(before) ||
        /\bindia\s+checkout\s+is\s+in\b/i.test(before) ||
        /^\s*(?:\/\s*(?:mo|month|monthly)\s*)?in\s+india\b/i.test(after) ||
        /^\s*(?:\/\s*(?:mo|month|monthly)\s*)?(?:off\)\s*)?\/\s*(?:US\$|\$)/i.test(after) ||
        /(?:US\$|\$)\s*[\d,.]+\s*\/\s*$/i.test(before))) ||
    (currency === "usd" &&
      (/\binternationally\b[^₹$]{0,20}$/i.test(before) ||
        /^\s*(?:\/\s*(?:mo|month|monthly)\s*)?internationally\b/i.test(after)));

  return {
    isRecurring,
    isOneTimeUnlock,
    isSavingsOrStrike,
    isComparative,
  };
}

function extractAnnotatedPrices(text) {
  const entries = [];
  for (const m of text.matchAll(/₹\s*([\d,]+(?:\.\d+)?)/g)) {
    const value = parseNumericPrice(m[1]);
    if (value !== null && value > 0) {
      entries.push({
        currency: "inr",
        value,
        raw: m[0],
        ...classifyPriceMatch(text, m.index || 0, m[0].length, "inr"),
      });
    }
  }
  for (const m of text.matchAll(/(?:US\$|\$)\s*([\d,]+(?:\.\d+)?)/g)) {
    const value = parseNumericPrice(m[1]);
    if (value !== null && value > 0) {
      entries.push({
        currency: "usd",
        value,
        raw: m[0],
        ...classifyPriceMatch(text, m.index || 0, m[0].length, "usd"),
      });
    }
  }
  return entries;
}

function extractPricingSignals(html, parsed, root = null) {
  const tree = root || parseHtml(html);
  const mainNode = findFirst(tree, (n) => n.tag === "main") || tree;
  const mainText = (parsed && (parsed.mainTextNewlined || parsed.mainText)) || extractVisibleText(mainNode);

  const inrMatches = [...mainText.matchAll(/₹\s*([\d,]+(?:\.\d+)?)/g)].map((m) => ({
    raw: m[0],
    value: parseNumericPrice(m[1]),
  }));
  const usdMatches = [...mainText.matchAll(/(?:US\$|\$)\s*([\d,]+(?:\.\d+)?)/g)].map((m) => ({
    raw: m[0],
    value: parseNumericPrice(m[1]),
  }));

  const hasTrial7Day = /\b7[- ]day\s+free\s+trial\b|\bfree\s+for\s+7\s+days\b|\b7\s+days?\s+free\b/i.test(
    mainText
  );
  const hasBundleMention =
    BUNDLE_PHRASE_RE.test(mainText) || /\ball\s+4\s+tools\b|\ball[- ]tools\b/i.test(mainText);

  const mentionsProducts = {
    mypentest: PRODUCT_KEYWORDS.mypentest.test(mainText),
    phishlens: PRODUCT_KEYWORDS.phishlens.test(mainText),
    endpointradar: PRODUCT_KEYWORDS.endpointradar.test(mainText),
    myrecon: PRODUCT_KEYWORDS.myrecon.test(mainText),
  };

  function isFaqNode(node) {
    if (!node || node.type !== "element" || node.tag === "main") return false;
    const idAttr = `${node.attrs.id || ""} ${node.attrs["aria-labelledby"] || ""}`;
    if (/\bfaq\b/i.test(idAttr)) return true;
    if (node.tag === "details") return true;
    if (node.tag === "section" || node.tag === "div" || node.tag === "article") {
      const directHeading = (node.children || []).find(
        (c) => c.type === "element" && (c.tag === "h2" || c.tag === "h3") && FAQ_HEADING_RE.test(extractVisibleText(c))
      );
      if (directHeading) return true;
      if (node.tag === "section") {
        const firstH2 = findFirst(node, (c) => c.tag === "h2");
        if (firstH2 && FAQ_HEADING_RE.test(extractVisibleText(firstH2))) return true;
      }
    }
    const text = extractVisibleText(node);
    return Boolean(text && text.length <= 3200 && FAQ_HEADING_RE.test(text));
  }

  const faqSubtreeNodes = new Set();
  function markFaqSubtrees(node, inFaq) {
    if (!node || node.type !== "element") return;
    const hereIsFaq = inFaq || isFaqNode(node);
    if (hereIsFaq) faqSubtreeNodes.add(node);
    for (const child of node.children || []) {
      markFaqSubtrees(child, hereIsFaq);
    }
  }
  markFaqSubtrees(mainNode, false);

  function extractNonFaqText(node) {
    const parts = [];
    function walk(cur) {
      if (!cur) return;
      if (cur.type === "text") {
        parts.push(decodeEntities(cur.text).replace(/\s+/g, " "));
        return;
      }
      if (cur.type === "element") {
        if (faqSubtreeNodes.has(cur) || NON_FAQ_SKIP_TAGS.has(cur.tag)) return;
        const attrs = cur.attrs || {};
        if (Object.prototype.hasOwnProperty.call(attrs, "hidden")) return;
        if ((attrs["aria-hidden"] || "").trim().toLowerCase() === "true") return;
        const style = attrs.style || "";
        if (/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)(?:\s*!important)?\s*(?:;|$)/i.test(style)) {
          return;
        }
        const isBlock = NON_FAQ_BLOCK_TAGS.has(cur.tag);
        if (isBlock) parts.push("\n");
        for (const child of cur.children || []) walk(child);
        if (isBlock) parts.push("\n");
        return;
      }
      for (const child of cur.children || []) walk(child);
    }
    walk(node);
    return parts
      .join("")
      .split("\n")
      .map((line) => line.replace(/\s+/g, " ").trim())
      .filter(Boolean)
      .join("\n");
  }

  // Scan card/section containers including plain Tailwind <div> cards (without data-* or card/tier/plan classes)
  const CURRENCY_RE = /(?:₹|US\$|\$)\s*[\d,]+/;
  const containerNodes = findAll(mainNode, (n) => {
    if (faqSubtreeNodes.has(n)) return false;
    if (n.tag === "section" || n.tag === "article") return true;
    if (n.tag !== "div") return false;
    if (
      n.attrs["data-product"] ||
      n.attrs["data-plan"] ||
      n.attrs["data-pricing-scope"] ||
      n.attrs.id
    ) {
      return true;
    }
    const cls = n.attrs.class || "";
    if (/\b(?:card|tier|plan|bundle|pricing|rounded-(?:md|lg|xl|2xl|3xl)|border)\b/i.test(cls)) {
      return true;
    }
    const hasHeading = Boolean(findFirst(n, (c) => c.tag === "h2" || c.tag === "h3" || c.tag === "h4"));
    if (hasHeading && CURRENCY_RE.test(extractVisibleText(n))) return true;
    return false;
  });

  const scopedPrices = {
    mypentest: [],
    phishlens: [],
    endpointradar: [],
    myrecon: [],
    bundle: [],
  };

  function getHeadingText(node) {
    return findAll(node, (c) => c.tag === "h2" || c.tag === "h3" || c.tag === "h4")
      .map((c) => extractVisibleText(c))
      .filter(Boolean)
      .join(" ");
  }

  function hasDescendantMatchingScope(node, targetScope) {
    const descendants = findAll(
      node,
      (c) => c !== node && !faqSubtreeNodes.has(c) && (c.tag === "article" || c.tag === "section" || c.tag === "div")
    );
    for (const d of descendants) {
      // Do not let internal layout sub-columns/boxes inside an <article> card suppress the <article> itself
      // unless the descendant is itself an <article>/<section> or explicitly scoped via data-product/data-pricing-scope.
      if (node.tag === "article" && d.tag === "div" && !d.attrs["data-product"] && !d.attrs["data-pricing-scope"]) {
        continue;
      }
      const dt = extractNonFaqText(d).replace(/\n+/g, " ").trim();
      if (!dt || dt.length > 3200 || !CURRENCY_RE.test(dt)) continue;
      const dEntries = extractAnnotatedPrices(dt);
      const dHasPrimary = dEntries.some((e) => !e.isSavingsOrStrike && !e.isComparative && !e.isOneTimeUnlock);
      if (!dHasPrimary && !d.attrs["data-product"] && !d.attrs["data-pricing-scope"]) {
        continue;
      }
      const dHint = (d.attrs["data-product"] || d.attrs["data-pricing-scope"] || d.attrs.id || "").toLowerCase();
      const dHeadingText = getHeadingText(d);
      const dTools = Object.entries(PRODUCT_KEYWORDS)
        .filter(([id, re]) => dHint.includes(id) || re.test(dt))
        .map(([id]) => id);
      const dIsBundle =
        dHint.includes("bundle") ||
        (BUNDLE_PHRASE_RE.test(dt) &&
          (dTools.length !== 1 || BUNDLE_PHRASE_RE.test(dHeadingText)));
      if (targetScope === "bundle" && dIsBundle) return true;
      if (targetScope !== "bundle" && !dIsBundle) {
        if (dTools.length === 1 && dTools[0] === targetScope) return true;
      }
    }
    return false;
  }

  const matchedArticleScopes = new Map();
  function hasMatchedArticleAncestor(node, scope) {
    for (const [artNode, artScope] of matchedArticleScopes.entries()) {
      if (artScope !== scope || artNode === node) continue;
      if (findFirst(artNode, (c) => c === node)) return true;
    }
    return false;
  }

  for (const node of containerNodes) {
    if (faqSubtreeNodes.has(node)) continue;
    const scopeHint = (node.attrs["data-product"] || node.attrs["data-pricing-scope"] || node.attrs.id || "").toLowerCase();
    // Skip interactive multi-tool tab selectors (e.g. FreeTrialFlow with role="tablist") unless explicitly bundle-scoped
    if (
      !scopeHint.includes("bundle") &&
      !node.attrs["data-product"] &&
      findFirst(node, (c) => (c.attrs.role || "").toLowerCase() === "tablist")
    ) {
      continue;
    }

    const text = extractNonFaqText(node).replace(/\n+/g, " ").trim();
    if (!text || text.length > 3200) continue; // Skip outer wrappers covering the whole page

    const entries = extractAnnotatedPrices(text);
    const inr = entries.filter((e) => e.currency === "inr").map((e) => e.value);
    const usd = entries.filter((e) => e.currency === "usd").map((e) => e.value);
    if (inr.length === 0 && usd.length === 0) continue;

    // Skip multi-card grid wrappers containing >= 2 distinct child product cards
    const childCardTools = new Set();
    const childCards = findAll(
      node,
      (c) =>
        c !== node &&
        !faqSubtreeNodes.has(c) &&
        (c.tag === "article" ||
          c.tag === "section" ||
          (c.tag === "div" && Boolean(findFirst(c, (h) => h.tag === "h2" || h.tag === "h3" || h.tag === "h4"))))
    );
    for (const cc of childCards) {
      const ct = extractNonFaqText(cc).replace(/\n+/g, " ").trim();
      if (!ct || !CURRENCY_RE.test(ct)) continue;
      const matchedInChild = Object.entries(PRODUCT_KEYWORDS).filter(([, re]) => re.test(ct)).map(([id]) => id);
      if (matchedInChild.length === 1) childCardTools.add(matchedInChild[0]);
    }
    if (childCardTools.size >= 2) continue;

    const matchedTools = [];
    for (const [toolId, re] of Object.entries(PRODUCT_KEYWORDS)) {
      if (scopeHint.includes(toolId) || re.test(text)) matchedTools.push(toolId);
    }

    const headingText = getHeadingText(node);
    const hasExplicitBundleScope = (node.attrs["data-pricing-scope"] || "").toLowerCase().includes("bundle");
    const isBundle =
      scopeHint.includes("bundle") ||
      (BUNDLE_PHRASE_RE.test(text) &&
        (matchedTools.length !== 1 || hasExplicitBundleScope || BUNDLE_PHRASE_RE.test(headingText)));

    if (isBundle) {
      if (
        node.tag === "div" &&
        !node.attrs["data-product"] &&
        !node.attrs["data-pricing-scope"] &&
        hasMatchedArticleAncestor(node, "bundle")
      ) {
        continue;
      }
      if (!hasDescendantMatchingScope(node, "bundle")) {
        scopedPrices.bundle.push({ inr, usd, entries, text });
        if (node.tag === "article") matchedArticleScopes.set(node, "bundle");
      }
      continue;
    }

    if (matchedTools.length === 1) {
      const toolId = matchedTools[0];
      if (
        node.tag === "div" &&
        !node.attrs["data-product"] &&
        !node.attrs["data-pricing-scope"] &&
        hasMatchedArticleAncestor(node, toolId)
      ) {
        continue;
      }
      if (!hasDescendantMatchingScope(node, toolId)) {
        scopedPrices[toolId].push({ inr, usd, entries, text });
        if (node.tag === "article") matchedArticleScopes.set(node, toolId);
      }
    }
  }

  // Fallback line-based extraction operates strictly on non-FAQ <main> text
  const nonFaqMainText = html ? extractNonFaqText(mainNode) : mainText;
  const lines = nonFaqMainText.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  for (const line of lines) {
    const entries = extractAnnotatedPrices(line);
    const inr = entries.filter((e) => e.currency === "inr").map((e) => e.value);
    const usd = entries.filter((e) => e.currency === "usd").map((e) => e.value);
    if (inr.length === 0 && usd.length === 0) continue;

    const matched = Object.entries(PRODUCT_KEYWORDS)
      .filter(([, re]) => re.test(line))
      .map(([id]) => id);
    const isCrossSellOnly =
      matched.length === 1 &&
      /\b(?:included\s+in|also\s+in|part\s+of)\s+(?:the\s+)?all[- ]/i.test(line);

    if (BUNDLE_PHRASE_RE.test(line) && !isCrossSellOnly) {
      if (scopedPrices.bundle.length === 0) {
        scopedPrices.bundle.push({ inr, usd, entries, text: line });
      }
      continue;
    }
    if (matched.length === 1 && scopedPrices[matched[0]].length === 0) {
      scopedPrices[matched[0]].push({ inr, usd, entries, text: line });
    }
  }

  // Inspect trial CTAs/forms for live external payment auto-redirect leaks
  const interactiveTrialNodes = findAll(
    mainNode,
    (n) => n.tag === "a" || n.tag === "button" || n.tag === "form"
  ).filter((n) => {
    const t = extractVisibleText(n);
    const href = n.attrs.href || "";
    const action = n.attrs.action || "";
    const dataTrial = n.attrs["data-trial"] || "";
    return /trial|7[- ]day/i.test(`${t} ${href} ${action} ${dataTrial}`);
  });

  const liveCheckoutRedirectInTrial = interactiveTrialNodes.some((n) => {
    const target = `${n.attrs.href || ""} ${n.attrs.action || ""}`;
    return /razorpay\.com|paypal\.com|firebaseio\.com/i.test(target);
  });

  const hasNaNOrUndefined =
    /\bNaN\b/.test(mainText) ||
    /(?:₹|\$|US\$|price|bundle|total|trial)\s*:?\s*undefined\b/i.test(mainText) ||
    /\bundefined\s*(?:₹|\$|US\$|\/mo|per\s+month)/i.test(mainText);

  return {
    inrMatches,
    usdMatches,
    hasInr: inrMatches.length > 0,
    hasUsd: usdMatches.length > 0,
    hasTrial7Day,
    hasBundleMention,
    mentionsProducts,
    scopedPrices,
    offers: extractOffersFromJsonLd(parsed ? parsed.jsonLdNodes : []),
    interactiveTrialNodesCount: interactiveTrialNodes.length,
    liveCheckoutRedirectInTrial,
    hasNaNOrUndefined,
  };
}

module.exports = {
  decodeEntities,
  normalizeForParity,
  parseHtml,
  extractVisibleText,
  extractVisibleLines,
  extractHeadings,
  flattenJsonLd,
  extractPage,
  isStaticAssetUrl,
  findFirst,
  findAll,
  extractPathFromUrl,
  extractVideos,
  extractNavAndFooter,
  extractAdrViolations,
  checkTextForAdr,
  extractPricingSignals,
  STALE_NON_EDR_RE,
  ADR_ACRONYM_RE,
  ADR_PHRASE_RE,
};
