import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Signed-in applications, team inboxes, owner-only reports, and APIs are not content to index.
const blockedPaths = [
  "/mypentest/app",
  "/mypentest/api",
  "/endpointradar/app",
  "/endpointradar/managed",
  "/endpointradar/api",
  "/endpointradar/network",
  "/endpointradar-console",
  "/phishing-detector/team",
  "/email-breach-check/report",
  "/plans/",
  "/email-breach-check/api",
  "/my-sites",
  "/api/",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: blockedPaths,
      },
      {
        userAgent: ["Googlebot", "Google-InspectionTool"],
        // Google can only obey a page's noindex if it may fetch the page. Links
        // add ?region=, which "$" doesn't match, so the query form is listed too.
        allow: [
          "/",
          "/endpointradar/managed$",
          "/endpointradar/managed?",
          "/phishing-detector/team$",
          "/phishing-detector/team?",
          "/plans/",
          "/mypentest/app/billing$",
        ],
        disallow: blockedPaths,
      },
      {
        userAgent: [
          "Googlebot-Image",
          "Bingbot",
          "BingPreview",
          "DuckDuckBot",
          "Slurp",
          "MojeekBot",
          "PetalBot",
          "YandexBot",
          "Baiduspider",
          "Google-Extended",
          "OAI-SearchBot",
          "GPTBot",
          "ChatGPT-User",
          "ClaudeBot",
          "Claude-SearchBot",
          "Claude-User",
          "Claude-Web",
          "PerplexityBot",
          "Perplexity-User",
          "DuckAssistBot",
          "Applebot",
          "Applebot-Extended",
          "Amazonbot",
          "cohere-ai",
          "Bytespider",
          "CCBot",
          "Diffbot",
          "FacebookBot",
          "facebookexternalhit",
          "Twitterbot",
          "LinkedInBot",
          "Meta-ExternalAgent",
          "Meta-ExternalFetcher",
          "Omgilibot",
        ],
        allow: "/",
        disallow: blockedPaths,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
