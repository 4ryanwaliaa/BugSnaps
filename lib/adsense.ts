/*
 * Google AdSense, the only ad network on this site.
 *
 * The publisher ID is public by design (it is printed in /ads.txt and in every
 * ad request), so it has a default like the GA measurement ID. It is the same
 * AdSense account as MyRecon: AdSense allows one account per person, and
 * bugsnaps.in is added to it as another site.
 *
 * Ads appear only on the free tool pages, through <AdSlot>. The homepage,
 * pricing, product, legal and signed-in pages never load the ad script.
 */
const DEFAULT_CLIENT = "ca-pub-6109270472398539";

function valid(value: string | undefined, pattern: RegExp) {
  const trimmed = value?.trim();
  return trimmed && pattern.test(trimmed) ? trimmed : undefined;
}

function slot(value: string | undefined, fallback: string) {
  if (value?.trim().toLowerCase() === "off") return undefined;
  return valid(value, /^\d{6,20}$/) ?? fallback;
}

export const ADSENSE_CLIENT = valid(process.env.NEXT_PUBLIC_ADSENSE_CLIENT, /^ca-pub-\d{10,20}$/) ?? DEFAULT_CLIENT;

/** "pub-…" form used by ads.txt. */
export const ADSENSE_PUBLISHER_ID = ADSENSE_CLIENT.replace(/^ca-/, "");

/**
 * Responsive display ad unit IDs (data-ad-slot), created in AdSense → Ads →
 * By ad unit as "BugSnaps tools - after tool" and "BugSnaps tools - in content".
 * Setting an env var to "off" hides that placement without a code change.
 */
export const ADSENSE_SLOTS = {
  /** Directly under a tool's result area. */
  afterTool: slot(process.env.NEXT_PUBLIC_ADSENSE_SLOT_AFTER_TOOL, "6257628334"),
  /** Lower on the page, before the FAQ or related links. */
  inContent: slot(process.env.NEXT_PUBLIC_ADSENSE_SLOT_IN_CONTENT, "8692219980"),
} as const;

export type AdSlotPlacement = keyof typeof ADSENSE_SLOTS;
