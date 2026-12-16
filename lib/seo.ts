import type { Metadata } from "next";

import { siteConfig } from "../config/site";
import { absoluteUrl, getPublicCatalog } from "./discovery";

export function pageMetadata(
  path: string,
  title: string,
  description: string = siteConfig.description,
): Metadata {
  const canonical = absoluteUrl(path.split("#")[0]);
  const item = getPublicCatalog().find(
    (item) => item.documentationUrl === canonical,
  );
  return {
    title: title.replace(/ · NavUI$/, ""),
    description,
    alternates: {
      canonical,
      types: item
        ? { "text/markdown": item.markdownUrl }
        : { "text/plain": absoluteUrl("/llms.txt") },
    },
    openGraph: {
      type: "website",
      title,
      description,
      url: canonical,
      siteName: siteConfig.name,
      images: [
        { url: "/assets/components.png", alt: "NavUI component library" },
      ],
    },
    twitter: {
      card: "summary_large_image",
      images: ["/assets/components.png"],
      title,
      description,
    },
  };
}
