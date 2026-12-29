import { notFound } from "next/navigation";
import { LocalProductVideo } from "@/components/site/local-product-video";
import { ToolFilms } from "@/components/site/tool-films";
import { Breadcrumbs, SiteShell } from "@/components/site/page-parts";
import { PRODUCT_VIDEOS, type ProductVideoId } from "@/lib/product-videos";
import { pageMetadata } from "@/lib/site";
import type { FilmGroupId } from "@/lib/tool-films";

const productPaths: Record<ProductVideoId, string> = {
  mypentest: "/mypentest",
  phishlens: "/phishing-detector",
  endpointradar: "/endpointradar",
  myrecon: "/myrecon",
};

const shortFilms: Record<ProductVideoId, { group: FilmGroupId; title: string }[]> = {
  mypentest: [{ group: "mypentest", title: "More about MyPentest, in short." }],
  phishlens: [{ group: "phishlens", title: "More about PhishLens, in short." }],
  endpointradar: [{ group: "endpointradar", title: "More about EndpointRadar, in short." }],
  myrecon: [
    { group: "myosint", title: "More about MyOSINT, in short." },
    { group: "myrecon-app", title: "More about the Android app, in short." },
  ],
};

function videoFor(product: string) {
  return Object.hasOwn(PRODUCT_VIDEOS, product) ? PRODUCT_VIDEOS[product as ProductVideoId] : undefined;
}

export function generateStaticParams() {
  return Object.keys(PRODUCT_VIDEOS).map((product) => ({ product }));
}

export async function generateMetadata({ params }: { params: Promise<{ product: string }> }) {
  const video = videoFor((await params).product);
  if (!video) return {};
  return pageMetadata({ title: video.title, description: video.description, path: `/watch/${video.id}`, image: { url: video.poster, alt: video.title } });
}

export default async function WatchProductVideo({ params }: { params: Promise<{ product: string }> }) {
  const video = videoFor((await params).product);
  if (!video) notFound();
  return <SiteShell>
    <div className="mx-auto max-w-4xl px-6 pb-20 pt-28 sm:pt-32">
      <Breadcrumbs items={[{ name: video.productName, path: productPaths[video.id] }, { name: "Video", path: `/watch/${video.id}` }]} />
      <h1 className="mb-5 mt-6 text-3xl font-semibold sm:text-4xl">{video.title}</h1>
      {(video.id === "phishlens" || video.id === "endpointradar") && (
        <p data-ai-summary="lead" className="mb-6 max-w-2xl leading-relaxed text-muted">{video.description}</p>
      )}
      <LocalProductVideo productId={video.id} showWatchLink={false} />
      <a href={productPaths[video.id]} className="mt-8 inline-block text-accent hover:underline">Explore {video.productName} →</a>
    </div>
    {shortFilms[video.id].map(({ group, title }) => <ToolFilms key={group} group={group} title={title} lead="Each film is about 30 seconds long." placement="watch_product" className="border-t border-white/[0.06]" />)}
  </SiteShell>;
}
