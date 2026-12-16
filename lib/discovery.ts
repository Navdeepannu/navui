import { siteConfig } from "../config/site.ts";
import catalog from "../public/catalog.json" with { type: "json" };

export const absoluteUrl = (path: string) => new URL(path, siteConfig.url).href;
export function getPublicCatalog() {
  return catalog.items;
}
export type PublicCatalogItem = ReturnType<typeof getPublicCatalog>[number];
export function searchCatalog(query: URLSearchParams) {
  const term = (query.get("q") ?? "").trim().toLowerCase().slice(0, 200);
  return getPublicCatalog().filter((item) => {
    for (const key of [
      "category",
      "collection",
      "designSystem",
      "implementation",
      "access",
    ] as const) {
      if (query.has(key) && item[key] !== query.get(key)) return false;
    }
    if (query.has("tag") && !item.tags.some((tag) => tag === query.get("tag")))
      return false;
    return (
      !term ||
      [item.name, item.title, item.description, item.usage, ...item.tags]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  });
}
