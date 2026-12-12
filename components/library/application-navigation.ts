import {
  homeNavigation,
  primaryNavigation,
  resourceNavigation,
} from "@/config/site";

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
import { brandAssets } from "@/components/site/brand-asset-data";

import type { SearchDestination, SearchGroup } from "./command-search";
import type {
  LibraryNavigationData,
  LibraryNavigationItem,
} from "./library-navigation";
import { getLibraryNavigation } from "./library-navigation-data";

export type { SearchGroup } from "./command-search";

export function getApplicationNavigation() {
  return {
    components: getLibraryNavigation("components"),
    blocks: getLibraryNavigation("blocks"),
    proBlocks: getLibraryNavigation("blocks", "pro"),
    illustrations: getLibraryNavigation("illustrations"),
    pages: getLibraryNavigation("pages"),
    foundations: {
      title: "Foundations",
      items: [
        {
          title: "Semantic color",
          href: "/design-system#colors",
          aliases: ["colors", "colours", "palette", "themes"],
        },
        {
          title: "Typography",
          href: "/design-system#typography",
          aliases: ["fonts", "typeface", "Geist"],
        },
        {
          title: "Geometry",
          href: "/design-system#geometry",
          aliases: ["spacing", "sizing", "radius"],
        },
        {
          title: "Motion",
          href: "/design-system#motion",
          aliases: ["animation", "reduced motion"],
        },
        {
          title: "Composition",
          href: "/design-system#composition",
          aliases: ["documentation", "guides", "patterns"],
        },
        ...resourceNavigation.filter((item) => item.href !== "/design-system"),
      ],
    } satisfies LibraryNavigationData,
  };
}

export type ApplicationNavigation = ReturnType<typeof getApplicationNavigation>;
function aliases(title: string, ...terms: string[]) {
  const acronym = title
    .split(/\s+/)
    .map((word) => word[0])
    .join("");
  return [...terms, ...(acronym.length > 1 ? [acronym] : [])];
}

export function getApplicationSearch(): SearchGroup[] {
  const foundation: LibraryNavigationItem[] =
    getApplicationNavigation().foundations.items.filter((item) =>
      item.href.includes("#"),
    );
  const components: SearchDestination[] = componentCatalog
    .filter(isDiscoverableComponent)
    .map((item) => ({
      title: item.title,
      href: `/components/${item.slug}`,
      kind: isCustomComponent(item) ? "creative" : "primitive",
      category: isCustomComponent(item)
        ? "Creative component"
        : "Primitive component",
      description: item.description,
      aliases: aliases(
        item.title,
        item.slug,
        item.registryName,
        ...item.tags,
        "documentation",
        "docs",
        "api",
        "installation",
      ),
    }));
  const blocks: SearchDestination[] = selectBlocks(
    blockImplementations.filter((item) => item.category !== "newsletter"),
    {},
  ).map((item) => ({
    title: item.canonicalTitle,
    href: `/blocks/${item.designSystem}/${item.category}#${item.logicalId}`,
    kind: "block",
    category: `${item.collection === "marketing" ? "Marketing" : "Product"} block · ${blockCategories.find((category) => category.id === item.category)?.name ?? item.category}`,
    description: item.description,
    aliases: aliases(
      item.canonicalTitle,
      item.slug,
      item.logicalId,
      item.registryName,
      item.designSystem,
      "documentation",
      "installation",
    ),
  }));
  return [
    {
      title: "Explore",
      items: [homeNavigation, ...primaryNavigation, ...resourceNavigation].map(
        (item) => ({
          ...item,
          kind: "navigation",
          category: "Navigation",
          aliases:
            item.href === "/"
              ? ["home", "homepage", "overview"]
              : [item.href.slice(1)],
        }),
      ),
    },
    { title: "Components", items: components },
    { title: "Blocks", items: blocks },
    {
      title: "Illustrations",
      items: illustrationCatalog
        .filter((item) => item.status === "published")
        .map((item) => ({
          title: item.title,
          href: `/illustrations/${item.slug}`,
          kind: "illustration",
          category: `Illustration · ${item.category}`,
          description: item.description,
          aliases: aliases(
            item.title,
            item.slug,
            "svg",
            "graphics",
            "documentation",
            "installation",
          ),
        })),
    },
    {
      title: "Pages",
      items: pageCatalog
        .filter((item) => item.status === "published")
        .map((item) => ({
          title: item.title,
          href: `/pages/${item.category}/${item.slug}${item.designSystem === "pro" ? "?designSystem=pro" : ""}`,
          kind: "page",
          category: `Page · ${pageCategories.find((category) => category.id === item.category)?.name ?? item.category}`,
          description: item.description,
          aliases: aliases(
            item.title,
            item.slug,
            item.category,
            item.designSystem,
            "website",
            "template",
            "documentation",
            "installation",
          ),
        })),
    },
    {
      title: "Foundations",
      items: foundation.map((item) => ({
        ...item,
        kind: "foundation",
        category: "Design system",
        aliases: [
          "foundation",
          "documentation",
          "design tokens",
          item.href.split("#")[1],
          ...(item.aliases ?? []),
        ],
      })),
    },
    {
      title: "Brand assets",
      items: Object.values(brandAssets).map((asset) => ({
        title: asset.title,
        href: `/brand#${asset.id}`,
        kind: "brand",
        category: "Brand asset",
        description: `Download the NavUI ${asset.title.toLowerCase()} as SVG.`,
        aliases: [
          asset.variant,
          asset.filename,
          "brand",
          "branding",
          "identity",
          "svg",
          "download",
        ],
      })),
    },
  ];
}
