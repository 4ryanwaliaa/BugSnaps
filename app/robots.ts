import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // The signed-in application and its API are not content to index.
        disallow: ["/mypentest/app", "/mypentest/api", "/endpointradar/app", "/endpointradar/managed", "/endpointradar/api", "/api/"],
      },
      {
        userAgent: [
          "Googlebot",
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
        disallow: ["/mypentest/app", "/mypentest/api", "/endpointradar/app", "/endpointradar/managed", "/endpointradar/api", "/api/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
