import type { DesignSystemId } from "@/config/design-systems";
import { blockImplementations, componentCatalog, isCustomComponent, isDiscoverableComponent } from "@/registry/catalog";
import { selectBlocks } from "@/registry/block-selection";
import { blockCategories } from "@/registry/categories";
import type { LibraryNavigationData } from "./library-navigation";

export function getLibraryNavigation(
  section: "components" | "blocks",
  designSystem: DesignSystemId = "base",
): LibraryNavigationData {
  if (section === "components") {
    return {
      title: "Components",
      items: componentCatalog.filter((item) => isDiscoverableComponent(item) && isCustomComponent(item)).map((item) => ({ title: item.title, href: `/components/${item.slug}` })),
      groups: [
        { title: "Primitives", activePaths: componentCatalog.filter((item) => item.status === "published" && !isCustomComponent(item)).map((item) => `/components/${item.slug}`), items: componentCatalog.filter((item) => isDiscoverableComponent(item) && !isCustomComponent(item)).map((item) => ({ title: item.title, href: `/components/${item.slug}` })) },
      ],
      overview: { title: "All components", href: "/components" },
    };
  }
  const blocks = blockImplementations
    .filter(block => block.designSystem === designSystem && block.status === "published")
    .map(({ category, collection, concept, implementation, status }) => ({ category, collection, concept, implementation, status }));
  const published = selectBlocks(blocks, {});
  const categories = blockCategories.map(item => ({
    title: item.name,
    category: item.id,
    href: `/blocks/${designSystem}/${item.id}`,
    count: published.filter(block => block.category === item.id).length,
  }));
  return {
    title: "Categories",
    blocks,
    items: [
      { title: "All categories", href: `/blocks/${designSystem}` },
      ...categories.filter(item => item.count > 0),
    ],
  };
}
