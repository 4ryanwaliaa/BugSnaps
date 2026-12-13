export type ProductVideoId = "mypentest" | "phishlens" | "endpointradar" | "myrecon";

export type ProductVideoAspectRatio = "16:9" | "9:16";

export interface ProductVideoAsset {
  id: ProductVideoId;
  productName: string;
  src: string;
  poster: string;
  captionsSrc?: string;
  title: string;
  description: string;
  durationIso: string;
  uploadDate: string;
  aspectRatio: ProductVideoAspectRatio;
}

export const PRODUCT_VIDEOS: Record<ProductVideoId, ProductVideoAsset> = {
  mypentest: {
    id: "mypentest",
    productName: "MyPentest",
    src: "/videos/mypentest/mypentest-explainer.mp4",
    poster: "/videos/mypentest/mypentest-poster.jpg",
    captionsSrc: "/videos/mypentest/mypentest-captions.vtt",
    title: "MyPentest: Automated Web Application Penetration Testing",
    description:
      "60-second overview of MyPentest: verify DNS ownership, run 56 web and API security checks, and export CVSS-scored evidence reports.",
    durationIso: "PT1M",
    uploadDate: "2026-10-08T00:00:00+05:30",
    aspectRatio: "16:9",
  },
  phishlens: {
    id: "phishlens",
    productName: "PhishLens",
    src: "/videos/phishlens/phishlens-demo.mp4",
    poster: "/videos/phishlens/phishlens-poster.jpg",
    captionsSrc: "/videos/phishlens/phishlens-captions.vtt",
    title: "PhishLens: Inspect Suspicious Links Before You Click",
    description:
      "42-second walkthrough of PhishLens: inspect suspicious URLs locally in your browser without visiting them, and export evidence reports.",
    durationIso: "PT42S",
    uploadDate: "2026-10-29T00:00:00+05:30",
    aspectRatio: "16:9",
  },
  endpointradar: {
    id: "endpointradar",
    productName: "EndpointRadar",
    src: "/videos/endpointradar/endpointradar-demo.mp4",
    poster: "/videos/endpointradar/endpointradar-poster.jpg",
    captionsSrc: "/videos/endpointradar/endpointradar-captions.vtt",
    title: "EndpointRadar: Windows EDR & Posture Scanner Demo",
    description:
      "43-second overview of EndpointRadar: run local or WinRM Windows checks, review antivirus and firewall posture, and prioritize fixes.",
    durationIso: "PT43S",
    uploadDate: "2026-10-29T00:00:00+05:30",
    aspectRatio: "16:9",
  },
  myrecon: {
    id: "myrecon",
    productName: "MyRecon",
    src: "/videos/myrecon/myrecon-demo.mp4",
    poster: "/videos/myrecon/myrecon-poster.jpg",
    captionsSrc: "/videos/myrecon/myrecon-captions.vtt",
    title: "MyRecon: Digital Footprint & OSINT Research Demo",
    description:
      "43-second introduction to MyRecon: research public username leads, check email breach exposure, and map digital footprint context.",
    durationIso: "PT43S",
    uploadDate: "2026-10-29T00:00:00+05:30",
    aspectRatio: "9:16",
  },
};

export function getProductVideo(productId: ProductVideoId): ProductVideoAsset {
  return PRODUCT_VIDEOS[productId];
}
