import type { Post } from "@/lib/blog";

export const frameworkAdvisoryPosts: Post[] = [
  {
    slug: "nextjs-next-og-imageresponse-rce-september-2026",
    title: "Next.js next/og ImageResponse RCE Checklist",
    description:
      "Assess the September 2026 next/og ImageResponse RCE advisory, its Node.js and SVG input conditions, and how to patch dynamic social image routes.",
    published: "2026-10-22",
    updated: "2026-12-18",
    author: "BugSnaps",
    readingMinutes: 17,
    keywords: [
      "next/og ImageResponse RCE",
      "GHSA-vcvr-r3jv-pc5j",
      "Next.js 16.3.6 security update",
      "Satori SVG vulnerability Next.js",
      "ImageResponse Node.js runtime",
      "Open Graph dynamic image security",
    ],
    breachSummary: {
      incident: "Next.js next/og ImageResponse Remote Code Execution (GHSA-vcvr-r3jv-pc5j)",
      whatHappened:
        "Disclosed on September 22, 2026 with a CVSS 9.5 Critical rating, GHSA-vcvr-r3jv-pc5j allows remote code execution via Next.js's Node.js next/og ImageResponse implementation when untrusted values enter SVG content, attributes, or styles.",
      whyItHappened:
        "An upstream vulnerability in Satori's SVG generation pipeline bundled in Next.js 16.2.0 through 16.3.5 failed to safely contain attacker-controlled input inside SVG elements, attributes, or inline CSS styles during server-side image rendering.",
      affected:
        "Next.js >= 16.2.0 and < 16.3.6 using Node.js ImageResponse with untrusted SVG/style input (Edge ImageResponse excluded; patched in 16.3.6)",
      dateOrWindow: "Disclosed September 22, 2026",
    },
    body: [
      {
        type: "p",
        text: "Social preview cards feel like the most innocent feature in a web app. You drop an `opengraph-image.tsx` file next to a blog route, pass a title and author avatar into `ImageResponse` from `next/og`, and Next.js spits out a crisp 1200x630 PNG whenever somebody pastes your URL into Slack or LinkedIn. Nobody expects a thumbnail generator to hand an attacker a shell. Yet on September 22, 2026, Next.js published `GHSA-vcvr-r3jv-pc5j`—a CVSS 9.5 critical remote code execution advisory inside `next/og` `ImageResponse`.",
      },
      {
        type: "p",
        text: "Before you rip every Open Graph route out of production, narrow down what actually puts an app in harm's way. This advisory doesn't hit static PNG files sitting in `/public`, and it doesn't apply uniformly across runtimes. Let's walk through the exact version window, why Node.js vs. Edge runtime matters, how untrusted user input sneaks into SVG styling from places you wouldn't expect, and how to prove your social image routes are patched without breaking your marketing previews.",
      },
      { type: "h2", text: "Affected versions, Satori internals, and runtime boundaries" },
      {
        type: "p",
        text: "Next.js lists versions `16.2.0` up to—but excluding—`16.3.6` as affected by `GHSA-vcvr-r3jv-pc5j`, with `16.3.6` released as the patched target (alongside maintenance updates on the 15.5.x line like `15.5.26`). Under the hood, `next/og` uses Satori to convert React JSX elements and inline flexbox CSS into SVG markup before rasterizing the final PNG.",
      },
      {
        type: "p",
        text: "Two strict technical conditions determine whether a specific route is exposed under `GHSA-vcvr-r3jv-pc5j`: first, the route must run on the **Node.js** `ImageResponse` implementation rather than the Edge runtime implementation; second, attacker-controlled values must reach **SVG content, SVG attributes, or style values** inside that `ImageResponse` render pass. If an immediate upgrade to `16.3.6` (or newer) isn't possible on the spot, the vendor's documented workaround is blunt: stop passing untrusted or attacker-controlled values into SVG content, attributes, or styling.",
      },
      {
        type: "table",
        caption: "Exposure matrix for Next.js next/og ImageResponse (GHSA-vcvr-r3jv-pc5j)",
        head: ["Route Configuration", "Runtime", "Input Source", "GHSA-vcvr-r3jv-pc5j Applicability"],
        rows: [
          ["Dynamic `/api/og` or `opengraph-image.tsx` on Next.js 16.2.0–16.3.5", "Node.js (`runtime = 'nodejs'` or default)", "Query params, URL slugs, user-edited titles, DB profile colors, or raw `<svg>` props", "Directly affected (CVSS 9.5 RCE)"],
          ["Dynamic `/api/og` on Next.js 16.2.0–16.3.5", "Edge (`export const runtime = 'edge'`)", "Any dynamic input", "Excluded from this specific advisory; still maintain current Next.js patches"],
          ["Static hardcoded OG banner on Next.js 16.2.0–16.3.5", "Node.js", "100% static compile-time strings and bundled local fonts/assets", "Input condition absent, though upgrading prevents future regressions"],
          ["Any app on Next.js 16.3.6+ (or current 16.4.1+)", "Node.js or Edge", "Dynamic or static", "Patched against GHSA-vcvr-r3jv-pc5j (always verify later advisories too)"],
        ],
      },
      { type: "h3", text: "Why Node.js runtime caught teams off guard" },
      {
        type: "p",
        text: "Back in older Next.js releases, examples for `next/og` almost always included `export const runtime = 'edge'` at the top of `route.ts`. As Node.js performance improved and developers wanted access to database drivers, local filesystem fonts (`fs.readFileSync`), or full npm libraries inside their OG generators, plenty of teams quietly switched OG routes over to `runtime = 'nodejs'`—or simply omitted `export const runtime` when Next.js defaulted App Router segments to Node.js.",
      },
      {
        type: "p",
        text: "Think about what happens in a typical SaaS codebase six months later. Someone asks in Slack, 'Hey, does `opengraph-image.tsx` run on Edge?' Nobody remembers deleting that line back in April so they could query Prisma for the workspace's logo! Checking the compiled route manifest or source files explicitly beats relying on tribal memory from last spring.",
      },
      { type: "h3", text: "How Satori turns React JSX into SVG—and where inputs slip through" },
      {
        type: "p",
        text: "To understand why `GHSA-vcvr-r3jv-pc5j` cares so much about SVG content, attributes, and styles, picture what `ImageResponse` actually does when a crawler hits `/api/og?title=Hello`. First, Satori walks your React JSX elements, computes Flexbox layout boxes using Yoga, loads TrueType or OpenType font files to turn text strings into glyph `<path>` outlines, and emits a complete `<svg>` XML document in memory. Second, `@resvg/resvg-js` rasterizes that SVG into PNG bytes.",
      },
      {
        type: "p",
        text: "That first step—generating SVG markup and evaluating CSS properties inside Satori—creates a wide parsing surface whenever dynamic values touch styles, SVG attributes, or nested `<svg>` nodes. Because of the upstream Satori SVG vulnerability Next.js 16.2.0 through 16.3.5 inherited on the Node.js runtime, attacker-controlled strings landing inside those SVG or style contexts could break out of safe rendering assumptions and achieve code execution inside the server process. Notice why static marketing banners (`<h1>BugSnaps Blog</h1>`) stay safe on the input condition, whereas multi-tenant profile cards, e-commerce product generators, or query-parameterized OG endpoints become high-priority targets.",
      },
      { type: "h2", text: "Finding every image route and tracing untrusted data" },
      {
        type: "p",
        text: "Hunting for `ImageResponse` isn't as simple as opening `app/api/og/route.ts`. In Next.js App Router, dynamic social images hide in file conventions (`opengraph-image.tsx`, `twitter-image.tsx`, `icon.tsx`, `apple-icon.tsx`), custom Route Handlers under `app/api/**/route.ts`, legacy Pages Router API routes if imported manually, and shared helper modules sitting in `lib/og-cards.tsx`.",
      },
      {
        type: "p",
        text: "Once you find every caller of `ImageResponse`, trace *every single value* flowing into its JSX tree backward to its origin. Query parameters (`?title=...&color=...`) are the obvious red flag, yet database fields fool developers constantly. Suppose your B2B app generates a cool dynamic profile banner for every creator page at `/u/[username]/opengraph-image`. The route doesn't read any URL query parameters at all—it just reads `user.displayName`, `user.accentColor`, and `user.badgeSvg` straight out of Postgres!",
      },
      {
        type: "p",
        text: "Wait: who put `user.displayName` and `user.accentColor` into Postgres? A user signing up on your public registration form! A string coming out of *your own database* is still untrusted external input if another human typed it in through a profile editor, webhook payload, CMS draft, or marketplace listing.",
      },
      {
        type: "quote",
        text: "Data retrieved from your own database is not automatically trusted if an unauthenticated or low-privilege user supplied it earlier in the workflow.",
        attribution: "BugSnaps data-flow audit rule for server-side renderers",
      },
      { type: "h3", text: "Sneaky input paths inside JSX styles and SVG props" },
      {
        type: "p",
        text: "Even when teams sanitize text titles, they often forget that `GHSA-vcvr-r3jv-pc5j` explicitly calls out **SVG content, attributes, and styles**. Look closely at your `ImageResponse` JSX for patterns like these:",
      },
      {
        type: "ul",
        items: [
          "Dynamic inline `style={{ backgroundColor: themeColor, backgroundImage: `url(${cover})` }}` where `themeColor` or `cover` comes from a tenant settings field or query parameter.",
          "User-uploaded or CMS-supplied SVG icons, custom badges, or chart paths injected into `<svg>`, `<path d={...}>`, or `<g>` attributes inside the `ImageResponse` template.",
          "Dynamic `width`, `height`, `viewBox`, `fill`, or `transform` attributes interpolated from URL search params or database JSON columns.",
          "Shared card-template helpers in `components/og/` that accept `Record<string, unknown>` overrides used by five different marketing and user-profile routes.",
        ],
      },
      {
        type: "p",
        text: "Also check forgotten preview deployments, old campaign microsites, and regional subdomains! Marketing launches a '2026 Wrapped' shareable badge generator on `wrapped.company.com`, pins it to Next.js `16.2.4` on Node.js, and forgets to connect it to the main monorepo Dependabot config. Because every social crawler and attacker scans subdomains first, leaving one campaign microsite on `16.2.4` keeps the door open.",
      },
      { type: "h3", text: "A four-step codebase grep that finds every hidden ImageResponse" },
      {
        type: "p",
        text: "Before you sign off an audit saying 'we only have one OG route,' run a systematic search across the entire repository—including monorepo `packages/` and shared UI libraries—so reusable wrappers don't hide behind a benign import name:",
      },
      {
        type: "ol",
        items: [
          "Search for `next/og`, `@vercel/og`, and `ImageResponse` across all TypeScript and JavaScript files (`rg \"next/og|ImageResponse\"`).",
          "Locate every Next.js file-convention generator (`opengraph-image.*`, `twitter-image.*`, `icon.*`, `apple-icon.*`) inside `app/` and check each file's `export const runtime` setting.",
          "Inspect every parameter flowing into those components—`searchParams`, dynamic route `[slug]` params, `headers()` / `cookies()`, and database fields populated by users, webhooks, or third-party RSS/CMS feeds.",
          "Check `next.config.*` and middleware rules to confirm whether any `/api/og` endpoint sits exposed without rate limiting or authentication even on internal/admin subdomains.",
        ],
      },
      {
        type: "p",
        text: "Look how often step three surprises senior developers. Suppose your app exposes `/share/[id]/opengraph-image.tsx`. You inspect the code and see zero `searchParams`—just `const post = await db.post.findUnique({ where: { id } })`, followed by `<div style={{ color: post.brandHex }}>{post.title}</div>`. Feels safe until you remember that `post.brandHex` is a free-text string input on the workspace settings form (`<input name=\"brandHex\" />`) that never got validated against `/^#[0-9a-f]{6}$/i`! Never treat database values as trusted unless you enforce strict validation on write *and* on render.",
      },
      { type: "h2", text: "Patching past 16.3.6 and validating real OG behavior" },
      {
        type: "p",
        text: "First rule of patching historical CVEs: check whether newer advisories shipped *after* `16.3.6`. Remember that October 14, 2026 brought `16.4.1` (fixing Cache Components `GHSA-673q-mjm6-r5xr`, Image Optimization `CVE-2026-96889`, and Server Actions `GHSA-p3m5-59mp-jv5r`). Targeting `16.3.6` as a minimum leaves later October criticals wide open. Pick a currently supported release like `16.4.1` (or newer) so one clean upgrade covers the full chain.",
      },
      {
        type: "p",
        text: "Remember to rebuild the full deployment artifact after updating your lockfile, verify the resolved `next` and `next/dist/compiled/@vercel/og` dependencies inside the running server image, and check every live hostname and replica. Next, verify that your social cards still render gracefully—without risking accidental regressions that tempt a product manager into screaming 'roll it back!'",
      },
      { type: "h3", text: "Functional edge-case tests for dynamic social images" },
      {
        type: "ol",
        items: [
          "Test an empty or missing title fallback so optional metadata doesn't throw an unhandled `500` inside `ImageResponse`.",
          "Test long strings (120+ characters), emojis, and non-Latin scripts (Japanese, Arabic, accented European glyphs) to confirm bundled fonts and text wrapping still fit cleanly inside `1200x630`.",
          "Test missing or slow remote avatar URLs to verify your fetch timeout and placeholder fallback return a valid PNG instead of hanging the Node.js worker.",
          "Verify response headers (`Content-Type: image/png`, sensible `Cache-Control`, and `X-Content-Type-Options: nosniff`) using a clean `curl -I` check.",
        ],
      },
      {
        type: "p",
        text: "Be careful not to confuse functional regression checks with security proof. Watching a cute PNG of your blog title appear in Chrome proves `ImageResponse` didn't crash on Tuesday; it does *not* prove whether `16.3.5` or `16.4.1` compiled into the container. Always store resolved lockfile/SBOM and container-digest evidence separately from visual screenshot checks.",
      },
      { type: "h2", text: "Hardening OG generators against future parser bugs" },
      {
        type: "p",
        text: "Even after you upgrade past `16.3.6` and `16.4.1`, image-rendering pipelines sit at the top of attackers' favorite targets because they parse complex layouts, fonts, CSS, and XML/SVG trees under strict latency expectations. Three small architectural boundaries make future `next/og` advisories practically painless for your team:",
      },
      {
        type: "ul",
        items: [
          "Replace free-form style or color query parameters with finite allowlisted theme enums (`theme=emerald | slate | amber`). Almost nobody actually needs `?bg=arbitrary-css-string` on a social preview card when four branded palettes look cleaner anyway.",
          "Keep user-supplied text strictly inside plain text nodes, bounded in character length (`slice(0, 120)`), and never interpolate user strings into raw `<svg>` attributes, `<path>` geometry, or `style` templates.",
          "If your OG cards are purely derived from internal catalog or CMS records (`slug -> title`), enforce strict server-side record lookup by opaque ID or validated slug rather than trusting query-string parameters like `?title=...&subtitle=...` that anybody can tamper with.",
          "Consider signing dynamic OG URLs with an HMAC token or moving purely static/semi-static cards to build-time generation or CDN caching with strict `s-maxage` rules—limiting both abuse bandwidth and runtime exposure.",
        ],
      },
      { type: "h3", text: "What if you must verify an unpatched temporary workaround?" },
      {
        type: "p",
        text: "Suppose an inherited client app is frozen on `16.3.2` for 72 hours while QA finishes a risky major dependency migration. Can you limit risk temporarily? Yes—with strict discipline. Either switch affected `ImageResponse` endpoints to `export const runtime = 'edge'` (when compatible with your route's imports and vendor guidance), or strip all external/user-controlled inputs out of SVG content, attributes, and dynamic styles immediately while putting a hard deadline on the `16.4.1+` release ticket. Treat a temporary workaround as an active mitigation ticket, never as final closure.",
      },
      {
        type: "p",
        text: "Also double-check CDN caching layers after patching or tightening inputs. If an old route accepted arbitrary query strings, verify your CDN cache key and rate limits prevent cache-busting floods (`?title=rand1`, `?title=rand2`) from forcing Node.js to re-render thousands of unique PNGs per minute—turning a graphics endpoint into an easy CPU exhaustion target.",
      },
      { type: "h3", text: "Handling remote images, fonts, and SSRF inside next/og" },
      {
        type: "p",
        text: "While you're reviewing `ImageResponse` templates, peek at any `<img src={...} />` tags rendered inside your Open Graph JSX. Developers frequently let users paste an avatar URL or custom logo link, then pass `<img src={user.avatarUrl} />` directly into `ImageResponse` on Node.js. When Satori fetches that remote image on the server side to embed it in the PNG, an unvalidated `avatarUrl` pointing to `http://169.254.169.254/...` or an internal `http://10.0.0.5:8080/metrics` host introduces classic SSRF—completely independent of `GHSA-vcvr-r3jv-pc5j`!",
      },
      {
        type: "p",
        text: "Fix both risks in one clean refactor: validate external image URLs against an explicit HTTPS origin allowlist (or proxy avatars through your own CDN storage bucket before rendering), load fonts cleanly from local bundled `.ttf`/`.woff` files via `fs.readFile` or immutable build imports instead of fetching random external URLs per request, and cap maximum image response timeouts so a slow external server can't wedge your Node.js event loop.",
      },
      { type: "h3", text: "Post-incident hygiene if an unpatched Node.js OG route was exposed" },
      {
        type: "p",
        text: "What if you discover on October 15 that a public SaaS route on `16.2.5` had been passing raw query-string styles or user-supplied SVG markup into Node.js `ImageResponse` since September 22? First, upgrade straight to `16.4.1+` and rebuild cleanly. Second, audit reverse-proxy logs for bizarre, oversized query parameters or unusual payloads hitting `/opengraph-image` or `/api/og` routes alongside unexpected Node.js worker restarts or outbound network traffic. Because any Node.js RCE shares the server process's environment, rotating database credentials, webhook secrets, and signing keys after patching late protects you if an automated scanner hit the window before you upgraded.",
      },
      { type: "h2", text: "Comparing Edge vs. Node.js ImageResponse trade-offs" },
      {
        type: "p",
        text: "Whenever an advisory hits strictly one runtime—like `GHSA-vcvr-r3jv-pc5j` hitting Node.js `ImageResponse` while excluding Edge `ImageResponse`—architects naturally ask whether migrating every social-card endpoint over to Edge runtime solves the problem forever. Let's look honestly at both sides without pretending Edge is magic fairy dust.",
      },
      {
        type: "p",
        text: "Edge runtime runs inside a lightweight V8 isolate rather than full Node.js, which removes native Node APIs like `fs`, `child_process`, and native C++ addons. That sandboxed footprint shrinks what an attacker can touch even if something goes sideways in JavaScript—and here, it kept Edge `ImageResponse` outside `GHSA-vcvr-r3jv-pc5j`'s affected path. Yet Edge comes with strict bundle size caps (typically 1 MB to 4 MB depending on your plan and framework version), zero direct TCP Postgres drivers, and quirks when loading large multi-weight custom font files.",
      },
      {
        type: "p",
        text: "By contrast, Node.js `ImageResponse` lets you read fonts directly off disk, query an internal database cleanly, and avoid Edge cold-start bundle limits—provided you keep Next.js patched (`16.3.6+` and `16.4.1+`) and treat inputs to SVG attributes and CSS styles with strict validation. Don't pick a runtime out of panic; pick the runtime that matches your dependency constraints, and back either choice with allowlisted theme props, length bounds, and automated Dependabot/renovate patching.",
      },
      { type: "h3", text: "A hypothetical marketing microsite incident avoided by pre-flight checks" },
      {
        type: "p",
        text: "Picture a realistic Q4 launch day. Your main SaaS product on `app.example.com` runs Next.js `16.4.1`, fully patched and spotless. Meanwhile, your growth team launches a celebratory interactive 'Year in Review' share card on `2026.example.com` cloned from a spring template sitting on `16.2.3`. To let users customize their share card, the route accepts `?name=...&accent=...&icon=...` and passes `icon` straight into an inline `<svg>` element inside a Node.js `ImageResponse`.",
      },
      {
        type: "p",
        text: "Because `2026.example.com` lives in a separate Git repository outside the main product's weekly release train, nobody patches it on September 22. Catching that stray microsite requires two simple habits: maintaining a DNS/subdomain inventory of every live Next.js host under your domain, and running a quick CI check that flags `next` versions below your current security baseline before any campaign microsite goes live on custom DNS. Thirty seconds of pre-launch hygiene beats an embarrassing Monday morning subdomain compromise.",
      },
      { type: "h3", text: "Closing the ticket with auditable evidence" },
      {
        type: "p",
        text: "When you mark `GHSA-vcvr-r3jv-pc5j` resolved in your engineering tracker, resist writing 'Updated Next.js, looks good.' Attach concrete facts that survive a future security review: (1) exact resolved `next` version (`16.4.1+`) inside the built artifact, (2) the list of every `opengraph-image.*` / `ImageResponse` route found across the repo, (3) confirmation of whether each route runs on `nodejs` or `edge` and which inputs were tightened to allowlists, and (4) the active deployment ID serving traffic across production and preview aliases.",
      },
      { type: "h3", text: "Preventing OG image abuse: rate limits, cache keys, and SVG escaping" },
      {
        type: "p",
        text: "Even on a freshly patched `16.4.1` build, dynamic `ImageResponse` endpoints remain surprisingly expensive CPU and memory workers compared to ordinary JSON APIs. Rasterizing custom fonts, measuring Flexbox text, and encoding a `1200x630` PNG on every uncached request takes tens of milliseconds of heavy single-threaded work—making unguarded `/api/og` endpoints an effortless denial-of-service magnet if nobody puts caching or rate limits in front of them.",
      },
      {
        type: "ul",
        items: [
          "Normalize and bound query parameters before rendering (`title.trim().slice(0, 100)`) and reject unknown query parameters so `?title=Hello&cachebust=999123` can't bypass CDN cache keys.",
          "Return crisp `Cache-Control: public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800` headers for deterministic content cards, while avoiding caching personalized or sensitive previews in shared CDN edges (`private, no-store` if user-specific).",
          "Keep custom fonts bundled inside your repo (`readFile(new URL('./Inter-Bold.ttf', import.meta.url))`) and cache font `ArrayBuffer` promises at module scope rather than re-reading or fetching fonts over HTTP on every request.",
          "Never dynamically build `<svg>` strings or JSX `dangerouslySetInnerHTML`-style XML fragments from user input—keep any dynamic icons strictly chosen from a compile-time map of vetted local React components.",
        ],
      },
      {
        type: "p",
        text: "Follow those four habits and your social-card routes stay fast, predictable, and dramatically less likely to show up in next year's security advisories—no matter how creative marketing gets with shareable preview banners.",
      },
      { type: "h3", text: "Handling third-party CMS and webhook feeds in social cards" },
      {
        type: "p",
        text: "One often-missed source of untrusted data inside `ImageResponse` is headless CMS previews and partner integrations. Suppose your editorial team pulls contributor bios, partner event badges, or sponsor taglines from Contentful, Sanity, or an RSS webhook into `opengraph-image.tsx`. Even if a customer on your site can't edit those strings directly, an external guest author or compromised webhook partner could slip malformed SVG styling or oversize payloads right into your server render pipeline.",
      },
      {
        type: "p",
        text: "Treat *every* external data source crossing into `ImageResponse`—user profiles, query strings, CMS webhooks, and partner APIs—the same way: decode and normalize plain text, strip control characters, apply tight character length limits, map colors/themes through fixed allowlists, and run `next@16.4.1+` everywhere. That single mental boundary eliminates whole categories of parser surprises before they start.",
      },
      {
        type: "p",
        text: "Remember too that social preview routes are notoriously hard to catch during manual QA unless you inspect HTML `<meta property=\"og:image\">` tags directly. Add a tiny Playwright or curl smoke test to your CI release gate that extracts `og:image` from key pages, fetches the generated image, asserts HTTP `200` and `image/png`, and confirms no unintended query parameter leaks raw error stacks or SVG markup into the response.",
      },
      { type: "h2", text: "Keeping image endpoints visible in your release checklist" },
      {
        type: "p",
        text: "Assign a named maintainer to shared OG rendering helpers in `lib/` so nobody drops new untrusted props into an `ImageResponse` template during a Friday marketing sprint without security eyes on it. Keep a simple inventory table next to your release docs listing each OG route, whether it uses `nodejs` or `edge`, which data sources feed it, and what rate limits or HMAC checks protect it.",
      },
      {
        type: "p",
        text: "When you run an external website assessment, check what it actually observes around image endpoints: exposed route behavior, missing `nosniff` headers, overly permissive caching, or unhandled error stack traces. Just remember that an external scan cannot inspect Satori's internal version inside a private container unless a dedicated check exists. Combine external surface checks with deployed package proof and your `ImageResponse` data-flow audit.",
      },
      {
        type: "callout",
        text: "Run MyPentest on a website you own or are authorized to assess for its supported security checks. Dedicated detection of GHSA-vcvr-r3jv-pc5j is not confirmed by general runtime checks here; verify exposure using the official Next.js advisory, deployed package evidence, and a full data-flow audit of every next/og ImageResponse route.",
      },
    ],
    related: [
      { label: "Run supported website checks", href: "/mypentest" },
      { label: "Official next/og ImageResponse advisory", href: "https://github.com/vercel/next.js/security/advisories/GHSA-vcvr-r3jv-pc5j" },
      { label: "October 2026 Next.js security update", href: "/blog/nextjs-october-2026-security-update-rce" },
      { label: "Official Next.js October 14, 2026 update", href: "https://nextjs.org/blog/nextjs-security-update-october-14-2026" },
      { label: "Next.js release and security blog", href: "https://nextjs.org/blog" },
      { label: "Vercel OG Image Generation documentation", href: "https://vercel.com/docs/og-image-generation" },
      { label: "CWE-94: Improper Control of Generation of Code", href: "https://cwe.mitre.org/data/definitions/94.html" },
      { label: "Verify a React or Next.js security patch in production", href: "/blog/verify-react-nextjs-security-patch-production" },
    ],
  },
  {
    slug: "nextjs-windows-server-rce-august-2026",
    title: "Next.js Windows Server RCE: Check Hosting",
    description:
      "Review GHSA-p293-qw3h-jr36, the August 2026 Next.js Windows-hosted server RCE advisory, and distinguish a Windows dev laptop from server hosting.",
    published: "2026-10-22",
    updated: "2026-12-18",
    author: "BugSnaps",
    readingMinutes: 17,
    keywords: [
      "Next.js Windows server RCE",
      "GHSA-p293-qw3h-jr36",
      "CVE-2026-75604 Next.js",
      "Next.js 15.5.24 16.3.3",
      "Windows path traversal incremental cache",
      "Next.js self-hosted Windows security",
    ],
    breachSummary: {
      incident: "Next.js Windows-Hosted Server Path Traversal & RCE (GHSA-p293-qw3h-jr36 / CVE-2026-75604)",
      whatHappened:
        "Disclosed on August 25, 2026 (CVSS 9.0 Critical), GHSA-p293-qw3h-jr36 allows unauthenticated remote code execution on self-hosted Next.js servers running on Windows filesystems across 13.4 through 15.5.23 and 16.0 through 16.3.2.",
      whyItHappened:
        "Inconsistent backslash escaping in route segments when Next.js constructed incremental-cache file paths allowed crafted encoded Windows path separators to traverse outside the cache root, leaking build artifacts including the server-reference-manifest encryption key and enabling RCE.",
      affected:
        "Self-hosted Next.js servers on Windows filesystems (>= 13.4.0 < 15.5.24 and >= 16.0.0 < 16.3.3) using Pages or App Router without Cache Components; Linux, macOS, and Vercel managed hosting unaffected",
      dateOrWindow: "Disclosed August 25, 2026",
    },
    body: [
      {
        type: "p",
        text: "Few advisories cause more comical Slack confusion than `GHSA-p293-qw3h-jr36` (`CVE-2026-75604`). The moment Next.js published this unauthenticated Windows-hosted server RCE advisory on August 25, 2026, half the developers on Windows laptops panicked thinking `npm run dev` on their desk made production vulnerable—while a surprising number of enterprise IT teams running IIS reverse proxies or Azure Windows App Services assumed 'our Next.js app runs in Docker/Cloud, so Windows doesn't apply to us!' Both assumptions can go badly wrong.",
      },
      {
        type: "p",
        text: "The real question isn't what operating system sits under your coffee mug. It's what filesystem and OS kernel actually run your deployed Next.js server process in production, staging, and partner environments. Let's dig into how backslash path traversal turned incremental cache paths into a remote code execution vector on Windows, how to verify your hosting stack cleanly, and why you shouldn't stop at August's `15.5.24` / `16.3.3` minimums.",
      },
      { type: "h2", text: "What GHSA-p293-qw3h-jr36 and CVE-2026-75604 actually do" },
      {
        type: "p",
        text: "Let's look at the exact mechanics from the Next.js advisory and NVD's `CVE-2026-75604` record. The affected ranges span Next.js `13.4.0` up to versions before `15.5.24`, and `16.0.0` up to versions before `16.3.3`. The flaw impacts Pages Router and App Router applications *without* Cache Components when the server executes on a **Windows filesystem**. Patched versions for this advisory are `15.5.24` and `16.3.3`, with **no known workaround** for affected Windows-hosted deployments—meaning upgrading is mandatory.",
      },
      {
        type: "p",
        text: "Why Windows specifically? On POSIX systems like Linux and macOS, the path separator is strictly forward slash (`/`), and a backslash (`\\`) inside a URL segment is just an ordinary literal filename character. On Windows (`win32` / NTFS), Node.js's `path.join()` and `path.resolve()` treat *both* `/` and `\\` as directory separators.",
      },
      {
        type: "p",
        text: "Under `CVE-2026-75604`, Next.js inconsistently escaped backslashes in route segments while building **incremental-cache file paths** on disk. By feeding crafted requests carrying encoded Windows path separators, an unauthenticated remote attacker could escape the intended cache directory via path traversal—reading sensitive build artifacts sitting on the server filesystem, including the `server-reference-manifest` encryption key. Once an attacker holds the Server Actions encryption key (or abuses exposed artifact internals), they can forge cryptographic Server Action payloads and escalate straight into unauthenticated remote code execution.",
      },
      {
        type: "quote",
        text: "A developer laptop running Windows 11 and a production server running Windows Server NTFS are completely different blast radii—verify the runtime container and filesystem, not your team's hardware receipts.",
        attribution: "BugSnaps hosting verification rule",
      },
      { type: "h3", text: "Why Linux containers and Vercel hosting escaped this specific bug" },
      {
        type: "p",
        text: "Both Next.js and NVD clarify that Linux and macOS servers are unaffected by `GHSA-p293-qw3h-jr36` because POSIX filesystems don't treat escaped backslashes as directory traversals, and Vercel's managed hosting platform runs Linux infrastructure immune to this Windows-filesystem flaw. Wait—don't mistake that for a free pass if you run hybrid or enterprise infrastructure! You'd be amazed how many corporate intranets, healthcare portals, and legacy `.NET`-adjacent shops host Next.js directly on Windows Server VMs behind IIS (`HttpPlatformHandler` / ARR), Azure App Service on Windows, PM2 on Windows, or Windows Docker containers.",
      },
      {
        type: "table",
        caption: "Hosting environment risk matrix for GHSA-p293-qw3h-jr36 (CVE-2026-75604)",
        head: ["Environment Setup", "Underlying Server Filesystem", "GHSA-p293-qw3h-jr36 Risk", "Verification Step"],
        rows: [
          ["Windows Server VM + PM2 / NSSM / IIS ARR running `next start`", "Windows NTFS (`process.platform === 'win32'`)", "Directly affected if 13.4–15.5.23 or 16.0–16.3.2 without Cache Components", "Upgrade immediately to supported patched release (`15.5.28+` / `16.4.1+`)"],
          ["Azure App Service (Windows plan) running Node.js", "Windows filesystem", "Directly affected in vulnerable version ranges", "Check App Service OS setting (`kind` / stack) & upgrade"],
          ["Developer writing code on Windows 11 -> deploying Linux Docker container", "Linux ext4 / overlayfs in production (`linux`)", "Production server unaffected by this specific Windows bug; dev box only exposed if port-forwarded publicly", "Confirm CI builds & prod pods run Linux (`uname -s`)"],
          ["Windows host running WSL2 / Linux containers (Docker Desktop)", "Linux container filesystem inside VM", "Linux container unaffected, though never expose unpatched dev ports externally", "Verify `process.platform` inside production runtime"],
          ["Managed Vercel hosting", "Linux serverless/edge runtime", "Unaffected by GHSA-p293-qw3h-jr36", "Keep upgrading anyway for subsequent Oct 2026 CVEs"],
        ],
      },
      { type: "h2", text: "How to verify the real hosting OS without guessing" },
      {
        type: "p",
        text: "Never infer production's operating system by squinting at `C:\\Users\\...` paths inside an old developer screenshot or assuming 'everything here is Kubernetes.' Ask your infrastructure or platform owner for concrete runtime facts tied to every active deployment ID.",
      },
      {
        type: "ol",
        items: [
          "List every live server deployment: primary customer websites, B2B partner portals, regional on-prem appliances, staging servers, and customer-hosted white-label installs.",
          "Inspect the actual hosting manifest (`Dockerfile` `FROM` base image, Terraform `os_type`, Azure App Service `linuxFxVersion` vs `windowsFxVersion`, ECS `operatingSystemFamily`, or Windows Service configuration) rather than asking vaguely 'are we in the cloud?'",
          "Check `process.platform` and `process.version` inside the running server environment—not on the GitHub Actions CI runner that compiled the zip bundle! Build machines and runtime servers frequently run opposite operating systems.",
          "Record the resolved `next` package version and routing/caching setup (`pages/` vs `app/`, `cacheComponents`) for each environment, and keep any unverified host flagged `unknown` until its owner confirms.",
        ],
      },
      { type: "h3", text: "The subtle Windows dev-machine vs. enterprise IIS trap" },
      {
        type: "p",
        text: "Let's tell a quick hypothetical story that happens all too often in large enterprises. A global insurer hires an agency to build a sleek Next.js client dashboard. The agency builds and tests it on MacBooks and Linux Vercel previews—everything looks spotless. When handover day arrives, the insurer's internal IT operations team says, 'Our approved server baseline is Windows Server 2022 behind IIS.' They install Node.js 22 on Windows, configure IIS URL Rewrite to proxy to `localhost:3000`, and put it in production.",
      },
      {
        type: "p",
        text: "Six months later, `GHSA-p293-qw3h-jr36` drops. The original agency reads 'Windows-hosted servers' and shrugs because their deployment templates say Vercel/Linux, while internal IT doesn't track Next.js GitHub advisories closely because 'the agency manages the frontend stack.' That organizational seam—where the frontend author assumes Linux and the hosting team defaults to Windows—is exactly how critical Windows-specific Next.js bugs stay unpatched for months.",
      },
      { type: "h3", text: "Under the hood: why incremental cache + backslashes broke on Windows" },
      {
        type: "p",
        text: "Let's pause and look closely at the technical mechanics NVD recorded for `CVE-2026-75604`, because it explains why both Pages Router and App Router deployments without Cache Components were caught in the blast radius. Next.js uses an incremental cache (`IncrementalCache`) on disk inside `.next/server` or `.next/cache` to store and serve pre-rendered route outputs and ISR artifacts keyed by pathname segments.",
      },
      {
        type: "p",
        text: "When building the cache file path from an incoming route segment, Next.js sanitized forward-slash traversal sequences (`../`), yet inconsistently escaped Windows backslashes (`\\`) across route segments. On Linux, `foo\\..\\..\\secret` stays a single weird filename inside the cache folder. On Windows NTFS, Node.js file APIs eagerly interpret `\\` as a directory jump! By crafting encoded Windows separators in a request path, an unauthenticated visitor could escape `.next/cache` and traverse into adjacent `.next/` build artifacts—reading files like the `server-reference-manifest` and extracting its encryption key, opening a path to forged payload execution and RCE.",
      },
      {
        type: "p",
        text: "That detail also explains why Next.js explicitly warned there was **no workaround** for affected Windows servers: disabling one page route doesn't neutralize incremental-cache path construction across the router, and reverse proxies alone frequently decode or pass `%5c` / backslash sequences inconsistently depending on IIS vs. Nginx normalization settings.",
      },
      { type: "h2", text: "Planning an upgrade that reaches every Windows server" },
      {
        type: "p",
        text: "If you confirm any environment runs on Windows (or even if you want uniform security parity across mixed Linux/Windows fleets), remember not to stop at August's historical minimums (`15.5.24` and `16.3.3`). Why? Because September brought `GHSA-vcvr-r3jv-pc5j` (`16.3.6`) and October 14 brought `15.5.28` and `16.4.1`! Jumping straight to the latest supported patch release on your branch (`15.5.28+` or `16.4.1+`) saves you from patching the exact same Windows box three times in one quarter.",
      },
      {
        type: "p",
        text: "Updating `package.json` on one engineer's laptop does zero good for a long-running Windows service. Follow a clean rollout process built for Windows deployments:",
      },
      {
        type: "ul",
        items: [
          "Commit the updated `next` version and lockfile, then generate a clean production build (`next build`) rather than patching `node_modules` manually on a live VM.",
          "Stop or gracefully drain every running Node.js worker (`pm2`, Windows Service wrapper, or IIS `iisnode`/HttpPlatformHandler pool) before swapping the `.next` build and `node_modules` artifacts—Windows file locks frequently cause half-updated `node_modules` folders if you overwrite files while `node.exe` is still holding handles open!",
          "Verify the running `next` version directly on every replica or behind every load-balanced IIS node, ensuring stale processes weren't left orphaned on port `3000`.",
          "If your deployment previously ran vulnerable versions (`13.4`–`15.5.23` or `16.0`–`16.3.2`) exposed to the internet on Windows, remember what `CVE-2026-75604` exposed: build artifacts including `server-reference-manifest` encryption keys! Rotate `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY`, session signing secrets, and accessible environment credentials after upgrading.",
        ],
      },
      { type: "h3", text: "Windows-specific regression checks before declaring victory" },
      {
        type: "p",
        text: "Because Windows path handling differs from POSIX (`\\` vs `/`, drive letters like `C:\\`, case-insensitive filenames, and `MAX_PATH` quirks), upgrading Next.js on a Windows host calls for verifying ordinary path-sensitive features right after deployment:",
      },
      {
        type: "ol",
        items: [
          "Test ISR / incremental cache reads and writes on dynamic routes (`/products/[slug]`, `/blog/[slug]`)—confirming pages regenerate cleanly without `ENOENT` or `EPERM` permission errors under the Windows service account.",
          "Test static asset delivery (`/_next/static/...`, `/_next/image/...`), downloadable PDFs or generated reports, and file-upload handlers that touch temporary directories (`os.tmpdir()`).",
          "Confirm Windows service auto-restart behavior (`sc query`, Task Manager/PM2 status, and IIS health probes) works under your least-privilege service account rather than failing silently after an app-pool recycle.",
        ],
      },
      { type: "h2", text: "Also note the companion August 2026 AVIF image RCE" },
      {
        type: "p",
        text: "Quick bonus check if you're reading August 25, 2026 release notes: `15.5.24` and `16.3.3` didn't ship *only* for Windows. That exact same August 25 security release also patched critical Image Optimization RCE vulnerabilities involving malicious AVIF files processed through `libheif` / `sharp` (`GHSA-2xp9-vwfh-vxw4` / `GHSA-g89c-p67h-r497`), which affected Linux setups too! Even if your hosting audit proves 100% Linux containers, verifying your fleet is already past `15.5.28` / `16.4.1` closes both the Windows bug and every Image Optimization RCE from August through October.",
      },
      { type: "h3", text: "Why IIS and reverse-proxy normalization shouldn't be trusted as a permanent patch" },
      {
        type: "p",
        text: "Wait—some Windows admins ask, 'Doesn't IIS Request Filtering block double-dot sequences or backslashes automatically?' Relying on IIS URL Rewrite or Application Request Routing (ARR) as your sole shield against `CVE-2026-75604` is playing chicken with URL parser differentials. Depending on how double-encoded sequences (`%255c`), Unicode normalization, or custom `X-Original-URL` headers flow between IIS, ARR, and Node.js `http.IncomingMessage`, subtle edge cases regularly slip past proxy rules that looked watertight on paper.",
      },
      {
        type: "p",
        text: "Even more practically, what happens when an internal team tests `http://localhost:3000` directly on the VM, or moves the Windows service behind an Azure Application Gateway six months later without migrating the custom IIS rewrite snippet? Patching `next` cleanly inside the application artifact removes the vulnerability everywhere—whether traffic crosses IIS, Nginx, or a direct healthcheck port.",
      },
      { type: "h3", text: "Windows Defender, file permissions, and least-privilege hardening" },
      {
        type: "p",
        text: "If your organization *must* host Next.js on Windows Server rather than Linux containers, treat `GHSA-p293-qw3h-jr36` as a wake-up call to tighten Windows host isolation too. Never run `node.exe` under `SYSTEM` or a domain administrator service account! Create a dedicated low-privilege local or Managed Service Account (`gMSA`) with read/execute rights strictly on the application deployment folder and write rights strictly on `.next/cache` or designated temp storage—never write access to system directories or neighboring web roots.",
      },
      {
        type: "p",
        text: "Combine that least-privilege service account with strict outbound firewall rules (blocking unnecessary outbound SMB/445, PowerShell downloaders, and arbitrary internet egress from the web server) and centralized forwarding of Windows Security Event ID `4688` (process creation with command-line logging enabled) alongside Event ID `1102` (audit log cleared). If a future Node.js flaw ever lets someone spawn `cmd.exe` or `powershell.exe` from `node.exe`, your SOC gets an immediate alert rather than finding out three months later.",
      },
      { type: "h2", text: "How to tell if your CI pipeline or Azure App Service actually runs Windows" },
      {
        type: "p",
        text: "Let's clear up one practical confusion that wastes hours on incident calls: modern cloud dashboards make it weirdly easy to misread which operating system runs your Node.js process. Here is a quick sanity check across the four most common self-hosted setups:",
      },
      {
        type: "ul",
        items: [
          "Azure App Service: open Configuration -> General settings (or inspect the ARM/Bicep `kind` property). `app,linux` runs a Linux container; `app` without `linux` (often configured with a `web.config` pointing `iisnode` or `HttpPlatformHandler` at `server.js`) runs Windows Server NTFS and is directly in scope if unpatched.",
          "AWS EC2 / Elastic Beanstalk / ECS: check your AMI or ECS task definition `runtimePlatform.operatingSystemFamily`. Windows Server 2019/2022 instances or `WINDOWS_SERVER_2022_CORE` ECS tasks run Win32 NTFS; Amazon Linux / Debian / Ubuntu tasks run Linux.",
          "Docker Desktop on Windows developer laptops: running `docker compose up` locally with a `FROM node:22-slim` image runs a Linux filesystem inside WSL2, whereas `FROM mcr.microsoft.com/windows/servercore` runs Windows. Still, never expose an unpatched local dev server via ngrok or public port forwarding!",
          "On-premises IIS or Windows VMs: if you run `pm2` via `nssm`, Windows Task Scheduler, or `HttpPlatformHandler` directly on Windows Server, verify `node -p \"process.platform\"` returns `'win32'`—and treat `GHSA-p293-qw3h-jr36` as P0 critical.",
        ],
      },
      { type: "h3", text: "Handling standalone builds and stale cache artifacts on Windows" },
      {
        type: "p",
        text: "One subtle Windows operational gotcha trips up teams during emergency rollouts: the `.next/cache` folder and `node_modules` file locks. On Linux, `mv` or `rm -rf` works smoothly even while an old process holds an open file descriptor. On Windows, `node.exe` locks `.node` native addons, log files, and open handles inside `.next/`—so an automated PowerShell deploy script that ignores `EBUSY` errors can leave half of `next@15.5.20` sitting next to half of `next@15.5.28`!",
      },
      {
        type: "p",
        text: "Fix that cleanly by deploying into versioned release directories (`C:\\apps\\web\\releases\\2026-10-22\\`), verifying `node -e \"console.log(require('./node_modules/next/package.json').version)\"` inside the fresh folder, stopping the Windows service gracefully (or draining the blue/green port), flipping the symlink or IIS upstream target, and booting the updated process cleanly. You get deterministic atomic rollouts, instant rollback if a functional check fails, and zero corrupted half-copied `node_modules` trees.",
      },
      { type: "h3", text: "Why migrating Windows Next.js workloads to Linux containers often pays off" },
      {
        type: "p",
        text: "Finally, if your team only runs Next.js on Windows Server out of historical habit—say, because an IIS server already existed in the data center—take a hard look at standardizing on Linux containers when budget allows. Over 95% of Node.js tooling, native Sharp/SWC binaries, and Next.js cache semantics are tested primarily on POSIX filesystems first, and bugs like backslash path traversal (`CVE-2026-75604`) disproportionately target Windows path-handling edge cases. Until you migrate, rigorous patching (`15.5.28+` / `16.4.1+`), least-privilege Windows service accounts, and clean atomic directory deployments keep your Windows-hosted Next.js servers solidly protected.",
      },
      { type: "h3", text: "A Windows Server patch verification script you can run in thirty seconds" },
      {
        type: "p",
        text: "Instead of trusting memory or hoping a PowerShell deploy task succeeded silently, run a tiny three-part check directly on each live Windows application server (and inside any Windows container image) right after rolling out your fix:",
      },
      {
        type: "ol",
        items: [
          "Confirm the exact installed Next.js version and platform inside the active release directory: `node -e \"console.log(process.platform, require('./node_modules/next/package.json').version)\"` should print `win32` alongside `15.5.28`+ or `16.4.1`+.",
          "Check which `node.exe` process IDs are actually listening on your application port (`netstat -ano | findstr :3000` or `Get-Process node | Select-Object Id,Path,StartTime`) so you catch zombie `node.exe` processes from last month that failed to exit during deployment.",
          "Verify `server-reference-manifest` keys and environment secrets were rotated *after* the new process started serving traffic if the box had been exposed on `13.4`–`15.5.23` or `16.0`–`16.3.2` prior to patching.",
          "Confirm IIS or your front-end load balancer isn't caching stale `500` responses or routing a fallback pool to an unpatched secondary Windows VM sitting behind the same DNS record.",
        ],
      },
      {
        type: "p",
        text: "Look at step two again—catching zombie `node.exe` workers! Every Windows sysadmin has seen a service restart script time out quietly while leaving an older `node.exe` instance bound to a secondary port or worker slot. Checking `StartTime` and active executable paths takes ten seconds and turns 'I think PowerShell updated it' into verifiable operational proof.",
      },
      { type: "h3", text: "How preview deployments and Windows staging boxes slip past audits" },
      {
        type: "p",
        text: "Even organizations that run Linux in production sometimes keep an older Windows Server VM humming in a corner of Azure or on-premises VMware for QA reviewers, sales demos, or UAT integrations with an internal Active Directory domain. Because nobody includes that 'internal UAT' server in the customer-facing Kubernetes Terraform repo, it quietly stays on Next.js `14.2.5` or `15.1.0` long after production moved to `16.4.1`.",
      },
      {
        type: "p",
        text: "Audit your corporate DNS zones and internal reverse proxies for every hostname pointing at a Windows IIS server or Azure Windows App Service plan. If a staging site doesn't need public internet access, lock it behind your corporate VPN or Entra ID application proxy immediately—and upgrade its Next.js build so even an internal SSRF or lateral pivot inside the corporate network can't exploit `CVE-2026-75604` on that Windows box.",
      },
      {
        type: "p",
        text: "Keep a simple rule pinned to your team's incident wiki: every Windows-hosted Node.js service deserves the exact same patch SLA and SBOM tracking as customer-facing Linux containers, plus an extra eye on `\\` path handling whenever framework advisories mention filesystem routes or incremental caches.",
      },
      {
        type: "p",
        text: "Think too about build-pipeline provenance on Windows fleets. If a Windows CI runner packages `node_modules` into a zip artifact for deployment onto IIS or Azure App Service, verify that `npm ci` runs strictly against your committed lockfile (`package-lock.json` or `pnpm-lock.yaml --frozen-lockfile`) rather than reusing a cached workspace directory across feature branches. Checking the resolved `next` version inside the zipped artifact—plus confirming `process.platform` and `process.pid` timestamps after restarting the Windows service—gives platform engineers ironclad proof that `GHSA-p293-qw3h-jr36` (`CVE-2026-75604`) is closed across every node.",
      },
      {
        type: "p",
        text: "And if an external vendor questionnaire asks why your primary Linux product wasn't impacted while an internal Windows portal got patched on August 25, attach both pieces of evidence side by side: the Linux container manifest (`uname -s` / `os_type`) for production and the `15.5.28+` / `16.4.1+` package proof for the Windows server. Clear documentation closes security reviews in one message instead of five.",
      },
      { type: "h2", text: "Separate patch closure from incident investigation" },
      {
        type: "p",
        text: "When closing your remediation ticket, record four crisp facts: the deployment host OS verified (`Windows` vs `Linux`), the resolved `next` package version in the live artifact, confirmation that old `node.exe` workers recycled cleanly, and the verification timestamp. Keep any suspicion of pre-patch compromise in a separate incident log—preserving IIS/reverse-proxy logs for encoded backslash traversal sequences (`%5c`, `..\\`) hitting dynamic or cache paths, alongside Windows Event Viewer process-creation logs (Event ID `4688`) for unexpected shells spawned by `node.exe`.",
      },
      {
        type: "p",
        text: "Keep your runtime-OS field updated inside your service catalog whenever an app migrates between Azure App Service plans, containers, or cloud providers. Recording *why* an advisory was marked not applicable—with OS proof attached—makes future audits trivial if infrastructure changes later.",
      },
      {
        type: "callout",
        text: "Use MyPentest to run supported security checks on your authorized website. Dedicated detection of GHSA-p293-qw3h-jr36 is not confirmed by general runtime checks here; an external HTTP scan cannot reliably verify server filesystem OS or internal package versions, so combine scan insights with hosting runtime proof and the official Next.js advisory.",
      },
    ],
    related: [
      { label: "Start a supported website security scan", href: "/mypentest" },
      { label: "Official Windows-hosted Next.js RCE advisory", href: "https://github.com/vercel/next.js/security/advisories/GHSA-p293-qw3h-jr36" },
      { label: "NVD record: CVE-2026-75604", href: "https://nvd.nist.gov/vuln/detail/CVE-2026-75604" },
      { label: "Next.js release and security blog", href: "https://nextjs.org/blog" },
      { label: "Review October Next.js fixes", href: "/blog/nextjs-october-2026-security-update-rce" },
    ],
  },
  {
    slug: "nextjs-rewrites-ssrf-destination-hostname",
    title: "Next.js Rewrites SSRF: Audit Hostnames",
    description:
      "Understand the July 2026 Next.js rewrite SSRF and redirect advisory, affected versions, and how to audit dynamic destination hostnames safely.",
    published: "2026-10-22",
    updated: "2026-12-18",
    author: "BugSnaps",
    readingMinutes: 17,
    keywords: [
      "Next.js rewrites SSRF",
      "GHSA-p9j2-gv94-2wf4",
      "CVE-2026-64645",
      "Next.js dynamic destination hostname",
      "Next.js 15.5.21 16.2.11",
      "Next.js open redirect rewrites",
    ],
    breachSummary: {
      incident: "Next.js Rewrites SSRF & Redirect Arbitrary-Host Routing (GHSA-p9j2-gv94-2wf4 / CVE-2026-64645)",
      whatHappened:
        "Published on July 21, 2026 (High severity), GHSA-p9j2-gv94-2wf4 allows attackers to route Next.js rewrites (causing SSRF) and redirects (causing open redirects) to arbitrary hosts despite a configured hostname suffix.",
      whyItHappened:
        "When next.config.js rewrites() or redirects() dynamically assembled an external destination hostname from request-controlled parameters, crafted input broke out of intended suffix constraints and caused the server to proxy or redirect to attacker-chosen targets.",
      affected:
        "Next.js >= 12.0.0 < 15.5.21 and >= 16.0.0 < 16.2.11 with external rewrite or redirect destinations containing request-controlled hostname components",
      dateOrWindow: "Disclosed July 21, 2026",
    },
    body: [
      {
        type: "p",
        text: "Most teams treat `next.config.js` like harmless plumbing—just a tidy list of URL redirects and reverse-proxy rules sitting quietly beside image domains. Nobody treats a rewrite rule like an HTTP client until `GHSA-p9j2-gv94-2wf4` (`CVE-2026-64645`) lands in Slack on a Tuesday afternoon. Published by Next.js on July 21, 2026, this advisory explains how dynamic destination hostnames inside `rewrites()` and `redirects()` can trick your server into proxying requests straight to arbitrary hosts—turning innocent-looking routing rules into Server-Side Request Forgery (SSRF) or open redirects.",
      },
      {
        type: "p",
        text: "Why did this one surprise so many thoughtful engineers? Because plenty of vulnerable configs didn't look reckless at all! Developers had even glued a trusted corporate suffix onto the destination string—something like `https://:tenant.partner-api.example.com/:path*`—assuming that hardcoded suffix guaranteed requests could only ever reach `.partner-api.example.com`. Spoiler alert: URL parsers and hostname interpolation have a long, mischievous history of breaking that assumption.",
      },
      { type: "h2", text: "SSRF vs. open redirect: why the exact same config bug splits two ways" },
      {
        type: "p",
        text: "First, let's separate the two distinct outcomes described in `GHSA-p9j2-gv94-2wf4` and `CVE-2026-64645`. Both share the exact same root defect—dynamically constructing an external destination hostname from request-controlled values (captured path parameters, wildcard segments, or `has` query/header/cookie captures) despite a fixed hostname suffix—yet they strike totally different victims.",
      },
      {
        type: "table",
        caption: "How dynamic destination hostnames behave in Next.js rewrites vs. redirects",
        head: ["Rule Type in next.config.*", "Who Makes the Outbound Request", "Security Impact if Hostname Hijacked", "Affected Version Window"],
        rows: [
          ["`rewrites()` to external `https://...`", "Your Next.js server process fetches upstream and proxies response", "Server-Side Request Forgery (SSRF): probes internal VPC/cloud metadata, leaks server headers, hits private admin ports", "Next.js 12.0.0–15.5.20 and 16.0.0–16.2.10 (fixed in 15.5.21 & 16.2.11)"],
          ["`redirects()` to external `https://...`", "Victim's browser follows `Location:` HTTP 307/308 redirect", "Open Redirect: abuses your trusted domain to phish users or hijack OAuth tokens/callbacks", "Next.js 12.0.0–15.5.20 and 16.0.0–16.2.10 (fixed in 15.5.21 & 16.2.11)"],
          ["Internal path-only `rewrites()` (`/api/:path*` -> `/v2/:path*`)", "Internal Next.js route resolution only (no external host)", "Outside external-hostname SSRF scope", "Keep current patches anyway for sibling advisories"],
        ],
      },
      {
        type: "p",
        text: "Look closely at that contrast. In a **redirect**, Next.js hands the browser a `307` or `308` response with an attacker-steered `Location` header. Your server doesn't touch internal cloud networks, yet phishers love weaponizing `https://trusted-bank.example/go?region=...` links because email filters and humans trust the initial hostname before the redirect fires.",
      },
      {
        type: "p",
        text: "In a **rewrite**, Next.js acts as an invisible server-side HTTP proxy! Your Node.js server—sitting right inside your private VPC, Kubernetes cluster, or cloud runtime—opens an outbound TCP connection to whatever destination the URL builder produces and pipes the response back to the external visitor. If an attacker tricks that hostname interpolation into pointing at `169.254.169.254` (cloud metadata), `127.0.0.1:8080`, `redis.internal`, or an attacker-controlled logging server, your Next.js tier becomes an unwitting proxy inside your own firewall.",
      },
      { type: "h3", text: "How a hardcoded suffix gets bypassed in URL interpolation" },
      {
        type: "p",
        text: "Wait—if a developer wrote `destination: 'https://:region.cdn.company.com/:path*'`, how on earth could an attacker route requests anywhere outside `.cdn.company.com`? Think back to basic RFC 3986 URI authority syntax! Everything between `https://` and the first `/` (or `?` or `#`) isn't necessarily just a hostname—it can contain userinfo (`user:pass@host`), port delimiters, or special characters before URL normalization.",
      },
      {
        type: "p",
        text: "Suppose `:region` isn't strictly rejected when it contains `@`, `?`, `#`, or extra authority separators. If an unvalidated capture evaluates to `evil.com#@` or `127.0.0.1:8080?`, string substitution produces `https://evil.com#@.cdn.company.com/...` or `https://evil.com?.cdn.company.com/...`! Depending on how the URL parser splits authority vs. fragment/query vs. userinfo, `.cdn.company.com` gets demoted into a URL path, query string, or discarded suffix while `evil.com` becomes the actual target host. That classic authority-confusion class is exactly why string-concatenated hostname suffixes fail repeatedly across web frameworks.",
      },
      { type: "h2", text: "Auditing destinations in next.config, not just route names" },
      {
        type: "p",
        text: "When you inspect a Next.js repository for `GHSA-p9j2-gv94-2wf4`, don't just glance at the `source` paths and assume everything looks normal. Inspect the *computed* `rewrites()` and `redirects()` arrays returned at build/runtime—including async config builders that read environment variables or multi-tenant lookup maps.",
      },
      {
        type: "ul",
        items: [
          "Separate server-side `rewrites()` from browser-facing `redirects()` in your audit sheet—they carry completely different threat models, logging trails, and remediation verification needs.",
          "Flag every rule whose `destination` starts with `http://` or `https://` and interpolates a parameter (`:tenant`, `:region`, `:host`, `:slug*`, or a `has` capture from `query`, `header`, or `cookie`).",
          "Don't stop at `next.config.*`! Also check custom `middleware.ts` (`NextResponse.rewrite(new URL(...))` and `NextResponse.redirect(...)`) and Route Handlers (`fetch(url)`) that teams sometimes build beside config rewrites—they can harbor identical host-suffix bypasses if they concatenate strings instead of looking up an allowlist.",
          "Ask the feature owner to list the exact set of intended upstream hosts in plain English—for example, 'only `us.api.vendor.com`, `eu.api.vendor.com`, and `ap.api.vendor.com`'—and compare that finite list against what the wildcard pattern actually permits.",
        ],
      },
      { type: "h3", text: "A hypothetical multi-tenant SaaS rewrite gone sideways" },
      {
        type: "p",
        text: "Picture a totally plausible B2B SaaS platform offering regional workspaces (`us`, `eu`, `au`). Back in 2024, an engineer wants `/proxy/:region/:path*` to forward API calls seamlessly to `https://:region.backend.saas-example.net/:path*`, avoiding CORS headaches in the browser. It takes four lines in `next.config.mjs`, passes every Cypress test, and ships straight to prod.",
      },
      {
        type: "p",
        text: "Two years pass, Next.js upgrades through `15.x`, and nobody revisits those four lines. Then `GHSA-p9j2-gv94-2wf4` drops. Suddenly an unauthenticated scanner testing `/proxy/169.254.169.254%23/...` or crafted `@` userinfo sequences can see whether your vulnerable Next.js proxy happily resolves an internal target—or leaks your internal proxy headers and cookies straight to an attacker-controlled listener (`attacker.example#@.backend.saas-example.net`)!",
      },
      { type: "h3", text: "Why SSRF inside a frontend framework hits harder than expected" },
      {
        type: "p",
        text: "Security reviewers sometimes underestimate frontend-tier SSRF because they picture a stateless UI container holding nothing sensitive. Think again! In production cloud architectures, your Next.js server process usually sits inside a trusted private subnet with network reachability that external users never have:",
      },
      {
        type: "ul",
        items: [
          "Cloud metadata endpoints (`169.254.169.254` on AWS/GCP/Azure or ECS task metadata `169.254.170.2`): if IMDSv1 isn't disabled, an SSRF returning response bodies can dump temporary IAM role credentials straight to the caller.",
          "Internal admin APIs, Redis/Elasticsearch ports, Prometheus metrics (`/metrics`), or unauthenticated sidecar proxies bound to `127.0.0.1` or private `10.x` / `172.16.x` addresses inside the same cluster.",
          "Corporate internal DNS zones (`*.internal`, `*.corp.local`) where even blind SSRF latency differences (`5ms` connection refused vs `2000ms` timeout) allow attackers to map internal ports and services.",
          "Outbound IP reputation and cookie/header leakage: if Next.js forwards incoming `Cookie` or `Authorization` headers along a rewritten request to an attacker-chosen domain, the attacker captures real user session tokens cleanly.",
        ],
      },
      { type: "h3", text: "Comparing config rewrites, middleware rewrites, and Route Handler proxies" },
      {
        type: "p",
        text: "Notice that Next.js gives developers three separate ways to proxy or redirect requests, and teams frequently migrate between them without updating their security assumptions. `next.config.*` `rewrites()` and `redirects()` are evaluated declaratively by Next.js's built-in router (and governed directly by `GHSA-p9j2-gv94-2wf4`). Meanwhile, `middleware.ts` calls `NextResponse.rewrite(url)` or `NextResponse.redirect(url)` using JavaScript `new URL(...)`, and Route Handlers call `fetch(...)` directly.",
      },
      {
        type: "p",
        text: "Why mention all three in one audit? Because if an engineer fixes `next.config.js` by moving dynamic routing logic into `middleware.ts` using string concatenation (`new URL(\`https://${tenant}.api.example.com${pathname}\`)`), they've just recreated the exact same hostname-confusion vulnerability by hand! Replacing dynamic strings with an explicit `ALLOWED_ORIGINS` lookup map works cleanly across all three layers.",
      },
      {
        type: "quote",
        text: "A familiar corporate domain sitting on the right side of a string template does not constrain the left side of a URL unless a strict allowlist maps valid identifiers to fixed origins.",
        attribution: "BugSnaps routing & SSRF review guideline",
      },
      { type: "h2", text: "Designing out hostname ambiguity in multi-tenant routing" },
      {
        type: "p",
        text: "Installing the Next.js patch (`15.5.21` / `16.2.11`—or better yet, current `15.5.28+` / `16.4.1+` so you cover August–October 2026 criticals too) fixes the framework's rewrite/redirect interpolation vulnerability. Still, strong security engineering goes one step further: eliminate dynamic hostname assembly completely whenever your actual upstream set is finite.",
      },
      {
        type: "p",
        text: "If your app genuinely only proxies to three regional clusters (`us`, `eu`, `ap`), you don't need `:region` inside a hostname string at all! Write three explicit, static rewrite rules in `next.config.*` (`/proxy/us/:path*` -> `https://us.backend.example.com/:path*`, `/proxy/eu/:path*` -> ..., `/proxy/ap/:path*` -> ...), or resolve a tenant key against an explicit server-side `Map<TenantId, AllowedOrigin>` inside a controlled API route where unknown keys immediately return `400 Bad Request`.",
      },
      { type: "h3", text: "Check outbound credentials and internal network egress too" },
      {
        type: "p",
        text: "While you have `rewrites()` open on your screen, ask two bonus questions that turn a routine patch into real defense in depth:",
      },
      {
        type: "ol",
        items: [
          "What cookies, `Authorization` headers, or internal `x-api-key` headers travel along with proxied rewrite requests? Rewriting `/proxy/...` to an external third-party domain can forward sensitive user session cookies if your rewrite helper doesn't strip internal auth headers first.",
          "Can your Next.js container actually reach cloud metadata (`169.254.169.254`), Kubernetes API ports, or internal admin panels over the network? Enforcing IMDSv2 (hop limit = 1) on AWS and strict VPC egress firewall rules (`NetworkPolicy`) ensures even a future SSRF bug hits a brick wall instead of stealing IAM credentials.",
          "Does your error handling swallow upstream connection errors cleanly? Returning raw `ECONNREFUSED 10.0.4.18:6379` stack traces to clients hands SSRF probes free internal port-scanning feedback.",
        ],
      },
      { type: "h2", text: "Patching past 15.5.21 / 16.2.11 and verifying safely" },
      {
        type: "p",
        text: "Just like every other historical Next.js advisory, don't pin your target strictly to July's `15.5.21` or `16.2.11` minimum! Subsequent August, September, and October 2026 releases (`15.5.28` and `16.4.1`) fixed critical Windows path traversal, `next/og`, Cache Components, and `librsvg` RCE bugs on the exact same release lines. Upgrade cleanly to a currently supported release, rebuild your artifact from a locked dependency tree, and verify live production replicas.",
      },
      {
        type: "p",
        text: "How should you test rewrite rules after patching without acting like a reckless pentester? Never fire experimental SSRF payloads at third-party domains, customer webhooks, or live cloud metadata IPs! Instead, spin up staging or local tests pointing to controlled mock destinations you own:",
      },
      {
        type: "ul",
        items: [
          "Verify legitimate tenant/region routes (`us`, `eu`) resolve cleanly to their intended mock upstream with expected status codes and headers.",
          "Test malformed inputs containing `@`, `#`, `?`, `%2f`, or unknown tenant IDs against your staging route, confirming Next.js rejects or refuses arbitrary host routing instead of initiating an outbound request to a controlled canary listener.",
          "If you replaced a dynamic hostname rewrite with explicit static allowlisted rules, save a clear comment and regression test next to `next.config.*` so a well-meaning teammate doesn't refactor those three rules back into a `:region` wildcard six months later.",
        ],
      },
      { type: "h2", text: "Documenting routing evidence cleanly" },
      {
        type: "p",
        text: "Close out your `GHSA-p9j2-gv94-2wf4` ticket with two distinct pieces of proof: (1) resolved `next` package version and active deployment ID across every live environment, and (2) the audited list of every external `rewrites()` and `redirects()` rule showing either static destinations or strict allowlisted routing. Keep external scan results alongside—not in place of—config inspection.",
      },
      { type: "h3", text: "Open redirects in rewrites/redirects vs. OAuth phishing chains" },
      {
        type: "p",
        text: "Don't shrug off the open-redirect side of `GHSA-p9j2-gv94-2wf4` just because SSRF grabs all the dramatic headlines. Suppose a SaaS vendor has `redirects()` configured on `login.acme-example.com` so regional links like `/r/:region/sso` bounce users to `https://:region.auth.acme-example.com/sso`. On an unpatched Next.js build, a phisher crafts `https://login.acme-example.com/r/evil-phish.example%23/sso`.",
      },
      {
        type: "p",
        text: "Think about what happens when an employee receives an email containing a genuine `https://login.acme-example.com/...` link. Corporate email gateways check the domain reputation of `login.acme-example.com` and deliver it straight to the inbox. The user inspects the URL bar prefix, trusts `acme-example.com`, clicks through, and lands instantaneously on an identical-looking credential harvester—or worse, if the URL carries an OAuth `code` or `token` fragment in an adjacent auth flow, leaks tokens via `Location` referrer/redirect behavior. Applying `15.5.21+` / `16.2.11+` (or current `15.5.28+` / `16.4.1+`) alongside strict static destination allowlists slams both SSRF and open-redirect doors shut.",
      },
      { type: "h3", text: "A repeatable audit recipe for next.config routing rules" },
      {
        type: "ol",
        items: [
          "Dump the resolved `rewrites` (`beforeFiles`, `afterFiles`, `fallback`) and `redirects` arrays from `next.config.*` by evaluating the config in Node.js (`node -e`) rather than reading partial helper files by eye.",
          "Flag every rule whose `destination` contains `http://` or `https://` AND any `:param` token or `${...}` interpolation anywhere inside the scheme, host, or port portion of the URL.",
          "Verify whether `has` conditions (`type: 'query' | 'header' | 'cookie' | 'host'`) capture user-supplied values and inject them into `destination`—attackers love header-based `has` captures because WAF query filters rarely inspect custom headers.",
          "Convert finite multi-tenant or regional hostnames into explicit static rules (`us`, `eu`, `au`), or move dynamic lookups into an explicit server-side allowlist map backed by strict regex validation (`/^[a-z0-9-]+$/`).",
          "Re-verify `next` package versions (`15.5.28+` / `16.4.1+`) in the final container image and run unit/integration tests against staging mock hosts to lock the fix in permanently.",
        ],
      },
      { type: "h2", text: "Handling legacy proxy patterns when static rules feel verbose" },
      {
        type: "p",
        text: "Developers sometimes push back against replacing dynamic `:tenant` rewrite hostnames with explicit static rules: 'What if we have 45 enterprise tenants on separate regional pods? Are we supposed to copy-paste 45 rewrite entries in `next.config.ts`?' Fair question! Nobody enjoys maintaining brittle boilerplate, and `next.config.*` doesn't have to become a 500-line wall of YAML-like copy-paste.",
      },
      {
        type: "p",
        text: "You have two super clean alternatives that preserve maintainability without leaving dynamic hostname interpolation exposed to URL-parser tricks. First, because `async rewrites()` is regular JavaScript executed at build or server boot, you can map a checked-in allowlist array of approved tenant slugs (`const REGIONS = ['us-east', 'eu-west', 'ap-south'] as const`) into static literal rule objects—each rule matching an exact prefix like `/proxy/us-east/:path*` with zero `:region` variable inside the destination host! Second, if tenants are added dynamically at runtime from a database, skip `next.config` rewrites altogether and route through a dedicated App Router Route Handler (`app/api/proxy/[tenant]/[...path]/route.ts`) that looks up the fixed upstream origin from a trusted server table, validates path normalization, strips sensitive cookies, and enforces an outbound IP blocklist against private RFC 1918 and link-local `169.254.0.0/16` ranges.",
      },
      { type: "h3", text: "Why DNS rebinding and IP-literal checks matter in custom proxies" },
      {
        type: "p",
        text: "Wait—if you do move dynamic proxying into a Route Handler (`fetch()`), follow OWASP's Server-Side Request Forgery Prevention Cheat Sheet carefully so you don't trade a Next.js rewrite bug for a homemade SSRF bug. Simply checking `url.hostname.endsWith('.partner.com')` isn't enough if `fetch()` follows HTTP `302` redirects straight into `http://169.254.169.254/`, or if an attacker registers a domain resolving to `127.0.0.1` (`localtest.me`). Disable automatic redirect following (`redirect: 'manual'`) or re-validate every redirect hop, pin upstream schemes strictly to `https:`, and enforce network-level egress filtering on your container subnet so internal metadata IPs remain unreachable even if application code slips.",
      },
      { type: "h3", text: "Inspecting proxy logs for historical abuse before patching" },
      {
        type: "p",
        text: "Suppose you discover your production Next.js app ran `15.5.10` with a vulnerable `https://:tenant.api.example.com/:path*` rewrite rule exposed since spring. Alongside bumping `next` to `15.5.28+` or `16.4.1+`, scan ingress and egress logs for warning signs: incoming URLs containing `%40` (`@`), `%23` (`#`), `%3f` (`?`), or IPv4/IPv6 literals inside the `:tenant` path segment, paired with unexpected DNS lookups or outbound connections to unfamiliar external IPs or `169.254.169.254`. Checking both the incoming request path and outbound VPC flow logs confirms whether anyone poked that rewrite rule while it sat open.",
      },
      { type: "h2", text: "Comparing safe vs. unsafe rewrite patterns side by side" },
      {
        type: "p",
        text: "Sometimes a two-minute code diff makes a framework advisory click faster than five pages of theory. Look at how easily an innocent-looking rewrite pattern crosses the trust boundary—and how little code it takes to make the exact same feature safe by design:",
      },
      {
        type: "table",
        caption: "Safe vs. risky Next.js external routing patterns",
        head: ["Pattern", "Example Destination", "Risk Under Unpatched Next.js", "Safer Replacement"],
        rows: [
          ["Dynamic subdomain capture", "`https://:tenant.api.example.com/:path*`", "High: `@`, `#`, or `?` in `:tenant` can hijack host authority", "Generate static rule list from checked-in `APPROVED_TENANTS` array"],
          ["Header/cookie `has` host injection", "`has: [{ type: 'header', key: 'x-region', value: '(?<r>.*)' }]` -> `https://:r.svc.example.com`", "High: unvalidated request header steers server fetch", "Map fixed enum keys (`us` -> `us.svc.example.com`) with strict fallback"],
          ["Static single-origin proxy", "`/docs/:path*` -> `https://docs-origin.example.com/:path*`", "Low for host hijacking (host is constant); still watch path traversal/header leaks", "Keep host constant & scrub internal auth headers before forwarding"],
          ["Runtime tenant DB lookup", "Custom `app/api/proxy/[tenant]/[...path]/route.ts`", "Depends on developer URL validation", "Server DB origin lookup + `https:` enforcement + private-IP block + `redirect: 'manual'`"],
        ],
      },
      {
        type: "p",
        text: "Even on a static single-origin proxy (`/docs/:path*` -> `https://docs-origin.example.com/:path*`), watch out for path-level surprises! If `:path*` lets an attacker pass `..%2fadmin` or unexpected query flags straight to an upstream microservice that sits behind your internal firewall, your rewrite still acts like a helpful bridge into private routes. Pair your `15.5.28+` / `16.4.1+` Next.js upgrade with clean upstream path scoping, header scrubbing, and periodic external surface checks so neither hostname hijacking nor leaky proxy paths surprise your platform team.",
      },
      { type: "h3", text: "Handling legacy external redirects without breaking SEO equity" },
      {
        type: "p",
        text: "Wait—what if your marketing or partnerships team relies on `redirects()` in `next.config.*` to forward old regional vanity URLs (`/go/:partner/:slug*`) to external microsites while keeping search equity intact? You don't have to delete useful business redirects to eliminate `GHSA-p9j2-gv94-2wf4`! First, upgrade Next.js past `15.5.21` / `16.2.11` (ideally straight to `15.5.28+` or `16.4.1+`) so the router itself handles captures safely. Second, replace open `:partner` subdomain templates with an explicit list of approved partner slugs mapped to fixed `https://` destinations—returning `404` for anything outside the allowlist. Search crawlers keep getting clean `301`/`308` redirects for genuine partner links, and phishers lose the ability to turn your branded domain into an open redirect trampoline.",
      },
      {
        type: "p",
        text: "Put that allowlist rule in a small code-reviewed `config/external-redirects.ts` file imported by `next.config.ts`, complete with a unit test asserting no entry contains `:param` interpolation inside the `protocol` or `host` segment. Whenever someone tries adding a clever wildcard host redirect six months later, CI catches it in two seconds flat.",
      },
      {
        type: "p",
        text: "Wait—what about multi-zone Next.js architectures where `www.company.com` uses `rewrites()` to stitch together `/blog/:path*`, `/shop/:path*`, and `/support/:path*` hosted on separate internal services? Multi-zone routing is super common and totally reasonable when each zone points to a fixed, hardcoded internal origin (`https://blog-zone.internal.company.com/:path*`). Just double-check two things: never interpolate `:zone` or `:tenant` dynamically into the destination hostname, and never trust incoming `x-forwarded-host` or custom proxy headers blindly inside the downstream zone without validating who sent them.",
      },
      {
        type: "p",
        text: "Pair that clean zone routing with strict outbound firewall rules on your Next.js runtime subnet (blocking `169.254.169.254` IMDSv1 and unnecessary private-network ports), and both `GHSA-p9j2-gv94-2wf4` (`CVE-2026-64645`) and future proxy surprises lose their sting.",
      },
      { type: "h3", text: "Handling staging previews and custom domains during rewrite audits" },
      {
        type: "p",
        text: "One last sanity check before you archive the ticket: confirm your `next.config.*` rewrite audit covers environment-specific overrides! Teams frequently swap destination hostnames dynamically using `process.env.NEXT_PUBLIC_ENV` or `VERCEL_ENV`—routing production to `api.company.com` while routing preview branches to `https://:pr.preview-api.company.com/:path*`. Because preview deployments often sit unpatched longer than production or expose softer CORS/auth defaults, a dynamic `:pr` host capture on a staging domain can still give attackers an SSRF foothold into shared non-production VPC networks or staging databases. Apply the exact same static allowlists and `15.5.28+` / `16.4.1+` Next.js patch levels across preview and staging branches too, and keep staging credentials strictly isolated from production data.",
      },
      {
        type: "p",
        text: "Finally, document why any dynamic rewrite exists right next to `next.config.*` in plain language—naming the approved destination hosts, the owner team, and the review date—so future engineers understand the security boundary before refactoring routing rules.",
      },
      {
        type: "callout",
        text: "Run MyPentest against an authorized website for its supported security checks. Specific detection of GHSA-p9j2-gv94-2wf4 is not confirmed by general runtime checks here; verify applicability using the official Next.js version ranges and a full code review of next.config rewrites and redirects.",
      },
    ],
    related: [
      { label: "Run supported website security checks", href: "/mypentest" },
      { label: "Official Next.js rewrite SSRF advisory", href: "https://github.com/vercel/next.js/security/advisories/GHSA-p9j2-gv94-2wf4" },
      { label: "NVD record: CVE-2026-64645", href: "https://nvd.nist.gov/vuln/detail/CVE-2026-64645" },
      { label: "OWASP SSRF Prevention Cheat Sheet", href: "https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html" },
      { label: "Next.js October 2026 patch guidance", href: "/blog/nextjs-october-2026-security-update-rce" },
    ],
  },
  {
    slug: "nextjs-middleware-authorization-bypass-cve-2025-29927",
    title: "CVE-2025-29927: Next.js Middleware Auth Check",
    description:
      "Review the March 2025 Next.js middleware authorization bypass, historical patch versions, and how to verify access controls beyond the login screen.",
    published: "2026-10-22",
    updated: "2026-12-18",
    author: "BugSnaps",
    readingMinutes: 18,
    keywords: [
      "CVE-2025-29927",
      "Next.js middleware authorization bypass",
      "x-middleware-subrequest header",
      "GHSA-f82v-jwr5-mffw",
      "Next.js 15.2.3 14.2.25 security",
      "Next.js defense in depth auth",
    ],
    breachSummary: {
      incident: "Next.js Middleware Authorization Bypass (CVE-2025-29927 / GHSA-f82v-jwr5-mffw)",
      whatHappened:
        "Disclosed on March 21, 2025 (CVSS 9.1 Critical) and listed in CISA's KEV catalog, CVE-2025-29927 lets unauthenticated attackers bypass all Next.js middleware execution—including auth redirects, session checks, and CSP/rate-limit logic—on self-hosted deployments.",
      whyItHappened:
        "Vulnerable Next.js versions trusted the internal x-middleware-subrequest HTTP header—intended solely to prevent infinite internal middleware recursion—when supplied externally, causing the router to skip middleware entirely.",
      affected:
        "Self-hosted Next.js 11.1.4 < 12.3.5, 13.0.0 < 13.5.9, 14.0.0 < 14.2.25, and 15.0.0 < 15.2.3 (Vercel and Netlify hosted deployments automatically protected)",
      dateOrWindow: "Disclosed March 21, 2025; active exploitation & CISA KEV listing",
    },
    body: [
      {
        type: "p",
        text: "Few vulnerabilities have taught modern full-stack JavaScript teams a sharper architectural lesson than `CVE-2025-29927`. Published on March 21, 2025 with a CVSS 9.1 critical score and added to CISA's Known Exploited Vulnerabilities catalog, this Next.js middleware authorization bypass might feel like 'old news' in late 2026—right up until you inherit an older Docker container, spin up an unpatched microsite, or audit an acquisition running Next.js 14.1 on a self-hosted VPS.",
      },
      {
        type: "p",
        text: "Even better, `CVE-2025-29927` exposes a design anti-pattern that breaks applications *even when Next.js itself is patched*: treating an edge middleware redirect like an access-control wall while leaving backend Route Handlers, Server Actions, and data-fetching helpers unguarded behind it. Let's break down how `x-middleware-subrequest` worked, which deployments remain exposed, and how to prove authorization holds up from top to bottom.",
      },
      { type: "h2", text: "How a single HTTP header made Next.js skip middleware completely" },
      {
        type: "p",
        text: "To understand `CVE-2025-29927` (`GHSA-f82v-jwr5-mffw`), look at the messy problem Next.js was trying to solve internally. Suppose a developer writes `middleware.ts` that intercepts `/dashboard` and calls `NextResponse.rewrite()` to another internal path. What stops that rewritten subrequest from re-entering `middleware.ts` in an endless loop until the server crashes? Next.js stamped internal subrequests with a special tracking header: `x-middleware-subrequest`.",
      },
      {
        type: "p",
        text: "Here was the catastrophic oversight across self-hosted Next.js versions (`11.1.4` before `12.3.5`, `13.0.0` before `13.5.9`, `14.0.0` before `14.2.25`, and `15.0.0` before `15.2.3`): Next.js didn't strip or authenticate `x-middleware-subrequest` coming from untrusted external clients! When an attacker sent an HTTP request directly to `/admin` or `/api/private/users` carrying a crafted `x-middleware-subrequest` header value matching the middleware's internal identifier (or recursion depth threshold), Next.js assumed, 'Oh, I've already run middleware for this subrequest!'—and bypassed `middleware.ts` completely.",
      },
      { type: "h3", text: "Why attackers found CVE-2025-29927 trivial to exploit at scale" },
      {
        type: "p",
        text: "Unlike gnarly memory-corruption bugs that require heap feng shui or compiler-specific ROP chains, exploiting `CVE-2025-29927` required literally one HTTP header in `curl`. Across Next.js 12 through 15, the magic value depended on whether your project placed middleware at `middleware.ts` or `src/middleware.ts` (and in older 12.x builds, `pages/_middleware`), repeating the path token enough times (`middleware:middleware:middleware:middleware:middleware`) to hit the internal recursion limit of 5.",
      },
      {
        type: "p",
        text: "Think about why that made CISA's Known Exploited Vulnerabilities catalog so urgent: a single automated scanner could test both `middleware` and `src/middleware` variations against `/admin`, `/dashboard`, `/api/admin`, and `/internal` across millions of domains in minutes. If the origin returned `200 OK` with private dashboard HTML or JSON instead of a `307 Redirect` to `/login`, the scanner immediately flagged an unauthenticated auth bypass. Zero brute-forcing, zero phishing, zero zero-day wizardry—just one unstripped internal header.",
      },
      {
        type: "quote",
        text: "If your entire security boundary lives in middleware.ts redirecting unauthenticated browsers to /login, skipping middleware turns every protected route behind it wide open.",
        attribution: "Core architectural takeaway from CVE-2025-29927",
      },
      { type: "h3", text: "Historical patch targets and hosting caveats" },
      {
        type: "p",
        text: "Next.js shipped fixes in `12.3.5`, `13.5.9`, `14.2.25`, and `15.2.3`, and noted that Vercel-hosted deployments (along with platforms like Netlify that filter external internal headers at the edge) were automatically protected. Where do teams still get burned in 2026? Self-hosted deployments (`next start`, `output: 'standalone'` inside Docker, AWS ECS, Kubernetes, Railway, or custom Node servers) that sit behind Nginx or an ALB without stripping `x-middleware-subrequest`—and inherited apps nobody upgraded since early 2025.",
      },
      {
        type: "table",
        caption: "Historical affected branches and defense layers for CVE-2025-29927",
        head: ["Next.js Release Branch", "Affected Range", "Minimum Historical Fix", "Current Recommended Action"],
        rows: [
          ["11.x / 12.x", "11.1.4 through < 12.3.5", "12.3.5 (EOL branch)", "Migrate to supported 15.x/16.x; strip header at proxy immediately"],
          ["13.x", "13.0.0 through < 13.5.9", "13.5.9 (older line)", "Upgrade to current supported Next.js line; enforce handler auth"],
          ["14.x", "14.0.0 through < 14.2.25", "14.2.25", "Upgrade to current supported release & audit `middleware.ts` reliance"],
          ["15.x", "15.0.0 through < 15.2.3", "15.2.3", "Jump to `15.5.28+` (covers Aug/Oct 2026 CVEs too)"],
        ],
      },
      { type: "h2", text: "Why a login redirect in middleware was never a complete security model" },
      {
        type: "p",
        text: "Pause for a moment and ask an uncomfortable engineering question: *why* did bypassing `middleware.ts` result in a CVSS 9.1 critical data breach for so many apps, while other apps merely lost a convenience redirect?",
      },
      {
        type: "p",
        text: "Look at the two ways teams architect Next.js authentication. Team A puts a single check inside `middleware.ts`: 'If the `session` cookie isn't present, redirect to `/login`.' Then inside `app/admin/page.tsx`, `app/api/export/route.ts`, and `'use server'` actions, nobody writes an auth check because 'middleware already handled it!' The instant `CVE-2025-29927` skips `middleware.ts`, an anonymous `curl` command fetches `/admin` or hits `POST /api/export` directly—no cookie, zero obstruction, full admin HTML and JSON data dumped straight to stdout.",
      },
      {
        type: "p",
        text: "Team B uses `middleware.ts` strictly as an optimistic UX bounce (sending signed-out browsers smoothly to `/login` before SSR even starts), while verifying the cryptographic session *and* role permissions inside a shared Data Access Layer (`verifySession()` / `requireRole('admin')`) right next to every database query, Route Handler, and Server Action. When `CVE-2025-29927` skips `middleware.ts` on Team B's app, attackers bounce straight into a `401 Unauthorized` wall on the very next layer.",
      },
      { type: "h3", text: "Beyond authentication: what else hides inside middleware.ts?" },
      {
        type: "p",
        text: "Wait—don't only audit login checks! Teams routinely pack four other security-critical jobs into `middleware.ts` that silently vanish if middleware gets skipped (or misconfigured via matcher regexes):",
      },
      {
        type: "ul",
        items: [
          "Edge rate limiting and bot throttling guarding expensive OTP, password-reset, or AI inference endpoints.",
          "Security response headers (`Content-Security-Policy`, `X-Frame-Options`, `Strict-Transport-Security`, or CORS origin validation) injected dynamically inside middleware instead of `next.config.*` or reverse proxies.",
          "Tenant isolation or geolocation/IP allowlisting guarding `/internal/*` or `/partner/*` admin paths.",
          "Custom header injection (like verifying a user JWT in middleware and forwarding `x-user-id` downstream—which becomes catastrophic if middleware is skipped or an attacker spoofs `x-user-id` directly!).",
        ],
      },
      { type: "h2", text: "Building an explicit permission matrix beyond the UI" },
      {
        type: "p",
        text: "Before you test a single route or declare an inherited Next.js app safe, map out what every protected surface actually does. A single admin dashboard page often triggers six background `GET` APIs, triggers a CSV export download, and invokes four Server Actions—and mobile or webhook clients may hit those APIs without ever touching the UI shell.",
      },
      {
        type: "p",
        text: "Put together a clean permission matrix: list sensitive routes, Route Handlers (`/api/**`), Server Actions, and file downloads as rows, and list caller states as columns—Unauthenticated, Standard Member, Member from Organization B (cross-tenant check!), and Admin. Writing expected status codes down on paper exposes fuzzy assumptions immediately, especially those awkward endpoints where half the team thought 'only admins see that button' while the API lacked a role check altogether.",
      },
      { type: "h2", text: "Verifying access controls safely with paired test accounts" },
      {
        type: "p",
        text: "Don't verify authorization by clicking around as an admin and confirming the page loads, or logging out and confirming `/dashboard` hides the sidebar link. Test the protected operations directly using dedicated, non-production test accounts:",
      },
      {
        type: "ol",
        items: [
          "Spin up dedicated test identities representing each column in your permission matrix (anon, low-privilege Org A user, Org B user, Admin) in staging or isolated test fixtures—keep real customer records completely out of testing.",
          "Replay actual API requests, Server Action POSTs (`Next-Action`), and file-download endpoints directly from `curl` or an authorized API test runner using the low-privilege or unauthenticated token.",
          "Inspect both the HTTP status code *and* the response body / database state! A server throwing a noisy `500` after already updating a row or leaking partial JSON in a stack trace is still an authorization failure, not a clean denial.",
          "Also test the edge case on self-hosted proxies: verify in staging that your Nginx, Envoy, or Cloudflare proxy drops external `x-middleware-subrequest` headers cleanly *and* that upgrading Next.js makes the origin server immune even when accessed directly.",
          "Check denied requests in server audit logs so engineers can distinguish deliberate `401`/`403` enforcement from accidental routing errors, and re-run the entire matrix after upgrading Next.js.",
        ],
      },
      { type: "h2", text: "Patching inherited apps without stopping at March 2025 minimums" },
      {
        type: "p",
        text: "Notice a recurring theme across Next.js advisories? The minimum versions `12.3.5`, `13.5.9`, `14.2.25`, and `15.2.3` only patch `CVE-2025-29927`. If an inherited self-hosted app was sitting untouched since early 2025, bumping to `15.2.3` leaves it exposed to December 2025's React2Shell (`CVE-2025-55182`), January 2026's RSC DoS (`CVE-2026-23864`), July 2026's rewrite SSRF (`GHSA-p9j2-gv94-2wf4`), August 2026's Windows/AVIF fixes, and October 2026's `15.5.28` / `16.4.1` RCE patches!",
      },
      {
        type: "p",
        text: "Always jump to a currently supported release line (`15.5.28+` or `16.4.1+`), inspect resolved versions inside the actual deployed container image, and track down forgotten preview deployments, contractor demos, and customer-specific single-tenant installs. Fixing your primary domain while leaving `staging-eu.company.com` on Next.js `14.2.10` leaves an open backdoor sitting on the same corporate DNS.",
      },
      { type: "h3", text: "Keep proxy header-stripping separate from application patches" },
      {
        type: "p",
        text: "If you temporarily block external `x-middleware-subrequest` headers at Nginx (`proxy_set_header x-middleware-subrequest \"\";`) or AWS WAF while scheduling a major Next.js `13 -> 15` upgrade, document the proxy rule explicitly: which hostnames and load balancers carry it, who owns the Terraform config, and what happens if traffic reaches an alternate origin IP. Never close the Next.js upgrade ticket just because a WAF rule exists—keep the proxy mitigation paired with the real dependency remediation until the updated artifact serves every environment.",
      },
      {
        type: "p",
        text: "Long-term, push every authorization rule down next to the data and mutations it protects. When every Route Handler, Server Component query, and Server Action calls an explicit `requireAuthorizedUser()` check directly, even a future edge-middleware parser surprise turns from a CISA KEV fire drill into a minor annoyance.",
      },
      { type: "h3", text: "What a clean Data Access Layer looks like in Next.js" },
      {
        type: "p",
        text: "Wait—if you shouldn't trust `middleware.ts` as your sole authorization gatekeeper, what does clean defense in depth look like across App Router and Pages Router codebases? Picture a central `lib/auth/session.ts` module wrapping React's per-request `cache()` helper alongside strict server-only guarantees (`import 'server-only'`):",
      },
      {
        type: "ul",
        items: [
          "Every protected Server Component (`app/admin/page.tsx`) calls `const actor = await requireRole('admin')` *before* querying sensitive tables or rendering private props—never relying solely on layout wrappers or middleware redirects, because React Server Components can render leaf segments independently during client navigations or partial prefetches.",
          "Every Route Handler (`app/api/**/route.ts`) and Pages API route (`pages/api/**`) explicitly verifies the session cookie or bearer token, checks tenant membership (`where: { id, organizationId: actor.orgId }`), and returns `401`/`403` cleanly before reading or mutating records.",
          "Every `'use server'` Server Action runs the exact same `requireSession()` + resource-ownership check at the top of the function body, treating every argument (`projectId`, `userId`, `role`) as attacker-controlled.",
          "Never trust forwarded identity headers like `x-user-id` or `x-tenant-id` injected by `middleware.ts` unless signed or stripped rigorously at every external proxy ingress—and even better, verify the cryptographic session token directly inside your backend data layer instead of passing plain identity headers down the pipeline.",
        ],
      },
      { type: "h3", text: "Auditing logs if a self-hosted Next.js server ran unpatched" },
      {
        type: "p",
        text: "What if you discover during an audit in late 2026 that an older internal portal or partner tool running `next@14.2.15` on a self-hosted VPS sat reachable from the internet without proxy header stripping? Upgrade immediately (ideally straight to a supported `15.5.28+` or `16.4.1+` line, or at minimum `14.2.25+` while stripping `x-middleware-subrequest` at Nginx/ALB), then check your reverse-proxy and WAF access logs.",
      },
      {
        type: "p",
        text: "Look specifically for requests carrying `x-middleware-subrequest` headers hitting `/admin`, `/dashboard`, `/api/`, or `/_next/data/` paths that returned HTTP `200` instead of `302`/`307`/`401`—especially if your proxy logs weren't configured to log request headers by default (in Nginx, standard `combined` logs omit custom request headers unless you customize `log_format`). When logs don't capture headers, inspect sudden `200 OK` hits to protected API endpoints from unfamiliar external IPs lacking corresponding `/login` POST sequences, and rotate sensitive tokens or review affected data exposure with your incident lead.",
      },
      { type: "h2", text: "Subtle authorization pitfalls that survive patching CVE-2025-29927" },
      {
        type: "p",
        text: "Here is an uncomfortable truth every seasoned web pentester knows: patching Next.js to `15.5.28` or `16.4.1` closes `x-middleware-subrequest` cold, yet leaves at least three closely related Next.js authorization bugs wide open if your team leans too heavily on `middleware.ts`.",
      },
      {
        type: "ul",
        items: [
          "Overly loose `config.matcher` exclusions: teams exclude `_next/static`, `_next/image`, and `favicon.ico` using regex lookaheads—and accidentally skip middleware on `/api/public-ish-endpoint` or routes containing a dot like `/api/users/john.doe` or `/admin.json`!",
          "React Server Component layout vs. page execution order: in Next.js App Router, layouts and pages render concurrently rather than forming a strict blocking middleware chain. Checking `if (!session) redirect('/login')` strictly inside `app/dashboard/layout.tsx` does NOT stop `app/dashboard/settings/page.tsx` from executing its database query in parallel before the redirect finishes unless `page.tsx` and its Data Access Layer check auth independently.",
          "Client-side route guards masquerading as server security: wrapping `<AdminPanel />` in `if (!user.isAdmin) return null;` inside a `'use client'` component still ships the underlying server props or API calls to any user who inspects network responses or hits the endpoint directly.",
          "Missing tenant-ownership checks (BOLA / IDOR): confirming `user` is logged in inside middleware proves identity, not authorization—an authenticated user in Tenant A can still request `/api/invoices/INV-9921` belonging to Tenant B unless the backend handler scopes every query with `AND tenant_id = session.tenantId`.",
        ],
      },
      { type: "h3", text: "A hypothetical Friday deploy that broke middleware matchers" },
      {
        type: "p",
        text: "Picture a totally plausible pull request reviewed at 4:45 p.m. on a Friday. A product engineer adds user avatar uploads and notices `middleware.ts` accidentally blocking `/robots.txt` and `/sitemap.xml`. Trying to be tidy, they tweak the `matcher` regex to skip any path containing a period (`.*\\..*`). Looks harmless during a quick homepage check! Two weeks later, a pentester discovers `/api/admin/export.csv` and `/api/users/alice.smith` both contain periods in the URL—so `middleware.ts` silently steps aside on every single request carrying a `.`, bypassing authentication cleanly even on a fully patched Next.js `16.x` server.",
      },
      {
        type: "p",
        text: "That tiny anecdote explains why OWASP's Authorization Cheat Sheet insists on enforcing access control *at the point of resource access*, defaulting to deny-all rather than relying on URL-pattern filters at the perimeter. Let `middleware.ts` polish UX redirects, set cookies smoothly, or enforce coarse edge throttling—and verify identity, role, and tenant ownership again inside every Route Handler, Server Action, and Data Access Layer function.",
      },
      { type: "h3", text: "Automating authorization regression tests in CI" },
      {
        type: "p",
        text: "Finally, bake your permission matrix straight into automated integration tests so nobody accidentally weakens an endpoint during a future refactor. Spin up two seeded test tenants in CI, run Playwright or Vitest HTTP requests against every sensitive Route Handler and Server Action as (1) an unauthenticated caller, (2) a standard member of Tenant A trying to read Tenant B's ID, and (3) a standard member hitting an admin mutation—asserting explicit `401` or `403` statuses every single time. Ten minutes of automated CI auth tests prevents the next `CVE-2025-29927`-style bypass from ever reaching production unnoticed.",
      },
      { type: "h2", text: "What to check on self-hosted Next.js reverse proxies and CDNs" },
      {
        type: "p",
        text: "Before wrapping up an enterprise `CVE-2025-29927` review, look closely at the network hops sitting in front of your Node.js server. Even when you patch Next.js cleanly to `15.5.28+` or `16.4.1+`, hardening your reverse proxy layer pays off against *future* internal-header bugs too:",
      },
      {
        type: "ul",
        items: [
          "Strip internal framework and identity headers (`x-middleware-subrequest`, `x-middleware-rewrite`, `x-middleware-next`, `x-invoke-path`, `x-invoke-query`, and any custom `x-user-*` headers) at your outermost Nginx, Envoy, HAProxy, or Cloudflare edge layer before requests ever touch `localhost:3000`.",
          "Verify CDN caching rules (`Cache-Control: private, no-store` and `Vary: Cookie, Authorization`) on every authenticated Route Handler and RSC flight response—because caching a logged-in admin response at Cloudflare can expose private data even when `middleware.ts` and `next` are 100% patched!",
          "Audit legacy subdomains, staging aliases, and internal back-office tools running older Next.js `12.x`, `13.x`, or `14.x` containers behind corporate VPNs or partner portals; attackers routinely pivot from a forgotten unpatched internal tool straight into shared databases.",
          "Confirm session revocation works genuinely server-side (revoking session rows in Postgres/Redis or rotating short-lived JWTs) rather than merely clearing a browser cookie in client JavaScript.",
        ],
      },
      {
        type: "p",
        text: "Put those pieces together—an up-to-date Next.js runtime, a strict proxy edge stripping internal headers, a genuine Data Access Layer enforcing permissions at every query and mutation, and automated two-tenant CI regression tests—and your application stops depending on any single line of middleware to keep customer data safe.",
      },
      { type: "h3", text: "Communicating CVE-2025-29927 remediation clearly to enterprise auditors" },
      {
        type: "p",
        text: "Because `CVE-2025-29927` sits on CISA's Known Exploited Vulnerabilities catalog, enterprise procurement teams and SOC 2 auditors still ask about it routinely during vendor onboarding—even for brand-new Next.js apps built long after March 2025! Save yourself three rounds of spreadsheet ping-pong by keeping a concise evidence bundle ready: (1) your current resolved `next` version (`15.5.28+` or `16.4.1+`) from the live container lockfile/SBOM, (2) your reverse-proxy rule explicitly stripping `x-middleware-subrequest` at ingress, and (3) a brief architectural note showing that every Route Handler, Server Action, and protected Server Component enforces session and role checks independently of `middleware.ts`.",
      },
      {
        type: "p",
        text: "Notice how well that evidence bundle ages. Even if another middleware header quirk ever surfaces in any web framework tomorrow, proving both framework patching *and* layered backend authorization shows auditors—and your own on-call engineers—that your security posture doesn't rest on a single fragile perimeter check.",
      },
      {
        type: "p",
        text: "Let's wrap with one last practical check for teams migrating legacy apps out of older Next.js versions: watch out for forgotten `pages/api/*` endpoints and static-site fallback rewrites hiding beside newer App Router folders! During incremental migrations from Next.js 13/14 to 15/16, it's shockingly common to find two different auth helpers in the same repository—a crisp new `requireSession()` inside `src/app/` and an old unguarded `pages/api/export-csv.ts` handler that used to rely solely on `middleware.ts`.",
      },
      {
        type: "p",
        text: "Run a quick repository-wide route inventory (`app/**/route.ts`, `app/**/page.tsx`, `pages/api/**/*.ts`, and `'use server'` exports) against your permission matrix once a quarter. When every single entry point either explicitly declares itself intentionally public or enforces cryptographic session and tenant checks at the data layer, `CVE-2025-29927` becomes a solved historical footnote rather than an ongoing liability.",
      },
      { type: "h3", text: "What about Edge Runtime vs. Node.js middleware in newer Next.js versions?" },
      {
        type: "p",
        text: "Engineers upgrading from older Next.js `14.x` releases to `15.5.x` or `16.x` often ask whether switching `middleware.ts` between Edge runtime and Node.js runtime changes `CVE-2025-29927` exposure or how they should structure auth checks going forward. First, patching Next.js cleanly (`15.5.28+` or `16.4.1+`) resolves the `x-middleware-subrequest` header trust bug regardless of which runtime executes middleware. Second, while Node.js middleware lets you run database/SDK session lookups directly when needed, running heavy synchronous checks in middleware on *every* route still adds latency and creates a tempting single point of failure if anyone later edits `config.matcher`. Keep middleware light—handling fast UX redirects, security headers, and coarse edge throttling—while letting your Data Access Layer inside Route Handlers, Server Components, and Server Actions enforce strict, testable authorization at the exact moment sensitive data is read or modified.",
      },
      {
        type: "p",
        text: "Also remember that automated DAST scanning complements—but cannot replace—reviewing your `middleware.ts` matchers and backend Data Access Layer directly. Even if an external scan finds no obvious unprotected admin URL on the public surface, hidden Server Action endpoints or tenant-scoped IDs behind authentication still require paired-account testing against your permission matrix. Combine clean framework upgrades, reverse-proxy header stripping, and per-operation authorization checks so your application stays resilient even when edge routing layers evolve.",
      },
      {
        type: "callout",
        text: "Use MyPentest on your authorized website to review supported security checks and actionable findings. Dedicated detection of CVE-2025-29927 is not confirmed by general runtime checks here; pair website scanning with deployed-version verification, reverse-proxy header review, and scoped access-control testing across every protected endpoint.",
      },
    ],
    related: [
      { label: "Start supported website security checks", href: "/mypentest" },
      { label: "Official Next.js middleware authorization advisory", href: "https://github.com/vercel/next.js/security/advisories/GHSA-f82v-jwr5-mffw" },
      { label: "NVD record: CVE-2025-29927", href: "https://nvd.nist.gov/vuln/detail/CVE-2025-29927" },
      { label: "CISA Known Exploited Vulnerabilities Catalog", href: "https://www.cisa.gov/known-exploited-vulnerabilities-catalog" },
      { label: "OWASP Authorization Cheat Sheet", href: "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html" },
      { label: "Review React2Shell exposure separately", href: "/blog/react2shell-cve-2025-55182-website-check" },
    ],
  },
];
