import Link from "next/link";
import type { ComponentProps } from "react";
import { needsFullPageLoad } from "@/lib/document-routes";

// Public content is already server rendered. Avoid prefetching every card and
// footer link while readers (and rendering crawlers) scroll large directories.
// Click navigation still uses Next.js normally; its RSC cache keys stay intact.
// Sign-in and checkout pages are the exception: they need their own document.
export default function ContentLink(props: ComponentProps<typeof Link>) {
  if (typeof props.href === "string" && needsFullPageLoad(props.href)) {
    const { href, prefetch: _prefetch, replace: _replace, scroll: _scroll, ...rest } = props;
    return <a href={href as string} {...rest} />;
  }
  return <Link {...props} prefetch={false} />;
}
