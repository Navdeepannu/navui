import type { DesignSystemId } from "@/config/design-systems";

import { selectBlocks } from "@/registry/block-selection";
import {
  blockImplementations,
  componentCatalog,
  isCustomComponent,
  isDiscoverableComponent,
} from "@/registry/catalog";
import { blockCategories } from "@/registry/categories";
import { illustrationCatalog } from "@/registry/illustration-catalog";
import { pageCatalog } from "@/registry/page-catalog";
import { pageCategories } from "@/registry/page-categories";

import type { LibraryNavigationData } from "./library-navigation";

export function getLibraryNavigation(
  section: "components" | "blocks" | "pages" | "illustrations",
  designSystem: DesignSystemId = "base",
): LibraryNavigationData {
  if (section === "pages") {
    return {
      title: "Pages",
      items: [{ title: "All pages", href: "/pages" }],
      groups: [...new Set(pageCategories.map((item) => item.group))].map(
        (group) => ({
          title: group,
          items: pageCategories
            .filter((item) => item.group === group)
            .flatMap((category) => {
              const count = pageCatalog.filter(
                (item) =>
                  item.category === category.id && item.status === "published",
              ).length;
              return [
                {
                  title: `${category.name} (${count})`,
                  href: `/pages/${category.id}`,
                },
                ...pageCatalog
                  .filter(
                    (item) =>
                      item.category === category.id &&
                      item.status === "published",
                  )
                  .map((item) => ({
                    title: item.title,
                    href: `/pages/${item.category}/${item.slug}`,
                  })),
              ];
            }),
          activePaths: pageCatalog
            .filter((item) =>
              pageCategories.some(
                (category) =>
                  category.id === item.category && category.group === group,
              ),
            )
            .map((item) => `/pages/${item.category}/${item.slug}`)
            .concat(
              pageCategories
                .filter((item) => item.group === group)
                .map((item) => `/pages/${item.id}`),
            ),
        }),
      ),
    };
  }
  if (section === "illustrations") {
    return {
      title: "Illustrations",
      items: [{ title: "All illustrations", href: "/illustrations" }],
      groups: [
        ...new Set(illustrationCatalog.map((item) => item.category)),
      ].map((category) => ({
        title: category,
        activePaths: illustrationCatalog
          .filter((item) => item.category === category)
          .map((item) => `/illustrations/${item.slug}`),
        items: [
          {
            title: `All ${category.toLowerCase()}`,
            href: `/illustrations#${category.toLowerCase().replaceAll(" ", "-")}`,
          },
          ...illustrationCatalog
            .filter(
              (item) =>
                item.category === category && item.status === "published",
            )
            .map((item) => ({
              title: item.title,
              href: `/illustrations/${item.slug}`,
            })),
        ],
      })),
    };
  }
  if (section === "components") {
    return {
      title: "Components",
      items: componentCatalog
        .filter(
          (item) => isDiscoverableComponent(item) && isCustomComponent(item),
        )
        .map((item) => ({
          title: item.title,
          href: `/components/${item.slug}`,
        })),
      groups: [
        {
          title: "Primitives",
          activePaths: componentCatalog
            .filter(
              (item) => item.status === "published" && !isCustomComponent(item),
            )
            .map((item) => `/components/${item.slug}`),
          items: componentCatalog
            .filter(
              (item) =>
                isDiscoverableComponent(item) && !isCustomComponent(item),
            )
            .map((item) => ({
              title: item.title,
              href: `/components/${item.slug}`,
            })),
        },
      ],
      overview: { title: "All components", href: "/components" },
    };
  }
  const blocks = blockImplementations
    .filter(
      (block) =>
        block.designSystem === designSystem && block.status === "published",
    )
    .map(({ category, collection, concept, implementation, status }) => ({
      category,
      collection,
      concept,
      implementation,
      status,
    }));
  const published = selectBlocks(blocks, {});
  const categories = blockCategories
    .filter((item) => !["customer-story", "newsletter"].includes(item.id))
    .map((item) => ({
      title: item.name,
      category: item.id,
      href: `/blocks/${designSystem}/${item.id}`,
      count: published.filter((block) => block.category === item.id).length,
    }));
  return {
    title: "Categories",
    blocks,
    items: [
      { title: "All categories", href: `/blocks/${designSystem}` },
      ...categories.filter((item) => item.count > 0),
    ],
  };
}
