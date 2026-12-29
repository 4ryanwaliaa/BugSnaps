/*
 * Blog posts, as structured data so they render as semantic HTML without a
 * markdown dependency. Each post answers one real question someone searches
 * for; none of them exists to repeat keywords.
 */

export type Block =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "callout"; text: string }
  | { type: "quote"; text: string; attribution?: string }
  | { type: "table"; caption: string; head: string[]; rows: string[][] };

export interface BreachSummary {
  /** Short title/identifier of the breach, attack vector, or CVE incident. */
  incident: string;
  /** Plain-English explanation of what breach or attack happened. */
  whatHappened: string;
  /** Root technical, operational, or human cause of why it happened. */
  whyItHappened: string;
  /** Optional affected platforms, versions, or scope. */
  affected?: string;
  /** Optional incident/disclosure date or timeframe. */
  dateOrWindow?: string;
}

export interface Post {
  productId?: "endpointradar" | "phishlens" | "myrecon";
  slug: string;
  title: string;
  description: string;
  published: string; // ISO date YYYY-MM-DD
  updated?: string;  // ISO date YYYY-MM-DD (<= today in Asia/Kolkata)
  author: string;
  readingMinutes: number;
  keywords?: string[];
  breachSummary?: BreachSummary;
  body: Block[];
  related: { label: string; href: string }[];
}

import { originalPosts } from "@/lib/articles/original-posts";
import { productWorkflowPosts } from "@/lib/articles/product-workflows";
import { whyPentestingPosts } from "@/lib/articles/why-pentesting";
import { whyBugsnapsPosts } from "@/lib/articles/why-bugsnaps";
import { vulnerabilityDeepdivePosts } from "@/lib/articles/vulnerability-deepdives";
import { architectureIndustryPosts } from "@/lib/articles/architecture-industry";
import { recentAdvisoryPosts } from "@/lib/articles/recent-advisories";
import { securityResponsePosts } from "@/lib/articles/security-response";
import { frameworkAdvisoryPosts } from "@/lib/articles/framework-advisories";
import { vulnerabilityDecisionPosts } from "@/lib/articles/vulnerability-decisions";
import { recentBreachPosts } from "@/lib/articles/recent-breaches";
import { inventoryAndNetworkPosts } from "@/lib/articles/inventory-and-network";
import { endpointCommunityPosts } from "@/lib/articles/endpoint-community";
import { searchIntentPosts } from "@/lib/articles/search-intent";
import { endpointResearchPosts } from "@/lib/articles/endpoint-research";
import { decemberReleasePosts } from "@/lib/articles/december-2026-release";

const BINANCE_EXPLAINER_CHROME_WORDS = 765;

function countWords(s: string): number {
  return s.split(/\s+/).filter(Boolean).length;
}

/** Words in a block, counted the way a reader sees them. */
export function blockWords(block: Block): number {
  switch (block.type) {
    case "ul":
    case "ol":
      return block.items.reduce((n, item) => n + countWords(item), 0);
    case "table":
      return countWords(block.caption) + [block.head, ...block.rows].flat().reduce((n, cell) => n + countWords(cell), 0);
    case "quote":
      return countWords(block.text) + (block.attribution ? countWords(block.attribution) : 0);
    case "p":
    case "h2":
    case "h3":
    case "callout":
      return countWords(block.text);
    default: {
      const exhaustive: never = block;
      return exhaustive;
    }
  }
}

/** Body words only, shared between content-floor checks and reading-time math. */
export function postWordCount(p: Post): number {
  return p.body.reduce((n, block) => n + blockWords(block), 0);
}

function breachSummaryWords(summary?: BreachSummary): number {
  if (!summary) return 0;
  return [
    summary.incident,
    summary.whatHappened,
    summary.whyItHappened,
    summary.affected,
    summary.dateOrWindow,
  ]
    .filter((value): value is string => Boolean(value))
    .reduce((n, value) => n + countWords(value), 0);
}

/** Reading time derived from rendered substantive <main> words (~200 words/min), not hand-entered. */
function withReadingTime(p: Post): Post {
  const chromeWords =
    p.slug === "binance-crypto-hack-october-2026-explained" ? BINANCE_EXPLAINER_CHROME_WORDS : 0;
  const words = postWordCount(p) + breachSummaryWords(p.breachSummary) + chromeWords;
  return { ...p, readingMinutes: Math.max(1, Math.round(words / 200)) };
}

export const vulnerabilityPosts: Post[] = [
  ...recentAdvisoryPosts,
  ...securityResponsePosts,
  ...frameworkAdvisoryPosts,
  ...vulnerabilityDecisionPosts,
].map(withReadingTime);

export const posts: Post[] = [
  ...decemberReleasePosts,
  ...endpointCommunityPosts,
  ...inventoryAndNetworkPosts,
  ...endpointResearchPosts,
  ...searchIntentPosts,
  ...recentBreachPosts,
  ...productWorkflowPosts,
  ...vulnerabilityPosts,
  ...originalPosts,
  ...whyPentestingPosts,
  ...whyBugsnapsPosts,
  ...vulnerabilityDeepdivePosts,
  ...architectureIndustryPosts,
].map(withReadingTime);

export function post(slug: string): Post | undefined {
  return posts.find((p) => p.slug === slug);
}
