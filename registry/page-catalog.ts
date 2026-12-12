import type { PageCategoryId } from "./page-categories.ts";
import type { PageCatalogEntry, RegistryFile } from "./types.ts";

function definePage(
  slug: string,
  title: string,
  category: PageCategoryId,
  description: string,
  supportingFiles: RegistryFile[] = [],
): PageCatalogEntry {
  return {
    id: `pages/base/${slug}`,
    slug,
    concept: slug,
    logicalId: slug,
    canonicalSlug: slug,
    title,
    canonicalTitle: title,
    registryName: `base-page-${slug}`,
    canonicalRegistryName: `base-page-${slug}`,
    designSystem: "base",
    collection: "page",
    category,
    implementation:
      category === "customer-stories" || category === "privacy-policy"
        ? "independent"
        : "shadcn",
    series: "one",
    seriesNumber: 1,
    status: "published",
    description,
    registry: {
      type: "registry:block",
      dependencies: [],
      registryDependencies: [],
      files: [
        {
          source: `registry/pages/base/${category}/${slug}.tsx`,
          target: `@components/pages/${slug}.tsx`,
          type: "registry:component",
        },
        ...supportingFiles,
      ],
    },
  };
}

export const pageCatalog: readonly PageCatalogEntry[] = [
  {
    ...definePage(
      "customer-story-one",
      "Customer Story One",
      "customer-stories",
      "An editorial customer story with company context, adoption metrics and linked chapters.",
    ),
    legacyRegistryNames: [
      "base-customer-story-one",
      "base-customer-story-two",
      "base-release-handoff-story",
    ],
  },
  definePage(
    "customers-one",
    "Customers One",
    "customers",
    "Featured customer stories and a compact, configurable customer directory.",
  ),
  definePage(
    "security-one",
    "Security One",
    "security",
    "A complete security overview with evidence, access management and privacy sections.",
    [
      {
        source: "registry/blocks/base/security/security-one/security-one.tsx",
        target: "@components/blocks/security-one.tsx",
        type: "registry:component",
        shared: true,
      },
    ],
  ),
  definePage(
    "legal-one",
    "Legal One",
    "privacy-policy",
    "A reusable legal document with native anchor navigation and configurable editorial content.",
  ),
];
