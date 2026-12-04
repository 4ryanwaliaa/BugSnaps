import { notFound } from "next/navigation";
import { LocalProductVideo } from "@/components/site/local-product-video";
import { Breadcrumbs, SiteShell } from "@/components/site/page-parts";
import { PRODUCT_VIDEOS, type ProductVideoId } from "@/lib/product-videos";
import { pageMetadata } from "@/lib/site";

const productPaths: Record<ProductVideoId, string> = {
  mypentest: "/mypentest",
  phishlens: "/phishing-detector",
  endpointradar: "/endpointradar",
  myrecon: "/myrecon",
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
      <LocalProductVideo productId={video.id} showWatchLink={false} />
      <a href={productPaths[video.id]} className="mt-8 inline-block text-accent hover:underline">Explore {video.productName} →</a>
    </div>
  </SiteShell>;
}
