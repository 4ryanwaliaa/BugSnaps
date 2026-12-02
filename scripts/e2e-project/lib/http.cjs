"use strict";

const { createHttpClient, normalizePath } = require("../../e2e-seo/lib/http-client.cjs");

const TRANSIENT_ERROR_CODES = new Set([
  "ECONNRESET",
  "ETIMEDOUT",
  "ECONNREFUSED",
  "EPIPE",
  "EAI_AGAIN",
  "UND_ERR_CONNECT_TIMEOUT",
  "UND_ERR_SOCKET",
  "UND_ERR_HEADERS_TIMEOUT",
  "UND_ERR_BODY_TIMEOUT",
]);

function isTransientFetchError(err) {
  if (!err) return false;
  if (err.name === "TimeoutError" || err.name === "AbortError") return true;
  const code = err.code || err.cause?.code || err.cause?.cause?.code;
  if (code && TRANSIENT_ERROR_CODES.has(code)) return true;
  const msg = `${err.message || ""} ${err.cause?.message || ""}`;
  return /ECONNRESET|UND_ERR_SOCKET|ETIMEDOUT|EPIPE|socket|other side closed/i.test(msg);
}

function createProjectHttpClient(options = {}) {
  const retries = Math.max(0, Number(options.retries ?? 2));
  const timeoutMs = Math.max(1000, Number(options.timeoutMs) || 15000);
  const baseClient = createHttpClient({
    baseUrl: options.baseUrl || "http://localhost:3100",
    wwwBaseUrl: options.wwwBaseUrl || null,
    canonicalOrigin: options.canonicalOrigin || "https://bugsnaps.in",
    concurrency: options.concurrency || 8,
    timeoutMs,
    retries,
  });

  const mediaProbeCache = new Map();

  async function getWithRegion(routePath, region, mode = "query") {
    if (mode === "header") {
      const country = region === "in" ? "IN" : "US";
      return baseClient.getText(routePath, { "x-vercel-ip-country": country });
    }
    const sep = routePath.includes("?") ? "&" : "?";
    return baseClient.getText(`${routePath}${sep}region=${encodeURIComponent(region)}`);
  }

  async function probeMediaAsset(urlOrPath) {
    const targetUrl = baseClient.mapToBaseUrl(urlOrPath);
    if (mediaProbeCache.has(targetUrl)) {
      return mediaProbeCache.get(targetUrl);
    }

    const promise = (async () => {
      let lastErr = null;
      for (let attempt = 0; attempt <= retries; attempt++) {
        try {
          const res = await fetch(targetUrl, {
            method: "GET",
            headers: { Range: "bytes=0-1023" },
            redirect: "manual",
            signal: AbortSignal.timeout(timeoutMs),
          });
          const buf = new Uint8Array(await res.arrayBuffer());
          const contentType = (res.headers.get("content-type") || "").toLowerCase();
          const contentRange = res.headers.get("content-range") || "";
          const contentLength = res.headers.get("content-length");

          let totalBytes = buf.byteLength;
          const rangeMatch = contentRange.match(/bytes\s+\d+-\d+\/(\d+|\*)/i);
          if (rangeMatch && rangeMatch[1] !== "*") {
            totalBytes = Number(rangeMatch[1]);
          } else if (contentLength !== null && Number.isFinite(Number(contentLength))) {
            totalBytes = Math.max(totalBytes, Number(contentLength));
          }

          const isMp4 =
            buf.byteLength >= 12 &&
            buf[4] === 0x66 &&
            buf[5] === 0x74 &&
            buf[6] === 0x79 &&
            buf[7] === 0x70;
          const isJpeg = buf.byteLength >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
          const isPng =
            buf.byteLength >= 8 &&
            buf[0] === 0x89 &&
            buf[1] === 0x50 &&
            buf[2] === 0x4e &&
            buf[3] === 0x47;
          const isWebp =
            buf.byteLength >= 12 &&
            String.fromCharCode(buf[0], buf[1], buf[2], buf[3]) === "RIFF" &&
            String.fromCharCode(buf[8], buf[9], buf[10], buf[11]) === "WEBP";

          const textHead = Buffer.from(buf).toString("utf8").replace(/^\uFEFF/, "").trimStart();
          const isWebVtt = textHead.startsWith("WEBVTT");

          return {
            url: targetUrl,
            rawUrl: urlOrPath,
            status: res.status,
            ok: res.status === 200 || res.status === 206,
            supportsRange: res.status === 206 || Boolean(res.headers.get("accept-ranges") === "bytes"),
            contentType,
            sampleBytes: buf.byteLength,
            totalBytes,
            signatures: { isMp4, isJpeg, isPng, isWebp, isWebVtt },
            textHead,
            error: null,
          };
        } catch (err) {
          lastErr = err;
          if (attempt < retries && isTransientFetchError(err)) {
            await new Promise((r) => setTimeout(r, 150 * (attempt + 1)));
            continue;
          }
          break;
        }
      }
      return {
        url: targetUrl,
        rawUrl: urlOrPath,
        status: 0,
        ok: false,
        supportsRange: false,
        contentType: "",
        sampleBytes: 0,
        totalBytes: 0,
        signatures: { isMp4: false, isJpeg: false, isPng: false, isWebp: false, isWebVtt: false },
        textHead: "",
        error: lastErr ? lastErr.message || String(lastErr) : "Media probe failed",
      };
    })();

    mediaProbeCache.set(targetUrl, promise);
    return promise;
  }

  return {
    ...baseClient,
    getWithRegion,
    probeMediaAsset,
  };
}

module.exports = {
  createProjectHttpClient,
  normalizePath,
};
