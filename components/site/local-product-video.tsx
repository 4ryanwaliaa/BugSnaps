import { JsonLd } from "@/components/site/page-parts";
import { getProductVideo, type ProductVideoId } from "@/lib/product-videos";
import { videoObjectJsonLd } from "@/lib/site";
import { cn } from "@/lib/utils";

export interface LocalProductVideoProps {
  productId: ProductVideoId;
  title?: string;
  className?: string;
  includeSchema?: boolean;
  showWatchLink?: boolean;
}

export function LocalProductVideo({
  productId,
  title,
  className,
  includeSchema = true,
  showWatchLink = true,
}: LocalProductVideoProps) {
  const asset = getProductVideo(productId);
  const eyebrowLabel = title ?? `See ${asset.productName} in action`;
  const videoTitle = title ?? asset.title;
  const containerClass =
    asset.aspectRatio === "9:16"
      ? "mx-auto aspect-[9/16] w-full max-w-[340px] overflow-hidden rounded-2xl border border-white/10 bg-black"
      : "aspect-video w-full overflow-hidden rounded-2xl border border-white/10 bg-black";

  return (
    <div className={cn("relative w-full", className)}>
      {includeSchema ? (
        <JsonLd
          data={videoObjectJsonLd({
            name: videoTitle,
            description: asset.description,
            thumbnailUrl: asset.poster,
            uploadDate: asset.uploadDate,
            duration: asset.durationIso,
            contentUrl: asset.src,
          })}
        />
      ) : null}
      <p className="mb-4 font-mono text-xs uppercase tracking-wider text-accent">
        {eyebrowLabel}
      </p>
      <div className={containerClass}>
        <video
          controls
          preload="metadata"
          playsInline
          poster={asset.poster}
          aria-label={videoTitle}
          className="h-full w-full object-contain"
        >
          <source src={asset.src} type="video/mp4" />
          {asset.captionsSrc ? (
            <track
              kind="captions"
              src={asset.captionsSrc}
              srcLang="en"
              label="English"
              default
            />
          ) : null}
          Your browser does not support HTML5 video.{" "}
          <a href={asset.src} className="text-accent underline">
            Download the {asset.productName} video
          </a>
          .
        </video>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted">
        {asset.description}
      </p>
      {showWatchLink ? <a href={`/watch/${productId}`} className="mt-3 inline-block text-sm text-accent hover:underline">Watch the {asset.productName} video on its own page</a> : null}
    </div>
  );
}
