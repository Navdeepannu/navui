import type { MetadataRoute } from "next";

import { agentGuides } from "@/lib/agent-docs";
import { absoluteUrl, getPublicCatalog } from "@/lib/discovery";

import { illustrationCategories } from "@/registry/illustration-categories";

export default function sitemap(): MetadataRoute.Sitemap {
  const items = getPublicCatalog();
  const paths = new Set([
    "/",
    "/components",
    "/blocks/base",
    "/illustrations",
    "/pages",
    "/brand",
    "/design-system",
    ...agentGuides.map((guide) => `/docs/${guide.slug}`),
    ...illustrationCategories.map(
      (category) => `/illustrations/${category.id}`,
    ),
    ...items.map((item) => new URL(item.documentationUrl).pathname),
    ...items
      .filter((item) => item.collection === "page")
      .map((item) => `/pages/${item.category}`),
  ]);
  return [...paths].sort().map((path) => ({ url: absoluteUrl(path) }));
}
