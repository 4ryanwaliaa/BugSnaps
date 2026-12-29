import type { Post } from "@/lib/blog";

/**
 * The next `count` pages after this one in its group, wrapping at the end.
 *
 * Every page therefore links to `count` neighbours and is linked from `count`
 * neighbours, so no page can be reached only through a directory. Pages in
 * `skip` are already linked from this page and are passed over.
 */
export function nextSiblings<T extends { slug: string }>(
  group: readonly T[],
  slug: string,
  skip: ReadonlySet<string>,
  count = 3,
): T[] {
  const start = group.findIndex((item) => item.slug === slug);
  if (start === -1) return [];
  const picked: T[] = [];
  for (let step = 1; step < group.length && picked.length < count; step += 1) {
    const candidate = group[(start + step) % group.length];
    if (!skip.has(candidate.slug)) picked.push(candidate);
  }
  return picked;
}

const PERSONAL_SECURITY_POSTS = new Set([
  "binance-crypto-hack-october-2026-explained",
  "recent-data-breaches-october-2026",
  "the-real-cost-of-a-data-breach",
]);

/** Which run of articles a post belongs to, so its neighbours share its reader. */
export function postGroup(post: Post, isVulnerability: (slug: string) => boolean): string {
  if (post.productId === "endpointradar") return "endpoint";
  if (post.productId || PERSONAL_SECURITY_POSTS.has(post.slug)) return "personal";
  return isVulnerability(post.slug) ? "vulnerability" : "testing";
}
