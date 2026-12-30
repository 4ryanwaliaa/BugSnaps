import type { NextConfig } from "next";

/*
 * Security headers, redirects and canonical-host handling.
 * These only take effect on hosts that run next.config.ts (Vercel,
 * `next start`, self-hosted Node). If the site ever moves to a static export
 * behind a CDN, mirror them in the host's config.
 */
// next dev needs eval() (source maps, react-refresh) and a WebSocket for
// HMR; neither relaxation ships to production.
const isDev = process.env.NODE_ENV === "development";

// Local development against the Firebase Auth emulator (optional).
const authEmulator = isDev ? process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR?.trim() : undefined;

/** The canonical host. www.bugsnaps.in answers with a permanent redirect here. */
const CANONICAL_HOST = "bugsnaps.in";

// GA4 only runs after analytics consent. Ads, Signals and Enhanced Measurement
// are disabled; the tag needs just its loader and Analytics collection hosts.
const googleAnalytics = {
  script: ["https://www.googletagmanager.com"],
  connect: ["https://www.google-analytics.com", "https://region1.google-analytics.com"],
  img: ["https://www.google-analytics.com"],
};

/*
 * Google AdSense, on the public policy only (the ad script loads on the free
 * tool pages). It must sit in the shared public policy, not a per-route one:
 * client-side navigation from any public page keeps that page's policy.
 * Creatives come from many advertiser hosts, so images allow any https source.
 */
const adsense = {
  script: ["https://pagead2.googlesyndication.com", "https://*.googlesyndication.com", "https://*.adtrafficquality.google", "https://*.doubleclick.net", "https://www.google.com", "https://www.gstatic.com"],
  connect: ["https://pagead2.googlesyndication.com", "https://*.googlesyndication.com", "https://*.adtrafficquality.google", "https://*.doubleclick.net", "https://www.google.com"],
  frame: ["https://*.googlesyndication.com", "https://*.doubleclick.net", "https://*.adtrafficquality.google", "https://www.google.com"],
  img: ["https:"],
};

function csp(extra: { script?: string[]; style?: string[]; connect?: string[]; frame?: string[]; img?: string[]; form?: string[] } = {}) {
  return [
    "default-src 'self'",
    // 'unsafe-inline' for script/style is required by Next.js App Router
    // hydration on statically rendered pages (a nonce-based CSP would force
    // every page to render dynamically).
    ["script-src 'self' 'unsafe-inline'", ...googleAnalytics.script, ...(extra.script ?? []), isDev ? "'unsafe-eval'" : ""]
      .join(" ")
      .trim(),
    ["style-src 'self' 'unsafe-inline'", ...(extra.style ?? [])].join(" "),
    ["img-src 'self' data:", ...googleAnalytics.img, ...(extra.img ?? [])].join(" "),
    "font-src 'self'",
    ["connect-src 'self' https://api.web3forms.com https://security.cloudflare-dns.com https://cloudflare-dns.com https://api.destroy.tools https://api.pwnedpasswords.com", ...googleAnalytics.connect, ...(extra.connect ?? []), isDev ? "ws:" : ""]
      .join(" ")
      .trim(),
    "object-src 'none'",
    // Public client-side navigation retains the initial document's policy.
    ["frame-src https://www.youtube-nocookie.com", ...(extra.frame ?? [])].join(" "),
    "frame-ancestors 'none'",
    "base-uri 'self'",
    ["form-action 'self'", ...(extra.form ?? [])].join(" "),
    "upgrade-insecure-requests",
  ].join("; ");
}

function permissionsPolicy(payment = "()") {
  return `accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=${payment}, usb=()`;
}

const securityHeaders = [
  // Public pages also permit the consent-gated Analytics tag and contact-form
  // relay. If a Cal.com/Calendly embed is added later, allow its origin in
  // frame-src and connect-src here.
  { key: "Content-Security-Policy", value: csp(adsense) },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: permissionsPolicy() },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
];

/*
 * MyPentest signs people in with Firebase (Google, GitHub, email) and keeps
 * their history in the Realtime Database. Only the app (/mypentest/app) gets the
 * origins that needs - Identity Toolkit and token endpoints, Google's gapi
 * loader, the project's auth-handler frame, the database hosts - and a COOP
 * that lets the sign-in popup report back (with "same-origin" the popup is cut
 * off from the page and sign-in never completes). The MyPentest engine itself
 * is reached through /mypentest/api on this origin, so it needs no entry.
 * CSP is a document policy: client-side Next.js navigation into this route
 * keeps the public page's stricter policy. Public-to-app links must perform
 * a full document navigation (and the AuthProvider guards older links).
 */
const firebase = {
  script: ["https://apis.google.com", "https://*.firebaseio.com", "https://*.firebasedatabase.app"],
  connect: [
    "https://identitytoolkit.googleapis.com",
    "https://securetoken.googleapis.com",
    "https://www.googleapis.com",
    "https://*.firebaseio.com",
    "wss://*.firebaseio.com",
    "https://*.firebasedatabase.app",
    "wss://*.firebasedatabase.app",
    ...(authEmulator ? [authEmulator.replace(/\/$/, "")] : []),
  ],
  // 'self' is the helper frame at /__/auth/iframe (see `rewrites`).
  frame: ["'self'", "https://mypentest-bugsnaps.firebaseapp.com", "https://*.firebaseio.com", "https://*.firebasedatabase.app"],
};

/*
 * Paid plans are bought with Razorpay Standard Checkout, inside the app only:
 * checkout.js from checkout.razorpay.com loads Razorpay's fraud-detection
 * script from cdn.razorpay.com and opens the payment form in a frame from
 * api.razorpay.com, which reports telemetry to lumberjack.razorpay.com and
 * shows bank and wallet logos from cdn.razorpay.com. The frame may use the
 * Payment Request API (saved cards, UPI intents), hence `payment` for it. No
 * Razorpay secret is anywhere on this site; orders are created and verified
 * by the MyPentest engine.
 */
const razorpay = {
  script: ["https://checkout.razorpay.com", "https://cdn.razorpay.com"],
  connect: ["https://api.razorpay.com", "https://lumberjack.razorpay.com"],
  frame: ["https://api.razorpay.com", "https://checkout.razorpay.com"],
  img: ["https://cdn.razorpay.com"],
  // Where pop-ups aren't available (some in-app browsers), checkout continues by submitting a form.
  form: ["https://api.razorpay.com"],
};

// The official JS SDK opens the buyer's PayPal approval window. Secrets and
// capture remain on the engine. Venmo is disabled in our SDK configuration.
const paypalOrigins = ["https://*.paypal.com", "https://*.paypalobjects.com"];

const mypentestHeaders = [
  {
    key: "Content-Security-Policy",
    value: csp({
      script: [...firebase.script, ...razorpay.script, ...paypalOrigins],
      style: paypalOrigins,
      connect: [...firebase.connect, ...razorpay.connect, ...paypalOrigins],
      frame: [...firebase.frame, ...razorpay.frame, ...paypalOrigins],
      img: [...razorpay.img, ...paypalOrigins],
      form: razorpay.form,
    }),
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "Permissions-Policy", value: permissionsPolicy('(self "https://api.razorpay.com")') },
];

// Sign-in, Razorpay checkout and PayPal's card button in the page.
const checkoutHeaders = [
  { key: "Content-Security-Policy", value: csp({
    script: [...firebase.script, ...razorpay.script, ...paypalOrigins],
    style: paypalOrigins,
    connect: [...firebase.connect, ...razorpay.connect, ...paypalOrigins],
    frame: [...firebase.frame, ...razorpay.frame, ...paypalOrigins],
    img: [...razorpay.img, ...paypalOrigins],
    form: razorpay.form,
  }) },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "Permissions-Policy", value: permissionsPolicy('(self "https://api.razorpay.com")') },
];
// Sign-in alone: nothing is sold on these pages.
const signInHeaders = [
  { key: "Content-Security-Policy", value: csp({ script: firebase.script, connect: firebase.connect, frame: firebase.frame }) },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
];
const noindex = { key: "X-Robots-Tag", value: "noindex, nofollow" };
/*
 * Firebase's own sign-in helper pages, served from this address (see
 * `rewrites`). Our pages load one in a frame and open the other in a pop-up
 * that must be able to report back, which the site-wide headers forbid. The
 * pages and their scripts are Google's, so what they may load is left to them.
 */
const authHelperHeaders = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Cross-Origin-Opener-Policy", value: "unsafe-none" },
  noindex,
];
// Signed-in tool pages are never indexed.
const subscriptionHeaders = [...checkoutHeaders, noindex];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Return titles and canonical tags in the initial head consistently. The
  // streamed pricing document intermittently failed hydration on hard loads.
  htmlLimitedBots: /.*/,
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      // RSC variants are navigation data, not independent search landing pages.
      // Keep them fetchable for rendering and never strip their cache key.
      { source: "/:path*", has: [{ type: "query", key: "_rsc" }], headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
      // Only the contact page can load the optional city map frame.
      { source: "/contact", headers: [{ key: "Content-Security-Policy", value: csp({ ...adsense, frame: [...adsense.frame, "https://www.openstreetmap.org"] }) }] },
      { source: "/endpointradar/app", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/endpointradar/managed", headers: subscriptionHeaders },
      // A public page that people also sign in and start a trial on. Links to it are full page loads.
      { source: "/endpointradar/scan", headers: checkoutHeaders },
      { source: "/endpointradar/api/:path*", headers: [{ key: "Cache-Control", value: "no-store" }, { key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      // Team pages need Firebase on the initial document; navigation into them
      // must use a full page load so the correct CSP is applied.
      { source: "/phishing-detector/team", headers: subscriptionHeaders },
      { source: "/phishing-detector/team/:path*", headers: subscriptionHeaders },
      // Checkout for the plans that cover every tool.
      { source: "/plans/:plan", headers: subscriptionHeaders },
      // Email Breach Check: the owner-only report signs in with Firebase and sells
      // its pass through Razorpay, so it gets both sets of origins; links into it
      // are full page loads so this policy applies. (Pwned Passwords is in the
      // base connect-src: the password check must work after client-side
      // navigation, which keeps the previous page's policy.)
      { source: "/email-breach-check/report", headers: subscriptionHeaders },
      { source: "/email-breach-check/api/:path*", headers: [{ key: "Cache-Control", value: "no-store" }, { key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      // Grade badges are shown on other people's websites and GitHub READMEs.
      {
        source: "/api/badge/:path*",
        headers: [{ key: "Cross-Origin-Resource-Policy", value: "cross-origin" }, { key: "X-Robots-Tag", value: "noindex" }],
      },
      // The websites an account keeps. Links into it are full page loads, like the pages above.
      { source: "/my-sites", headers: [...signInHeaders, noindex] },
      { source: "/my-sites/api", headers: [{ key: "Cache-Control", value: "no-store" }, noindex] },
      { source: "/__/auth/:path*", headers: authHelperHeaders },
      { source: "/mypentest/app", headers: mypentestHeaders },
      { source: "/mypentest/app/:path*", headers: mypentestHeaders },
      // The signed-in app and its proxy/console endpoints are never indexed, whatever a crawler finds linking to them.
      { source: "/mypentest/app/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/mypentest/app", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/mypentest/api/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/endpointradar/network", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/endpointradar-console/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
  // Google's window names the site that people return to. Serving Firebase's
  // helper here makes that bugsnaps.in instead of a firebaseapp.com address.
  // https://firebase.google.com/docs/auth/web/redirect-best-practices
  async rewrites() {
    return [{ source: "/__/auth/:path*", destination: "https://mypentest-bugsnaps.firebaseapp.com/__/auth/:path*" }];
  },
  async redirects() {
    return [
      { source: "/endpointradar/network", destination: "/endpointradar-console/index.html", permanent: false },
      // One canonical host. (If the Vercel dashboard is ever set to redirect
      // the apex to www instead, delete this rule, or the two will loop.)
      {
        source: "/:path*",
        has: [{ type: "host", value: `www.${CANONICAL_HOST}` }],
        destination: `https://${CANONICAL_HOST}/:path*`,
        permanent: true,
      },
      // The old homepage sections (#services, #pricing, #contact …) were
      // fragments, which never reach the server; LegacyHashRedirect on the
      // homepage forwards them to their new pages in the browser.
    ];
  },
};

export default nextConfig;
