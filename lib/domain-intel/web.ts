/**
 * Passive website checks for the instant security check.
 *
 * Everything here is what any browser sees when it opens the homepage: one
 * HTTPS GET (following at most a few redirects), one plain-HTTP GET to see
 * whether it upgrades to HTTPS, and one GET of /.well-known/security.txt.
 * No paths are guessed, no payloads are sent, no forms are touched - so this
 * needs no proof of ownership, unlike a MyPentest scan.
 *
 * Server-side request safety: the hostname comes from a visitor, so every
 * connection resolves through `publicLookup`, which refuses private, loopback
 * and reserved addresses at connect time (also defeating DNS rebinding between
 * a check and the connection). Bodies are read up to a small cap and dropped.
 */

import dns from "node:dns";
import http from "node:http";
import https from "node:https";
import net, { type LookupFunction } from "node:net";
import type { TLSSocket } from "node:tls";
import { isPublicAddress } from "./dns";

export type CookieFlags = { name: string; secure: boolean; httpOnly: boolean; sameSite: string | null };

export type TlsInfo = {
  /** The certificate chains to a trusted root and matches the hostname. */
  trusted: boolean;
  error: string | null;
  protocol: string | null;
  issuer: string | null;
  validTo: string | null;
  daysLeft: number | null;
};

export type WebProfile = {
  /** "ok" when the HTTPS homepage answered at all. */
  status: "ok" | "unreachable";
  error: string | null;
  finalUrl: string | null;
  statusCode: number | null;
  redirects: string[];
  /** null when plain HTTP could not be checked (closed port, timeout). */
  httpUpgradesToHttps: boolean | null;
  /** Lower-cased response headers of the final HTTPS response. */
  headers: Record<string, string>;
  cookies: CookieFlags[];
  tls: TlsInfo | null;
  securityTxt: boolean | null;
};

const TIMEOUT_MS = 6_000;
const MAX_REDIRECTS = 4;
const MAX_BODY_BYTES = 64 * 1024;
const USER_AGENT = "BugSnapsSecurityCheck/1.0 (+https://bugsnaps.in/free-website-security-check)";

/** Headers we report on; everything else is dropped before it leaves the server. */
const KEPT_HEADERS = [
  "strict-transport-security",
  "content-security-policy",
  "content-security-policy-report-only",
  "x-frame-options",
  "x-content-type-options",
  "referrer-policy",
  "permissions-policy",
  "cross-origin-opener-policy",
  "server",
  "x-powered-by",
  "x-aspnet-version",
  "x-aspnetmvc-version",
  "access-control-allow-origin",
];

class BlockedAddress extends Error {}

/**
 * isPublicAddress plus the IPv6 spellings that can smuggle an IPv4 target:
 * hex-form IPv4-mapped (::ffff:7f00:1), IPv4-compatible (::7f00:1), NAT64,
 * and the documentation and discard prefixes.
 */
function isConnectable(address: string): boolean {
  const value = address.toLowerCase();
  if (value.includes(":") && /^(::|64:ff9b:|2001:db8:|100::)/.test(value)) return false;
  return isPublicAddress(value);
}

/** dns.lookup that only ever hands back public addresses. */
const publicLookup: LookupFunction = (hostname, options, callback) => {
  dns.lookup(hostname, { all: true, verbatim: true }, (error, addresses) => {
    if (error) return callback(error, "", 0);
    const list = (addresses as dns.LookupAddress[]).filter((a) => isConnectable(a.address));
    if (!list.length) return callback(new BlockedAddress("non-public address"), "", 0);
    if ((options as dns.LookupOptions).all) return (callback as unknown as (e: null, a: dns.LookupAddress[]) => void)(null, list);
    callback(null, list[0].address, list[0].family);
  });
};

type RawResponse = {
  statusCode: number;
  headers: http.IncomingHttpHeaders;
  tls: TlsInfo | null;
};

function readTls(socket: TLSSocket): TlsInfo {
  const cert = socket.getPeerCertificate?.();
  const validTo = cert && cert.valid_to ? new Date(cert.valid_to) : null;
  const issuer = cert?.issuer ? (cert.issuer.O || cert.issuer.CN || null) : null;
  return {
    trusted: socket.authorized === true,
    error: socket.authorized ? null : String(socket.authorizationError ?? "certificate not trusted"),
    protocol: socket.getProtocol?.() ?? null,
    issuer: typeof issuer === "string" ? issuer : Array.isArray(issuer) ? issuer[0] : null,
    validTo: validTo && !Number.isNaN(validTo.getTime()) ? validTo.toISOString() : null,
    daysLeft: validTo && !Number.isNaN(validTo.getTime()) ? Math.floor((validTo.getTime() - Date.now()) / 86_400_000) : null,
  };
}

function requestOnce(url: URL): Promise<RawResponse> {
  // Node skips the custom lookup for IP literals, so a redirect to
  // http://127.0.0.1/ or http://[::1]/ would bypass publicLookup. Judge
  // literals here, and only ever connect to the default web ports.
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (net.isIP(host) && !isConnectable(host)) return Promise.reject(new BlockedAddress("non-public address"));
  if (url.port && url.port !== "80" && url.port !== "443") return Promise.reject(new BlockedAddress("non-standard port"));
  return new Promise((resolve, reject) => {
    const isHttps = url.protocol === "https:";
    const lib = isHttps ? https : http;
    const req = lib.request(
      url,
      {
        method: "GET",
        lookup: publicLookup,
        timeout: TIMEOUT_MS,
        headers: { "User-Agent": USER_AGENT, Accept: "text/html,*/*;q=0.5" },
        // Accept untrusted certificates so we can report on them, rather than
        // failing the whole check. Nothing sensitive is sent on this request.
        ...(isHttps ? { rejectUnauthorized: false, servername: url.hostname } : {}),
      },
      (res) => {
        const tls = isHttps ? readTls(res.socket as TLSSocket) : null;
        let seen = 0;
        res.on("data", (chunk: Buffer) => {
          seen += chunk.length;
          if (seen > MAX_BODY_BYTES) res.destroy();
        });
        const done = () => resolve({ statusCode: res.statusCode ?? 0, headers: res.headers, tls });
        res.on("end", done);
        res.on("close", done);
        res.on("error", done);
      },
    );
    req.on("timeout", () => req.destroy(new Error("timed out")));
    req.on("error", reject);
    req.end();
  });
}

/** Follows redirects by hand so every hop goes through the address check. */
async function follow(start: URL): Promise<{ response: RawResponse; finalUrl: URL; redirects: string[]; firstTls: TlsInfo | null }> {
  let url = start;
  const redirects: string[] = [];
  let firstTls: TlsInfo | null = null;
  for (let hop = 0; ; hop++) {
    const response = await requestOnce(url);
    if (hop === 0) firstTls = response.tls;
    const location = response.headers.location;
    if (response.statusCode >= 300 && response.statusCode < 400 && location && hop < MAX_REDIRECTS) {
      const next = new URL(location, url);
      if (next.protocol !== "https:" && next.protocol !== "http:") return { response, finalUrl: url, redirects, firstTls };
      redirects.push(next.toString());
      url = next;
      continue;
    }
    return { response, finalUrl: url, redirects, firstTls };
  }
}

function parseCookies(raw: string[] | undefined): CookieFlags[] {
  return (raw ?? []).slice(0, 20).map((line) => {
    const [pair, ...attrs] = line.split(";").map((part) => part.trim());
    const lower = attrs.map((a) => a.toLowerCase());
    const sameSite = lower.find((a) => a.startsWith("samesite="));
    return {
      name: pair.split("=")[0].slice(0, 64),
      secure: lower.includes("secure"),
      httpOnly: lower.includes("httponly"),
      sameSite: sameSite ? sameSite.split("=")[1] : null,
    };
  });
}

function friendlyError(error: unknown): string {
  if (error instanceof BlockedAddress) return "The domain points at a private or reserved address, so it was not contacted.";
  const code = (error as NodeJS.ErrnoException)?.code;
  if (code === "ENOTFOUND" || code === "EAI_AGAIN") return "The domain has no address to connect to.";
  if (code === "ECONNREFUSED") return "The server refused HTTPS connections on port 443.";
  if (code === "ECONNRESET") return "The server closed the connection.";
  if ((error as Error)?.message === "timed out") return "The server did not answer within 6 seconds.";
  return "The website could not be reached over HTTPS.";
}

export async function inspectWebsite(domain: string): Promise<WebProfile> {
  const empty: WebProfile = {
    status: "unreachable",
    error: null,
    finalUrl: null,
    statusCode: null,
    redirects: [],
    httpUpgradesToHttps: null,
    headers: {},
    cookies: [],
    tls: null,
    securityTxt: null,
  };

  const [main, plain, txt] = await Promise.allSettled([
    follow(new URL(`https://${domain}/`)),
    requestOnce(new URL(`http://${domain}/`)),
    requestOnce(new URL(`https://${domain}/.well-known/security.txt`)),
  ]);

  let httpUpgradesToHttps: boolean | null = null;
  if (plain.status === "fulfilled") {
    const location = plain.value.headers.location;
    const redirected = plain.value.statusCode >= 300 && plain.value.statusCode < 400 && typeof location === "string";
    httpUpgradesToHttps = redirected ? new URL(location, `http://${domain}/`).protocol === "https:" : false;
  }

  const securityTxt =
    txt.status === "fulfilled"
      ? txt.value.statusCode === 200 && /text\/plain/i.test(String(txt.value.headers["content-type"] ?? ""))
      : null;

  if (main.status === "rejected") {
    return { ...empty, error: friendlyError(main.reason), httpUpgradesToHttps, securityTxt };
  }

  const { response, finalUrl, redirects, firstTls } = main.value;
  const headers: Record<string, string> = {};
  for (const name of KEPT_HEADERS) {
    const value = response.headers[name];
    if (value !== undefined) headers[name] = (Array.isArray(value) ? value.join(", ") : String(value)).slice(0, 600);
  }

  return {
    status: "ok",
    error: null,
    finalUrl: finalUrl.toString(),
    statusCode: response.statusCode,
    redirects,
    httpUpgradesToHttps,
    headers,
    cookies: parseCookies(response.headers["set-cookie"]),
    // The first hop's certificate is the one for the domain asked about.
    tls: firstTls,
    securityTxt,
  };
}
