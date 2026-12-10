"use strict";

const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const http = require("node:http");

const CANONICAL = "https://bugsnaps.in";

const PRODUCT_META = {
  mypentest: {
    name: "MyPentest",
    route: "/mypentest",
    video: "/videos/mypentest/mypentest-explainer.mp4",
    poster: "/videos/mypentest/mypentest-poster.jpg",
    vtt: "/videos/mypentest/mypentest-captions.vtt",
    inr: 1499,
    usd: 14.99,
    tagline: "Main automated web penetration testing platform",
  },
  phishlens: {
    name: "PhishLens",
    route: "/phishing-detector",
    video: "/videos/phishlens/phishlens-demo.mp4",
    poster: "/videos/phishlens/phishlens-poster.jpg",
    vtt: "/videos/phishlens/phishlens-captions.vtt",
    inr: 399,
    usd: 4.99,
    tagline: "Phishing link and email inspection engine",
  },
  endpointradar: {
    name: "EndpointRadar",
    route: "/endpointradar",
    video: "/videos/endpointradar/endpointradar-demo.mp4",
    poster: "/videos/endpointradar/endpointradar-poster.jpg",
    vtt: "/videos/endpointradar/endpointradar-captions.vtt",
    inr: 799,
    usd: 9.99,
    tagline: "EndpointRadar EDR telemetry and Windows posture platform",
  },
  myrecon: {
    name: "MyRecon",
    route: "/myrecon",
    video: "/videos/myrecon/myrecon-demo.mp4",
    poster: "/videos/myrecon/myrecon-poster.jpg",
    vtt: "/videos/myrecon/myrecon-captions.vtt",
    inr: 299,
    usd: 3.99,
    tagline: "OSINT reconnaissance and digital footprint discovery",
  },
};

const LANDING_VERBS = [
  "Audit", "Protect", "Inspect", "Monitor", "Harden", "Detect",
  "Validate", "Review", "Scan", "Secure", "Check", "Verify",
  "Assess", "Track", "Analyze", "Evaluate", "Test", "Guard",
  "Confirm", "Probe", "Profile", "Examine", "Screen", "Watch",
  "Strengthen", "Baseline", "Trace", "Catalog", "Surface", "Triage",
];
const LANDING_NOUNS = [
  "APIs", "Portals", "Endpoints", "Workloads", "Domains", "Headers",
  "Sessions", "Tokens", "Gateways", "Subdomains", "Inboxes", "Hosts",
  "Services", "Assets", "Clusters", "Cookies", "Webhooks", "Routes",
  "Records", "Mailboxes", "Certificates", "Buckets", "Edges", "Pipelines",
  "Consoles", "Profiles", "Registries", "Browsers", "Accounts", "Logs",
];
const LANDING_CONTEXTS = [
  "in SaaS", "in Cloud", "at Release", "at Edge", "Locally", "for AppSec",
  "on Windows", "in SOC", "with Logs", "for Startups", "in Staging", "by Tenant",
  "for DevSec", "with Speed", "in Triage", "on Linux", "for Audits", "at Scale",
  "with Rules", "in CI", "for Ops", "on Hosts", "with Alerts", "for Teams",
  "in Prod", "at Rest", "in Transit", "with JSON", "for Leads", "with Care",
];

function buildLandingSpecs() {
  const specs = [];
  const productOrder = ["mypentest", "phishlens", "endpointradar", "myrecon"];
  for (let pIdx = 0; pIdx < productOrder.length; pIdx++) {
    const prod = productOrder[pIdx];
    const meta = PRODUCT_META[prod];
    for (let i = 0; i < 30; i++) {
      const verb = LANDING_VERBS[(i + pIdx * 7) % LANDING_VERBS.length];
      const noun = LANDING_NOUNS[(i + pIdx * 11) % LANDING_NOUNS.length];
      const ctx = LANDING_CONTEXTS[(i + pIdx * 13) % LANDING_CONTEXTS.length];
      const slug = `${prod}-${verb.toLowerCase()}-${noun.toLowerCase()}-${i + 1}`;
      const route = `/solutions/${slug}`;
      const titleBase = `${verb} ${noun} #${i + 1} with ${meta.name} ${ctx}`;
      const title = titleBase.slice(0, 64);
      const description = `Scenario ${pIdx * 30 + i + 1}: ${meta.name} helps teams ${verb.toLowerCase()} ${noun.toLowerCase()} ${ctx.toLowerCase()} with transparent steps, local video demos, and a 7-day trial.`;
      specs.push({
        route,
        slug,
        prod,
        meta,
        title,
        description: description.slice(0, 160),
        h1: `${verb} ${noun} ${ctx} with ${meta.name}`,
      });
    }
  }
  return specs;
}

function makeFakeMp4Buffer() {
  const size = 108 * 1024;
  const buf = Buffer.alloc(size, 0);
  // ISO BMFF ftyp box: [size=24][ftyp][isom][minor=512][isom][iso2]
  buf.writeUInt32BE(24, 0);
  buf.write("ftyp", 4, "ascii");
  buf.write("isom", 8, "ascii");
  buf.writeUInt32BE(512, 12);
  buf.write("isom", 16, "ascii");
  buf.write("iso2", 20, "ascii");
  // mdat box header
  buf.writeUInt32BE(size - 24, 24);
  buf.write("mdat", 28, "ascii");
  return buf;
}

function makeFakeJpegBuffer() {
  const buf = Buffer.alloc(2048, 0xaa);
  buf[0] = 0xff;
  buf[1] = 0xd8;
  buf[2] = 0xff;
  buf[3] = 0xe0;
  buf[buf.length - 2] = 0xff;
  buf[buf.length - 1] = 0xd9;
  return buf;
}

function makeFakePngBuffer() {
  const buf = Buffer.alloc(1536, 0x11);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(buf, 0);
  return buf;
}

function renderLayout({ route, title, description, bodyHtml, jsonLd = [], noindex = false }) {
  const canonical = `${CANONICAL}${route === "/" ? "" : route}`;
  const jsonLdScripts = jsonLd
    .map((obj) => `<script type="application/ld+json">${JSON.stringify(obj)}</script>`)
    .join("\n");
  const robotsMeta = noindex ? `<meta name="robots" content="noindex, nofollow" />` : "";
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <meta name="description" content="${description}" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:image" content="/videos/mypentest/mypentest-poster.jpg" />
  <link rel="canonical" href="${canonical}" />
  ${robotsMeta}
  ${jsonLdScripts}
</head>
<body>
  <header>
    <nav aria-label="main">
      <a href="/">BugSnaps</a>
      <a href="/products">Products</a>
      <a href="/mypentest">MyPentest</a>
      <a href="/phishing-detector">PhishLens</a>
      <a href="/endpointradar">EndpointRadar</a>
      <a href="/myrecon">MyRecon</a>
      <a href="/pricing">Pricing</a>
      <a href="/free-tools">Free Tools</a>
      <a href="/services">Services</a>
      <a href="/resources">Resources</a>
      <a href="/contact">Contact</a>
      <a href="/mypentest/app/new">Run MyPentest free</a>
    </nav>
  </header>
  <main>
    ${bodyHtml}
  </main>
  <footer>
    <nav aria-label="footer">
      <a href="/products">Products</a>
      <a href="/mypentest">MyPentest</a>
      <a href="/phishing-detector">PhishLens</a>
      <a href="/endpointradar">EndpointRadar</a>
      <a href="/myrecon">MyRecon</a>
      <a href="/pricing">Pricing</a>
      <a href="/open-source">Open Source</a>
      <a href="/community">Community</a>
      <a href="/compare">Comparisons</a>
      <a href="/site-map">Site Map</a>
    </nav>
  </footer>
</body>
</html>`;
}

function makeVideoTag(meta) {
  return `<video controls preload="metadata" poster="${meta.poster}">
    <source src="${meta.video}" type="video/mp4" />
    <track kind="captions" src="${meta.vtt}" srclang="en" label="English" default />
  </video>`;
}

function makeVideoObject(meta, name, description) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name,
    description,
    thumbnailUrl: `${CANONICAL}${meta.poster}`,
    contentUrl: `${CANONICAL}${meta.video}`,
    uploadDate: "2026-11-20",
    duration: "PT1M0S",
  };
}

function buildSubstantiveProse(topic, prodName) {
  const sentences = [
    `${prodName} provides structured security workflows for ${topic} so engineering and security teams can evaluate exposure with reproducible steps and clear remediation notes.`,
    `During daily reviews, operators verify configuration posture, session boundaries, certificate hygiene, and public attack surfaces without relying on opaque scoring claims.`,
    `Each run separates confirmed observations from informational signals so triage queues remain manageable across staging and production environments.`,
    `Teams can review findings alongside local documentation, compare remediation priorities, and export structured evidence for internal security reviews.`,
    `When deploying across distributed services, consistent baseline checks help detect drift in HTTP headers, endpoint controls, mail authentication records, and exposed administrative interfaces.`,
    `Operators keep sensitive credentials and local test targets strictly inside their own workspace while evaluating features during the 7-day free trial.`,
    `Combining automated checks with manual verification ensures findings map cleanly to owner teams, ticket queues, and scheduled release milestones.`,
    `Documentation covers deployment prerequisites, supported operating systems, and safe scope rules so teams can start quickly without disrupting live production workloads.`,
    `Cross-tool workflows allow engineers to check web applications with MyPentest, inspect suspicious messages with PhishLens, monitor endpoint telemetry via EndpointRadar EDR, and map public exposure with MyRecon.`,
    `Transparent reporting keeps every technical stakeholder aligned on severity, reproduction evidence, and practical verification steps after fixes ship.`,
    `Organizations reviewing open-source editions can also inspect local CLI helpers under the BugSnaps community repository before choosing a commercial or bundle plan.`,
    `Every workflow avoids unverified compliance guarantees and keeps all execution logs and remediation timelines grounded in observable test output.`,
    `Security leads review per-tool pricing across regional INR and international USD plans so procurement stays predictable for teams of any size.`,
    `Embedded local MP4 demonstrations and WebVTT caption tracks allow engineers to inspect workflow steps directly inside the browser without external tracker dependencies.`,
  ];
  return `<p>${sentences.slice(0, 7).join(" ")}</p><p>${sentences.slice(7).join(" ")}</p>`;
}

function createTempRepoFixture(mutation) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "bugsnaps-e2e-selftest-"));

  const pkg = {
    name: "bugsnaps-mock",
    private: mutation === "MUT-F7-NOT-PRIVATE" ? false : true,
    scripts: {
      lint: "next lint",
      build: "next build",
    },
  };
  fs.writeFileSync(path.join(tmpDir, "package.json"), JSON.stringify(pkg, null, 2));
  fs.writeFileSync(
    path.join(tmpDir, ".gitignore"),
    "/node_modules\n/.next/\n.env*\n/Recon-main/\n*.xlsx\n/clients/\n/docs/security/\n"
  );
  fs.writeFileSync(path.join(tmpDir, ".vercelignore"), "/video/\n");

  if (mutation !== "MUT-F6-MISSING-LICENSE") {
    fs.writeFileSync(
      path.join(tmpDir, "LICENSE"),
      "MIT License\n\nCopyright (c) 2026 BugSnaps\nPermission is hereby granted, free of charge, to any person obtaining a copy.\n"
    );
  }
  fs.writeFileSync(
    path.join(tmpDir, "README.md"),
    "# BugSnaps Local Security Suite\n\nIncludes MyPentest, PhishLens, EndpointRadar (EDR), and MyRecon with local open-source tooling under `open-source/`.\n"
  );

  // open-source/endpointradar-edr/
  const edrRoot = path.join(tmpDir, "open-source", "endpointradar-edr");
  const edrSrc = path.join(edrRoot, "src", "endpointradar_edr");
  const edrTests = path.join(edrRoot, "tests");
  fs.mkdirSync(edrSrc, { recursive: true });
  fs.mkdirSync(edrTests, { recursive: true });

  fs.writeFileSync(
    path.join(edrRoot, "pyproject.toml"),
    `[project]\nname = "endpointradar-edr"\nversion = "0.1.0"\nrequires-python = ">=3.9"\n\n[project.scripts]\nendpointradar-edr = "endpointradar_edr.cli:main"\n`
  );
  fs.writeFileSync(
    path.join(edrRoot, "README.md"),
    "# EndpointRadar EDR (Open-Source)\n\nLocal Windows & cross-platform EndpointRadar EDR posture and telemetry CLI.\n"
  );
  fs.writeFileSync(
    path.join(edrRoot, "LICENSE"),
    "MIT License\n\nPermission is hereby granted, free of charge.\n"
  );
  fs.writeFileSync(path.join(edrSrc, "__init__.py"), '"""EndpointRadar EDR local package."""\n__version__ = "0.1.0"\n');

  const crashOnInvalid = mutation === "MUT-F6-CLI-CRASH";
  const cliPy = `from __future__ import annotations
import argparse
import json
import os
import sys

def run_scan(target: str) -> dict:
    if not os.path.exists(target):
        raise FileNotFoundError(f"Target path does not exist: {target}")
    return {
        "tool": "EndpointRadar EDR",
        "target": target,
        "process_checks": "ok",
        "network_checks": "ok",
        "persistence_checks": "ok",
        "findings": [],
    }

def main(argv=None) -> int:
    ${crashOnInvalid ? 'if argv is None: argv = sys.argv[1:]\n    if "--invalid-flag-xyz" in argv:\n        raise RuntimeError("Simulated unhandled crash")' : ""}
    parser = argparse.ArgumentParser(prog="endpointradar-edr", description="EndpointRadar EDR posture CLI")
    sub = parser.add_subparsers(dest="cmd")
    scan_p = sub.add_parser("scan", help="Run read-only EDR posture scan")
    scan_p.add_argument("--target", required=True, help="Target directory")
    scan_p.add_argument("-f", "--format", choices=("json", "text"), default="text", help="Output format")
    try:
        args = parser.parse_args(argv)
    except SystemExit as exc:
        return int(exc.code or 0)
    if args.cmd != "scan":
        parser.print_help()
        return 0 if args.cmd is None else 2
    try:
        res = run_scan(args.target)
    except FileNotFoundError as exc:
        print(str(exc), file=sys.stderr)
        return 2
    if args.format == "json":
        print(json.dumps(res))
    else:
        print(f"EndpointRadar EDR Scan Report: {args.target} (findings={len(res['findings'])})")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
`;
  fs.writeFileSync(path.join(edrSrc, "cli.py"), cliPy);
  fs.writeFileSync(path.join(edrSrc, "__main__.py"), "from .cli import main\nraise SystemExit(main())\n");
  fs.writeFileSync(
    path.join(edrTests, "test_edr.py"),
    `import unittest
from endpointradar_edr.cli import run_scan

class TestEdr(unittest.TestCase):
    def test_scan_current_dir(self):
        out = run_scan(".")
        self.assertEqual(out["tool"], "EndpointRadar EDR")

if __name__ == "__main__":
    unittest.main()
`
  );

  // open-source/community-tools/
  const commDir = path.join(tmpDir, "open-source", "community-tools");
  const commTests = path.join(commDir, "tests");
  fs.mkdirSync(commTests, { recursive: true });
  fs.writeFileSync(
    path.join(commDir, "README.md"),
    "# BugSnaps Community Tools\n\nOpen-source community helpers for PhishLens, MyRecon, and MyPentest.\n"
  );
  fs.writeFileSync(
    path.join(commDir, "LICENSE"),
    "MIT License\n\nPermission is hereby granted, free of charge.\n"
  );
  fs.writeFileSync(
    path.join(commDir, "community_tools.py"),
    `from __future__ import annotations
import argparse
import json

def summary() -> dict:
    return {"tools": ["PhishLens", "MyRecon", "MyPentest"], "mode": "community"}

def main(argv=None) -> int:
    parser = argparse.ArgumentParser(prog="community-tools")
    parser.add_argument("--json", action="store_true")
    try:
        parser.parse_args(argv)
    except SystemExit as exc:
        return int(exc.code or 0)
    print(json.dumps(summary()))
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
`
  );
  fs.writeFileSync(
    path.join(commTests, "test_community.py"),
    `import unittest
from community_tools import summary

class TestCommunity(unittest.TestCase):
    def test_summary(self):
        self.assertIn("PhishLens", summary()["tools"])

if __name__ == "__main__":
    unittest.main()
`
  );

  if (mutation === "MUT-F7-SECRET-LEAK") {
    fs.writeFileSync(
      path.join(commDir, "leak.txt"),
      "FIREBASE_KEY=AIzaSyDummyTestKey12345678901234567890123\n"
    );
  }

  return tmpDir;
}

async function startMockSite(mutation = null) {
  const repoRoot = createTempRepoFixture(mutation);
  const allLandingSpecs = buildLandingSpecs();
  const landingSpecs = mutation === "MUT-F3-LOW-COUNT" ? allLandingSpecs.slice(0, 40) : allLandingSpecs;
  const landingMap = new Map(landingSpecs.map((s) => [s.route, s]));

  const mp4Buf = makeFakeMp4Buffer();
  const jpgBuf = makeFakeJpegBuffer();
  const pngBuf = makeFakePngBuffer();

  const staticRoutes = [
    "/",
    "/products",
    "/pricing",
    "/mypentest",
    "/phishing-detector",
    "/endpointradar",
    "/myrecon",
    "/open-source",
    "/community",
    "/solutions",
    "/site-map",
    "/free-tools",
    "/services",
    "/resources",
    "/contact",
    "/compare",
    "/guides/free-agentless-edr-vs-windows-security-assessment",
  ];

  const sitemapRoutes = [...staticRoutes, ...landingSpecs.map((s) => s.route)];

  const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url || "/", "http://127.0.0.1");
    const pathname = reqUrl.pathname;
    const isRsc = reqUrl.searchParams.has("_rsc");

    const sendHtml = (status, html, extraHeaders = {}) => {
      const headers = {
        "Content-Type": "text/html; charset=utf-8",
        "Content-Security-Policy": "default-src 'self'; frame-src https://www.youtube-nocookie.com",
        ...extraHeaders,
      };
      if (isRsc) headers["X-Robots-Tag"] = "noindex";
      res.writeHead(status, headers);
      res.end(html);
    };

    // Trailing slash redirect check
    if (pathname === "/mypentest/" || pathname === "/endpointradar/") {
      res.writeHead(308, { Location: pathname.slice(0, -1) });
      res.end();
      return;
    }

    if (pathname === "/robots.txt") {
      res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
      const block = [
        "Allow: /",
        "Disallow: /mypentest/app",
        "Disallow: /mypentest/api",
        "Disallow: /endpointradar/app",
        "Disallow: /endpointradar/managed",
        "Disallow: /endpointradar/api",
      ].join("\n");
      res.end(
        [
          "User-agent: *",
          block,
          "User-agent: Googlebot",
          block,
          "User-agent: GPTBot",
          block,
          "User-agent: ClaudeBot",
          block,
          `Sitemap: ${CANONICAL}/sitemap.xml`,
        ].join("\n")
      );
      return;
    }

    if (pathname === "/sitemap.xml") {
      res.writeHead(200, { "Content-Type": "application/xml; charset=utf-8" });
      const items = sitemapRoutes
        .map((r) => `<url><loc>${CANONICAL}${r === "/" ? "" : r}</loc><lastmod>2026-11-20</lastmod></url>`)
        .join("");
      res.end(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${items}</urlset>`);
      return;
    }

    if (pathname === "/llms.txt") {
      res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
      res.end(
        [
          "# BugSnaps",
          `Sitemap: ${CANONICAL}/sitemap.xml`,
          `- [Products](${CANONICAL}/products)`,
          `- [MyPentest](${CANONICAL}/mypentest)`,
          `- [PhishLens](${CANONICAL}/phishing-detector)`,
          `- [EndpointRadar EDR](${CANONICAL}/endpointradar)`,
          `- [MyRecon](${CANONICAL}/myrecon)`,
          `- [Pricing](${CANONICAL}/pricing)`,
          `- [Open Source](${CANONICAL}/open-source)`,
          `- [Community](${CANONICAL}/community)`,
        ].join("\n")
      );
      return;
    }

    // Media assets
    if (pathname.startsWith("/videos/")) {
      if (mutation === "MUT-F4-BROKEN-VIDEO" && pathname === "/videos/phishlens/phishlens-demo.mp4") {
        res.writeHead(404, { "Content-Type": "text/plain" });
        res.end("Not found");
        return;
      }
      if (pathname.endsWith(".mp4")) {
        const range = req.headers.range;
        if (range) {
          const m = String(range).match(/bytes=(\d+)-(\d*)/);
          const start = m ? Number(m[1]) : 0;
          const end = m && m[2] ? Math.min(Number(m[2]), mp4Buf.length - 1) : mp4Buf.length - 1;
          const chunk = mp4Buf.subarray(start, end + 1);
          res.writeHead(206, {
            "Content-Type": "video/mp4",
            "Accept-Ranges": "bytes",
            "Content-Range": `bytes ${start}-${end}/${mp4Buf.length}`,
            "Content-Length": String(chunk.length),
          });
          res.end(chunk);
          return;
        }
        res.writeHead(200, {
          "Content-Type": "video/mp4",
          "Accept-Ranges": "bytes",
          "Content-Length": String(mp4Buf.length),
        });
        res.end(mp4Buf);
        return;
      }
      if (pathname.endsWith(".jpg")) {
        res.writeHead(200, { "Content-Type": "image/jpeg", "Content-Length": String(jpgBuf.length) });
        res.end(jpgBuf);
        return;
      }
      if (pathname.endsWith(".vtt")) {
        res.writeHead(200, { "Content-Type": "text/vtt; charset=utf-8" });
        if (mutation === "MUT-F4-SRT-CAPTION") {
          res.end("1\n00:00:00,000 --> 00:00:03,000\nInvalid SRT header\n");
        } else {
          res.end("WEBVTT\n\n00:00:00.000 --> 00:00:03.000\nBugSnaps product walkthrough.\n");
        }
        return;
      }
    }

    if (pathname === "/favicon.ico" || pathname === "/apple-icon.png") {
      res.writeHead(200, { "Content-Type": "image/png", "Content-Length": String(pngBuf.length) });
      res.end(pngBuf);
      return;
    }

    // Private routes
    if (
      pathname === "/mypentest/app" ||
      pathname === "/mypentest/app/new" ||
      pathname === "/endpointradar/app" ||
      pathname === "/endpointradar/managed" ||
      pathname === "/phishing-detector/team"
    ) {
      const leak = mutation === "MUT-F1-PRIVATE-LEAK" && pathname === "/endpointradar/app";
      const html = renderLayout({
        route: pathname,
        title: `Private Workspace ${pathname} — BugSnaps`,
        description: "Private BugSnaps workspace route not intended for search engine indexing.",
        bodyHtml: `<h1>Workspace ${pathname}</h1><p>Internal workspace route.</p>`,
        noindex: !leak,
      });
      sendHtml(200, html, leak ? {} : { "X-Robots-Tag": "noindex, nofollow" });
      return;
    }

    // Region resolution for /pricing and product pages
    const regParam = reqUrl.searchParams.get("region");
    const countryHeader = String(req.headers["x-vercel-ip-country"] || "").toUpperCase();
    let region = regParam === "in" ? "in" : regParam === "intl" ? "intl" : countryHeader === "IN" ? "in" : "intl";
    if (mutation === "MUT-F5-REGION-BROKEN" && regParam === "intl") {
      region = "in";
    }
    const fmt = (meta) => (region === "in" ? `₹${meta.inr.toLocaleString("en-IN")}` : `US$${meta.usd.toFixed(2)}`);
    const bundlePrice = mutation === "MUT-F5-BAD-BUNDLE-MATH" ? (region === "in" ? 9999 : 999) : (region === "in" ? 1999 : 19.99);
    const bundlePriceLabel = region === "in" ? `₹${bundlePrice.toLocaleString("en-IN")}` : `US$${bundlePrice.toFixed(2)}`;

    if (pathname === "/") {
      const tutorialBlock = `<section id="how-to-use"><a href="https://www.youtube.com/watch?v=wZM29H-GTvU">Watch MyPentest tutorial</a>${
        mutation === "MUT-F4-EAGER-YOUTUBE" ? '<iframe src="https://www.youtube.com/embed/wZM29H-GTvU"></iframe>' : ""
      }</section>`;
      const html = renderLayout({
        route: "/",
        title: "BugSnaps — MyPentest, PhishLens, EndpointRadar EDR & MyRecon",
        description: "Run MyPentest as your main web pentest tool alongside PhishLens, EndpointRadar EDR, and MyRecon with 7-day free trials.",
        bodyHtml: `<h1>BugSnaps Four-Product Security Platform</h1>
          <p>Start with <a href="/mypentest">MyPentest</a>, our main automated web penetration testing platform, and explore our full suite.</p>
          <section>
            <article><h2><a href="/mypentest">MyPentest</a></h2><p>Main web pentest tool.</p></article>
            <article><h2><a href="/phishing-detector">PhishLens</a></h2><p>Phishing URL and email inspection.</p></article>
            <article><h2><a href="/endpointradar">EndpointRadar</a></h2><p>EndpointRadar EDR telemetry and Windows posture platform.</p></article>
            <article><h2><a href="/myrecon">MyRecon</a></h2><p>OSINT reconnaissance and digital footprint discovery.</p></article>
          </section>
          ${tutorialBlock}
          <p>Explore <a href="/solutions">Solutions</a>, <a href="/pricing">Pricing</a>, <a href="/open-source">Open Source</a>, and <a href="/community">Community</a>.</p>`,
      });
      sendHtml(200, html);
      return;
    }

    if (pathname === "/products") {
      const myreconLink = mutation === "MUT-F1-MISSING-PRODUCT" ? "" : `<a href="/myrecon">Explore MyRecon</a>`;
      const myreconName = mutation === "MUT-F1-MISSING-PRODUCT" ? "" : `<h2>MyRecon</h2><p>OSINT discovery.</p>`;
      const html = renderLayout({
        route: "/products",
        title: "BugSnaps Products — MyPentest, PhishLens, EndpointRadar EDR",
        description: "Compare MyPentest (main tool), PhishLens, EndpointRadar EDR, and MyRecon plus our All-Tools Bundle and 7-day free trials.",
        bodyHtml: `<h1>BugSnaps Security Products</h1>
          <p>MyPentest is the main tool in our four-product suite.</p>
          <article><h2>MyPentest</h2><a href="/mypentest">Open MyPentest</a></article>
          <article><h2>PhishLens</h2><a href="/phishing-detector">Open PhishLens</a></article>
          <article><h2>EndpointRadar EDR</h2><p>Endpoint Detection and Response (EDR) telemetry.</p><a href="/endpointradar">Open EndpointRadar</a></article>
          <article>${myreconName}${myreconLink}</article>
          <section data-pricing-scope="bundle">
            <h2>All-Tools Bundle</h2>
            <p>Includes MyPentest, PhishLens, EndpointRadar EDR, and MyRecon with a 7-day free trial for ${region === "in" ? `₹${bundlePrice}` : `US$${bundlePrice}`}/mo.</p>
          </section>`,
      });
      sendHtml(200, html);
      return;
    }

    if (pathname === "/pricing") {
      const plusDisplay = region === "in" ? "₹499" : "US$4.99";
      const operatorDisplay = fmt(PRODUCT_META.mypentest);
      const bundleMissing = mutation === "MUT-F5-MISSING-BUNDLE";
      const bundleHtml = bundleMissing
        ? ""
        : `<section aria-labelledby="bundle-title">
            <h2 id="bundle-title">BugSnaps All-Tools Security Bundle.</h2>
            <article class="relative overflow-hidden rounded-2xl border p-6">
              <div class="flex flex-wrap items-start justify-between gap-4">
                <div class="max-w-2xl">
                  <div class="flex flex-wrap items-center gap-2">
                    <span>All-Tools Bundle</span><span>Save ${region === "in" ? "₹997 (33% off)" : "US$13.97 (41% off)"}</span><span>7-day free trial</span>
                  </div>
                  <h3>BugSnaps All-Tools Security Bundle</h3>
                  <p>One monthly suite covering MyPentest, PhishLens, EndpointRadar (EDR), and MyRecon with a 7-day free trial.</p>
                </div>
                <div class="flex flex-col items-start sm:items-end">
                  <div class="flex items-baseline gap-2.5">
                    <span>${bundlePriceLabel}</span>
                    <span>/ monthly</span>
                    <span class="line-through">${region === "in" ? "₹2,996" : "US$33.96"}</span>
                  </div>
                  <p>Individual tools total ${region === "in" ? "₹2,996" : "US$33.96"} — bundle saves ${region === "in" ? "₹997" : "US$13.97"} every month</p>
                </div>
              </div>
              <div class="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <a href="/mypentest"><span>MyPentest</span><p>Standalone ${operatorDisplay} · One-time scan pack</p></a>
                <a href="/phishing-detector"><span>PhishLens</span><p>Standalone ${fmt(PRODUCT_META.phishlens)} · per month</p></a>
                <a href="/endpointradar"><span>EndpointRadar (EDR)</span><p>Standalone ${fmt(PRODUCT_META.endpointradar)} · per month</p></a>
                <a href="/myrecon"><span>MyRecon</span><p>Standalone ${fmt(PRODUCT_META.myrecon)} · per month</p></a>
              </div>
              <ul>
                <li>Saves 33% in India (₹997/mo off) and 41% internationally (US$13.97/mo off) vs individual plans</li>
              </ul>
              <button type="button" data-trial="7-day">Start 7-day all-tools trial</button>
            </article>
          </section>`;
      const offers = [
        { "@type": "Offer", name: "MyPentest Plus", price: region === "in" ? 499 : 4.99, priceCurrency: region === "in" ? "INR" : "USD" },
        { "@type": "Offer", name: "MyPentest Operator", price: region === "in" ? 1499 : 14.99, priceCurrency: region === "in" ? "INR" : "USD" },
        { "@type": "Offer", name: "PhishLens Team Pro", price: region === "in" ? 399 : 4.99, priceCurrency: region === "in" ? "INR" : "USD" },
        { "@type": "Offer", name: "EndpointRadar EDR Pro", price: region === "in" ? 799 : 9.99, priceCurrency: region === "in" ? "INR" : "USD" },
        { "@type": "Offer", name: "MyRecon Pro", price: region === "in" ? 299 : 3.99, priceCurrency: region === "in" ? "INR" : "USD" },
        { "@type": "Offer", name: "All-Tools Bundle", price: bundlePrice, priceCurrency: region === "in" ? "INR" : "USD" },
      ];
      const faqQ = "Do all four tools include a 7-day free trial?";
      const faqA = bundleMissing
        ? "Yes, MyPentest, PhishLens, EndpointRadar EDR, and MyRecon each include a 7-day free trial."
        : "Yes, MyPentest, PhishLens, EndpointRadar EDR, MyRecon, and the All-Tools Bundle each include a 7-day free trial.";
      const bundleFaqItem = bundleMissing
        ? ""
        : `<div class="rounded-xl border p-4">
              <h3>How much does the All-Tools Bundle save compared to individual plans?</h3>
              <p>In India, individual paid plans total ₹2,996 and the All-Tools Bundle is ₹1,999 per month, saving ₹997 (33%). Internationally, individual paid plans total US$33.96 and the All-Tools Bundle is US$19.99 per month, saving US$13.97 (41%).</p>
            </div>`;
      const html = renderLayout({
        route: "/pricing",
        title: "BugSnaps Pricing — Per-Tool Plans, 7-Day Trials & Bundle",
        description: "View INR and USD pricing for MyPentest, PhishLens, EndpointRadar EDR, MyRecon, 7-day free trials, and the All-Tools Bundle.",
        bodyHtml: `<h1>Per-Tool Pricing & 7-Day Free Trials</h1>
          <section aria-labelledby="per-tool-title">
            <h2 id="per-tool-title">Distinct plans &amp; 7-day free trials for all four tools.</h2>
            <div class="grid gap-5 md:grid-cols-2">
              <article class="flex flex-col rounded-2xl border p-6">
                <h3>MyPentest</h3>
                <span>7-day free trial</span>
                <div class="mt-5 grid gap-3 sm:grid-cols-2">
                  <div class="rounded-xl border p-4"><span>Free</span><p>Free</p><p>1 free account scan (up to 200 URLs / 500 pages); unlock critical/high findings for ₹299 / US$2.99.</p></div>
                  <div class="rounded-xl border p-4"><span>Paid packs</span> <span>One-time scan pack</span><div><span>Plus</span> <span>${plusDisplay} (One-time · 2 scans)</span></div><div><span>Operator</span> <span>${operatorDisplay} (One-time · 10 scans)</span></div></div>
                </div>
                ${bundleMissing ? "" : "<p>Also included in the All-Tools Bundle.</p>"}
                <button type="button">Start 7-day free trial</button>
              </article>
              <article class="flex flex-col rounded-2xl border p-6">
                <h3>PhishLens</h3>
                <span>7-day free trial</span>
                <div class="rounded-xl border p-4"><span>PhishLens Team Pro</span><p>${fmt(PRODUCT_META.phishlens)} / month</p></div>
                <button type="button">Start 7-day free trial</button>
              </article>
              <article class="flex flex-col rounded-2xl border p-6">
                <h3>EndpointRadar (EDR)</h3>
                <span>7-day free trial</span>
                <div class="rounded-xl border p-4"><span>EndpointRadar EDR Pro</span><p>${fmt(PRODUCT_META.endpointradar)} / month</p></div>
                <button type="button">Start 7-day free trial</button>
              </article>
              <article class="flex flex-col rounded-2xl border p-6">
                <h3>MyRecon</h3>
                <span>7-day free trial</span>
                <div class="rounded-xl border p-4"><span>MyRecon Pro</span><p>${fmt(PRODUCT_META.myrecon)} / month</p></div>
                <button type="button">Start 7-day free trial</button>
              </article>
            </div>
          </section>
          ${bundleHtml}
          <section>
            <h2>Frequently Asked Questions</h2>
            ${bundleFaqItem}
            <div class="rounded-xl border p-4">
              <h3>${faqQ}</h3>
              <p>${faqA}</p>
            </div>
          </section>`,
        jsonLd: [
          { "@context": "https://schema.org", "@type": "SoftwareApplication", name: "BugSnaps Suite", applicationCategory: "SecurityApplication", operatingSystem: "Web, Windows", offers },
          { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: [{ "@type": "Question", name: faqQ, acceptedAnswer: { "@type": "Answer", text: faqA } }] },
        ],
      });
      sendHtml(200, html);
      return;
    }

    // 4 Core Product Pages
    const prodMatch = Object.entries(PRODUCT_META).find(([, m]) => m.route === pathname);
    if (prodMatch) {
      const [prodId, meta] = prodMatch;
      const omitTrial = mutation === "MUT-F5-NO-TRIAL" && prodId === "phishlens";
      const injectAdr = mutation === "MUT-F2-ADR-ACRONYM" && prodId === "endpointradar";
      const injectAdrPhrase = mutation === "MUT-F2-ADR-PHRASE" && prodId === "endpointradar";
      const injectBenign = mutation === "MUT-F2-ADDRESS-BENIGN" && prodId === "endpointradar";
      const injectStaleDisclaim = mutation === "MUT-F2-STALE-DISCLAIM" && prodId === "endpointradar";
      const omitVideoObj = mutation === "MUT-F4-NO-VIDEOOBJECT" && prodId === "myrecon";

      const faqQ = omitTrial
        ? `What does ${meta.name} cover in standard mode?`
        : `What does ${meta.name} cover during the 7-day free trial?`;
      const faqA = omitTrial
        ? `${meta.name} delivers phishing link inspection and header checks.`
        : `${meta.name} ${prodId === "endpointradar" ? "provides EndpointRadar EDR endpoint detection and response posture checks" : "delivers full feature evaluation"} during the 7-day free trial.`;
      const extraCopy = [
        injectAdr ? "<p>Legacy EndpointRadar ADR reference.</p>" : "",
        injectAdrPhrase ? "<p>Automated Detection & Response module.</p>" : "",
        injectBenign ? "<p>Inspect mailing address, HTTP header controls, and quadratic scoring.</p><address>Bengaluru, India</address>" : "",
        injectStaleDisclaim ? "<p>EndpointRadar is not an endpoint detection and response (EDR) platform.</p>" : "",
        prodId === "mypentest" ? `<section id="how-to-use"><a href="https://www.youtube.com/watch?v=wZM29H-GTvU">MyPentest tutorial</a></section>` : "",
      ].join("");

      const jsonLd = [
        {
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: meta.name,
          url: `${CANONICAL}${meta.route}`,
          applicationCategory: "SecurityApplication",
          operatingSystem: "Web, Windows",
          publisher: { "@type": "Organization", name: "BugSnaps" },
        },
        {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [{ "@type": "Question", name: faqQ, acceptedAnswer: { "@type": "Answer", text: faqA } }],
        },
      ];
      if (!omitVideoObj) {
        jsonLd.push(makeVideoObject(meta, `${meta.name} Walkthrough`, meta.tagline));
      }

      const html = renderLayout({
        route: pathname,
        title: `${meta.name}${prodId === "endpointradar" ? " EDR" : ""} — BugSnaps Security`,
        description: `${meta.tagline}. Watch the product demo video, review ${fmt(meta)}/mo pricing, and start a 7-day free trial.`,
        bodyHtml: `<h1>${meta.name}${prodId === "endpointradar" ? " EDR" : ""}</h1>
          <p>${meta.tagline}. ${prodId === "endpointradar" ? "Built as BugSnaps EndpointRadar EDR (Endpoint Detection and Response) with local open-source tooling." : ""}</p>
          ${makeVideoTag(meta)}
          ${omitTrial ? `<p>Pricing starts at ${fmt(meta)}/mo. <a href="/pricing">View pricing</a></p>` : `<p>Pricing starts at ${fmt(meta)}/mo with a 7-day free trial. <a href="/pricing">View pricing</a></p>`}
          ${prodId === "endpointradar" ? `<p>Inspect our <a href="/open-source">open-source EDR package</a>.</p>` : ""}
          ${extraCopy}
          <section id="faq"><h2>Frequently Asked Questions</h2><details><summary>${faqQ}</summary><p>${faqA}</p></details></section>`,
        jsonLd,
      });
      sendHtml(200, html);
      return;
    }

    if (pathname === "/open-source") {
      if (mutation === "MUT-F6-NO-OPENSOURCE-PAGE") {
        sendHtml(404, renderLayout({ route: "/404", title: "Not Found — BugSnaps", description: "Page not found.", bodyHtml: `<h1>Not Found</h1><a href="/">Home</a>`, noindex: true }));
        return;
      }
      const html = renderLayout({
        route: "/open-source",
        title: "Open-Source Security Tooling & EndpointRadar EDR — BugSnaps",
        description: "Explore local BugSnaps open-source packages including EndpointRadar EDR under MIT license alongside our community tooling.",
        bodyHtml: `<nav aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">Open Source</li></ol></nav>
          <h1>BugSnaps Open-Source & EndpointRadar EDR</h1>
          ${buildSubstantiveProse("open-source security tooling and EndpointRadar EDR", "BugSnaps Open Source")}
          <p>Read the <a href="/endpointradar">EndpointRadar EDR</a> product page or explore <a href="/community">BugSnaps Community</a>.</p>`,
        jsonLd: [
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: `${CANONICAL}/` },
              { "@type": "ListItem", position: 2, name: "Open Source", item: `${CANONICAL}/open-source` },
            ],
          },
        ],
      });
      sendHtml(200, html);
      return;
    }

    if (pathname === "/community") {
      const html = renderLayout({
        route: "/community",
        title: "BugSnaps Community Editions — PhishLens, MyRecon & MyPentest",
        description: "Access BugSnaps community editions and open-source helpers for PhishLens, MyRecon, and MyPentest plus commercial 7-day trials.",
        bodyHtml: `<nav aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">Community</li></ol></nav>
          <h1>BugSnaps Community Edition & Tooling</h1>
          ${buildSubstantiveProse("community security editions", "BugSnaps Community")}
          <p>Compare free community tools in <a href="/open-source">Open Source</a> with commercial plans and 7-day trials on <a href="/pricing">Pricing</a>.</p>`,
        jsonLd: [
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: `${CANONICAL}/` },
              { "@type": "ListItem", position: 2, name: "Community", item: `${CANONICAL}/community` },
            ],
          },
        ],
      });
      sendHtml(200, html);
      return;
    }

    if (pathname === "/guides/free-agentless-edr-vs-windows-security-assessment") {
      const html = renderLayout({
        route: pathname,
        title: "EndpointRadar EDR vs Windows Assessment — BugSnaps",
        description: "Understand how EndpointRadar EDR complements Windows configuration reviews with lightweight telemetry and posture verification.",
        bodyHtml: `<h1>EndpointRadar EDR vs Windows Security Assessment</h1>${buildSubstantiveProse("EndpointRadar EDR architecture", "EndpointRadar")}`,
      });
      sendHtml(200, html);
      return;
    }

    if (pathname === "/solutions") {
      const links = landingSpecs
        .filter((_, idx) => !(mutation === "MUT-F3-ORPHAN-LEAF" && idx === 0))
        .map((s) => `<li><a href="${s.route}">${s.h1}</a></li>`)
        .join("");
      const html = renderLayout({
        route: "/solutions",
        title: "Security Solutions Directory — BugSnaps",
        description: "Browse BugSnaps security solutions across MyPentest, PhishLens, EndpointRadar EDR, and MyRecon with embedded demos and trials.",
        bodyHtml: `<h1>BugSnaps Security Solutions</h1><ul>${links}</ul>`,
      });
      sendHtml(200, html);
      return;
    }

    if (pathname === "/site-map") {
      const links = sitemapRoutes
        .filter((r) => !(mutation === "MUT-F3-ORPHAN-LEAF" && r === landingSpecs[0]?.route))
        .map((r) => `<li><a href="${r}">${r}</a></li>`)
        .join("");
      const html = renderLayout({
        route: "/site-map",
        title: "HTML Site Map — BugSnaps",
        description: "Complete HTML site map linking every public BugSnaps product page, documentation hub, and security solution route.",
        bodyHtml: `<h1>BugSnaps Site Map</h1><ul>${links}</ul>`,
      });
      sendHtml(200, html);
      return;
    }

    // M5 Landing Page
    const spec = landingMap.get(pathname);
    if (spec) {
      const { meta } = spec;
      const isThin = mutation === "MUT-F3-THIN-PAGE" && pathname === landingSpecs[0]?.route;
      const faqQ = `How does ${meta.name} handle ${spec.slug.replace(/-/g, " ")}?`;
      const faqA = `${meta.name} ${spec.prod === "endpointradar" ? "uses EndpointRadar EDR telemetry and posture rules" : "runs deterministic verification checks"} and offers a 7-day free trial.`;
      const prose = isThin
        ? `<p>Short thin page for ${meta.name}.</p>`
        : buildSubstantiveProse(spec.slug.replace(/-/g, " "), spec.prod === "endpointradar" ? "EndpointRadar EDR" : meta.name);
      const html = renderLayout({
        route: pathname,
        title: spec.title,
        description: spec.description,
        bodyHtml: `<nav aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li><a href="/solutions">Solutions</a></li><li aria-current="page">${spec.h1}</li></ol></nav>
          <h1>${spec.h1}</h1>
          <p>Explore <a href="${meta.route}">${meta.name}</a> (${fmt(meta)}/mo, 7-day free trial) or compare plans on <a href="/pricing">Pricing</a>. Mailing address and header checks included.</p>
          ${makeVideoTag(meta)}
          ${prose}
          <section id="faq"><h2>Frequently Asked Questions</h2><details><summary>${faqQ}</summary><p>${faqA}</p></details></section>`,
        jsonLd: [
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: `${CANONICAL}/` },
              { "@type": "ListItem", position: 2, name: "Solutions", item: `${CANONICAL}/solutions` },
              { "@type": "ListItem", position: 3, name: spec.h1, item: `${CANONICAL}${pathname}` },
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: [{ "@type": "Question", name: faqQ, acceptedAnswer: { "@type": "Answer", text: faqA } }],
          },
          makeVideoObject(meta, `${spec.h1} Demo`, spec.description),
        ],
      });
      sendHtml(200, html);
      return;
    }

    if (["/free-tools", "/services", "/resources", "/contact", "/compare"].includes(pathname)) {
      const heading = pathname.slice(1).replace("-", " ");
      sendHtml(200, renderLayout({ route: pathname, title: `${heading} | BugSnaps`, description: `Browse BugSnaps ${heading} and find a starting point for your security review.`, bodyHtml: `<h1>${heading}</h1>` }));
      return;
    }

    // Soft-404 defect mutations
    if (
      (mutation === "MUT-F3-SOFT-404" && pathname === "/solutions/not-a-real-landing-page-404") ||
      (mutation === "MUT-F1-404-SOFT" && pathname === "/products/nonexistent-tool-xyz")
    ) {
      sendHtml(200, renderLayout({ route: pathname, title: "Soft 404 — BugSnaps", description: "Accidental 200 on missing slug.", bodyHtml: `<h1>Missing</h1>` }));
      return;
    }

    // Real 404
    sendHtml(
      404,
      renderLayout({
        route: pathname,
        title: "404 Not Found — BugSnaps",
        description: "The requested BugSnaps page could not be found.",
        bodyHtml: `<h1>Page Not Found</h1><p>Return to <a href="/">BugSnaps Home</a>.</p>`,
        noindex: true,
      }),
      { "X-Robots-Tag": "noindex" }
    );
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  const baseUrl = `http://127.0.0.1:${addr.port}`;

  return {
    baseUrl,
    repoRoot,
    close: async () => {
      if (typeof server.closeAllConnections === "function") {
        server.closeAllConnections();
      }
      await new Promise((resolve) => server.close(resolve));
      try {
        fs.rmSync(repoRoot, { recursive: true, force: true, maxRetries: 8, retryDelay: 100 });
      } catch {
        // Guard lingering Windows/AV file locks on temp cleanup
      }
    },
  };
}

module.exports = {
  startMockSite,
};
