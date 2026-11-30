/**
 * Findings from the passive website checks, under the same rules as
 * findings.ts: a check that could not run goes in `unchecked`, never into
 * findings or passes, and each finding carries the evidence it came from.
 */

import type { Finding, Pass } from "./findings";
import type { WebProfile } from "./web";

const SIX_MONTHS = 15_552_000;

/** Server/X-Powered-By values that name a version number. */
const VERSIONED = /\d+\.\d+/;

/**
 * Whether the policy lets inline <script> run: 'unsafe-inline' in script-src
 * (or default-src when there is no script-src), without a nonce, hash or
 * 'strict-dynamic' in that same directive - browsers ignore 'unsafe-inline'
 * when one of those is present. style-src is irrelevant here.
 */
function scriptsAllowInline(csp: string): boolean {
  const directives = new Map(
    csp.split(";").map((part) => part.trim().split(/\s+/)).filter((t) => t[0]).map((t) => [t[0].toLowerCase(), t.slice(1)] as const),
  );
  const sources = directives.get("script-src") ?? directives.get("default-src");
  if (!sources) return false;
  const lower = sources.map((v) => v.toLowerCase());
  return lower.includes("'unsafe-inline'") && !lower.some((v) => v.startsWith("'nonce-") || /^'sha(256|384|512)-/.test(v) || v === "'strict-dynamic'");
}

export function buildWebFindings(web: WebProfile, domain: string) {
  const findings: Finding[] = [];
  const passes: Pass[] = [];
  const unchecked: string[] = [];

  if (web.status !== "ok") {
    unchecked.push(`Website headers and TLS certificate (${web.error ?? "the site did not answer over HTTPS"})`);
    if (web.httpUpgradesToHttps === false) {
      findings.push({
        id: "web-no-https",
        severity: "high",
        title: "The website only works over plain HTTP",
        detail: "Visitors' traffic, including anything typed into forms, travels unencrypted and can be read or changed on shared Wi-Fi.",
        evidence: `http://${domain}/ answered, https://${domain}/ did not`,
        remediation: "Install a free certificate (for example Let's Encrypt or your host's one-click TLS) and redirect HTTP to HTTPS.",
      });
    }
    return { findings, passes, unchecked };
  }

  const h = web.headers;

  /* --- TLS certificate --------------------------------------------------- */

  const tls = web.tls;
  if (!tls) {
    unchecked.push("TLS certificate details");
  } else if (!tls.trusted) {
    findings.push({
      id: "tls-untrusted",
      severity: "high",
      title: "The TLS certificate is not trusted by browsers",
      detail: "Browsers show a full-page warning to visitors, and people who click through are trained to ignore real attacks.",
      evidence: tls.error ?? "Certificate did not validate",
      remediation: "Replace it with a certificate from a public CA that covers this exact hostname, and serve the full chain.",
    });
  } else if (tls.daysLeft !== null && tls.daysLeft < 14) {
    findings.push({
      id: "tls-expiring",
      severity: "high",
      title: `The TLS certificate expires in ${Math.max(tls.daysLeft, 0)} day${tls.daysLeft === 1 ? "" : "s"}`,
      detail: "When it expires every visitor sees a security warning. Automatic renewal has probably stopped working.",
      evidence: `Valid until ${tls.validTo?.slice(0, 10)}${tls.issuer ? `, issued by ${tls.issuer}` : ""}`,
      remediation: "Renew now and check that automatic renewal is running.",
    });
  } else if (tls.daysLeft !== null && tls.daysLeft < 30) {
    findings.push({
      id: "tls-expiring-soon",
      severity: "low",
      title: `The TLS certificate expires in ${tls.daysLeft} days`,
      detail: "Short-lived certificates renew automatically on most hosts. Worth a check if yours is renewed by hand.",
      evidence: `Valid until ${tls.validTo?.slice(0, 10)}${tls.issuer ? `, issued by ${tls.issuer}` : ""}`,
    });
  } else {
    passes.push({
      id: "tls-valid",
      title: "Trusted TLS certificate",
      detail: `${tls.issuer ? `Issued by ${tls.issuer}, ` : ""}valid for ${tls.daysLeft ?? "?"} more days${tls.protocol ? ` (${tls.protocol})` : ""}.`,
    });
  }

  /* --- HTTP to HTTPS ----------------------------------------------------- */

  if (web.httpUpgradesToHttps === false) {
    findings.push({
      id: "web-no-https-redirect",
      severity: "medium",
      title: "Plain HTTP does not redirect to HTTPS",
      detail: "Someone who types the address without https:// lands on an unencrypted page that an attacker on the network can tamper with.",
      evidence: `http://${domain}/ did not redirect to an https:// address`,
      remediation: "Add a permanent (301) redirect from every HTTP URL to its HTTPS version.",
    });
  } else if (web.httpUpgradesToHttps === true) {
    passes.push({ id: "web-https-redirect", title: "HTTP redirects to HTTPS", detail: "Plain-HTTP visits are sent to the encrypted site." });
  } else {
    unchecked.push("HTTP to HTTPS redirect (port 80 did not answer)");
  }

  /* --- security headers -------------------------------------------------- */

  const hsts = h["strict-transport-security"];
  if (!hsts) {
    findings.push({
      id: "hdr-hsts-missing",
      severity: "medium",
      title: "No HSTS header (Strict-Transport-Security)",
      detail: "Without HSTS a browser can still be tricked into an unencrypted first visit, which is what SSL-stripping attacks rely on.",
      evidence: "Strict-Transport-Security header not sent",
      remediation: "Send Strict-Transport-Security: max-age=31536000; includeSubDomains",
    });
  } else {
    const maxAge = Number(/max-age=(\d+)/i.exec(hsts)?.[1] ?? 0);
    if (maxAge < SIX_MONTHS) {
      findings.push({
        id: "hdr-hsts-short",
        severity: "low",
        title: "HSTS max-age is shorter than six months",
        detail: "A short max-age means browsers forget the HTTPS-only rule quickly, so the protection lapses between visits.",
        evidence: `Strict-Transport-Security: ${hsts}`,
        remediation: "Raise max-age to at least 31536000 (one year).",
      });
    } else {
      passes.push({ id: "hdr-hsts", title: "HSTS enabled", detail: hsts });
    }
  }

  const csp = h["content-security-policy"];
  if (!csp) {
    findings.push({
      id: "hdr-csp-missing",
      severity: "medium",
      title: "No Content-Security-Policy header",
      detail: "CSP limits which scripts a page may run. Without it, a single cross-site scripting bug can load any attacker script and steal sessions.",
      evidence: h["content-security-policy-report-only"] ? "Only a report-only policy is sent, which blocks nothing" : "Content-Security-Policy header not sent",
      remediation: "Start with a report-only policy, fix what it reports, then enforce it.",
    });
  } else if (scriptsAllowInline(csp)) {
    findings.push({
      id: "hdr-csp-unsafe-inline",
      severity: "low",
      title: "Content-Security-Policy allows inline scripts",
      detail: "'unsafe-inline' for scripts removes most of the protection CSP gives against cross-site scripting.",
      evidence: csp.slice(0, 200),
      remediation: "Replace 'unsafe-inline' with nonces or hashes for the scripts you need.",
    });
  } else {
    passes.push({ id: "hdr-csp", title: "Content-Security-Policy set", detail: "The browser is told which sources may run scripts." });
  }

  const framing = h["x-frame-options"] || (csp && /frame-ancestors/i.test(csp));
  if (!framing) {
    findings.push({
      id: "hdr-framing-missing",
      severity: "low",
      title: "The site can be embedded in other sites' frames",
      detail: "Neither X-Frame-Options nor CSP frame-ancestors is set, so another site can load yours invisibly and trick visitors into clicking buttons (clickjacking).",
      evidence: "No X-Frame-Options header and no frame-ancestors directive",
      remediation: "Send X-Frame-Options: DENY, or Content-Security-Policy: frame-ancestors 'self'.",
    });
  } else {
    passes.push({ id: "hdr-framing", title: "Clickjacking protection", detail: "Framing by other sites is restricted." });
  }

  if ((h["x-content-type-options"] ?? "").toLowerCase() !== "nosniff") {
    findings.push({
      id: "hdr-nosniff-missing",
      severity: "low",
      title: "No X-Content-Type-Options: nosniff",
      detail: "Browsers may guess file types, which can turn an uploaded file into a script that runs on your domain.",
      evidence: h["x-content-type-options"] ? `X-Content-Type-Options: ${h["x-content-type-options"]}` : "Header not sent",
      remediation: "Send X-Content-Type-Options: nosniff",
    });
  } else {
    passes.push({ id: "hdr-nosniff", title: "MIME sniffing disabled", detail: "X-Content-Type-Options: nosniff" });
  }

  if (!h["referrer-policy"]) {
    findings.push({
      id: "hdr-referrer-missing",
      severity: "info",
      title: "No Referrer-Policy header",
      detail: "Modern browsers default to a safe policy, but setting one stops full URLs (which can contain tokens) leaking to other sites on older browsers.",
      remediation: "Send Referrer-Policy: strict-origin-when-cross-origin",
    });
  } else {
    passes.push({ id: "hdr-referrer", title: "Referrer-Policy set", detail: h["referrer-policy"] });
  }

  if (!h["permissions-policy"]) {
    findings.push({
      id: "hdr-permissions-missing",
      severity: "info",
      title: "No Permissions-Policy header",
      detail: "Optional hardening: it switches off browser features (camera, microphone, location) your site does not use, so injected code cannot use them either.",
      remediation: "Send Permissions-Policy: camera=(), microphone=(), geolocation=()",
    });
  }

  /* --- information disclosure ------------------------------------------- */

  const banners = ["server", "x-powered-by", "x-aspnet-version", "x-aspnetmvc-version"]
    .filter((name) => h[name] && VERSIONED.test(h[name]))
    .map((name) => `${name}: ${h[name]}`);
  if (banners.length) {
    findings.push({
      id: "hdr-version-disclosure",
      severity: "low",
      title: "Response headers reveal software versions",
      detail: "Version numbers let anyone match your server against lists of known vulnerabilities without probing it.",
      evidence: banners.join("; "),
      remediation: "Turn off version tokens (for example server_tokens off in nginx, expose_php = Off in PHP) and remove X-Powered-By.",
    });
  }

  if (h["access-control-allow-origin"] === "*") {
    findings.push({
      id: "hdr-cors-wildcard",
      severity: "info",
      title: "The homepage allows any site to read it (CORS *)",
      detail: "Harmless for a public page. If your API sends the same header with logged-in data, other sites could read that data.",
      evidence: "Access-Control-Allow-Origin: *",
    });
  }

  /* --- cookies ------------------------------------------------------------ */

  const insecure = web.cookies.filter((c) => !c.secure);
  if (insecure.length) {
    findings.push({
      id: "cookie-not-secure",
      severity: "medium",
      title: `${insecure.length} cookie${insecure.length === 1 ? "" : "s"} set without the Secure flag`,
      detail: "A cookie without Secure can be sent over plain HTTP, where anyone on the network can copy it. If it is a session cookie, that is an account takeover.",
      evidence: insecure.map((c) => c.name).join(", "),
      remediation: "Add Secure (and HttpOnly for session cookies) to every cookie.",
    });
  }
  const scriptReadable = web.cookies.filter((c) => !c.httpOnly && /sess|auth|token|sid|login/i.test(c.name));
  if (scriptReadable.length) {
    findings.push({
      id: "cookie-not-httponly",
      severity: "medium",
      title: "A session-looking cookie is readable by JavaScript",
      detail: "Without HttpOnly, any cross-site scripting bug can read the cookie and send it to an attacker.",
      evidence: scriptReadable.map((c) => c.name).join(", "),
      remediation: "Set HttpOnly on session and authentication cookies.",
    });
  }

  /* --- security.txt ------------------------------------------------------ */

  if (web.securityTxt === false) {
    findings.push({
      id: "security-txt-missing",
      severity: "info",
      title: "No security.txt file",
      detail: "security.txt (RFC 9116) tells researchers how to report a vulnerability to you, so problems reach you instead of being posted publicly.",
      evidence: `https://${domain}/.well-known/security.txt not found`,
      remediation: "Publish a security.txt with a Contact: line and an Expires: date.",
    });
  } else if (web.securityTxt === true) {
    passes.push({ id: "security-txt", title: "security.txt published", detail: "Researchers know where to report vulnerabilities." });
  }

  return { findings, passes, unchecked };
}
