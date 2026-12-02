import { ADSENSE_PUBLISHER_ID } from "@/lib/adsense";

export const dynamic = "force-static";

/** Authorized Digital Sellers: Google AdSense is the only seller of this site's ad space. */
export function GET() {
  return new Response(`google.com, ${ADSENSE_PUBLISHER_ID}, DIRECT, f08c47fec0942fa0\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
