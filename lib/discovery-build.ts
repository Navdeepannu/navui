import { siteConfig } from "../config/site.ts";
import {
  resolveBlockDistribution,
  resolveIllustrationDistribution,
} from "../registry/block-distribution.ts";
import { registryCatalog } from "../registry/catalog.ts";
import type { RegistryCatalogEntry } from "../registry/types.ts";

export const absoluteUrl = (path: string) => new URL(path, siteConfig.url).href;

function buildPublicCatalog() {
  return (registryCatalog as readonly RegistryCatalogEntry[])
    .filter(
      (item) =>
        item.status === "published" &&
        !item.registry.unlisted &&
        !("designSystem" in item && item.designSystem !== "base") &&
        !("discovery" in item && item.discovery === "reference"),
    )
    .map((item) => {
      const block = "canonicalSlug" in item;
      const page = item.collection === "page";
      const illustration = item.collection === "illustration";
      const name = block ? item.canonicalRegistryName : item.registryName;
      const path = page
        ? `/pages/${item.category}/${item.slug}`
        : block
          ? `/blocks/${item.designSystem}/${item.category}${item.implementation === "independent" ? "" : `?implementation=${item.implementation}`}#${item.logicalId}`
          : `/${illustration ? "illustrations" : "components"}/${item.slug}`;
      const distribution = block
        ? resolveBlockDistribution(item)
        : illustration
          ? resolveIllustrationDistribution(item)
          : undefined;
      return {
        id: item.id,
        name,
        title: block ? item.canonicalTitle : item.title,
        description: item.description,
        category: item.category,
        collection: item.collection ?? "primitive",
        designSystem: "designSystem" in item ? item.designSystem : null,
        implementation:
          "implementation" in item
            ? item.implementation
            : illustration ||
                !item.registry.dependencies.some((dependency) =>
                  dependency.startsWith("@ui-sdk/"),
                )
              ? "independent"
              : "ui-sdk",
        tags: "tags" in item ? item.tags : [],
        access: "free",
        license: null,
        dependencies: distribution?.dependencies ?? item.registry.dependencies,
        registryDependencies:
          distribution?.item.registryDependencies ??
          item.registry.registryDependencies,
        props: "api" in item ? item.api : [],
        usage:
          "usageExample" in item
            ? item.usageExample
            : "usage" in item
              ? item.usage
              : "Install the registry item and customize its source for your application.",
        notes: "notes" in item ? item.notes : [],
        documentationUrl: absoluteUrl(path),
        markdownUrl: absoluteUrl(`/docs/${name}.md`),
        registryUrl: absoluteUrl(`/r/${name}.json`),
        previewUrl: absoluteUrl(
          page
            ? `/preview/pages/${item.designSystem}/${item.slug}`
            : block
              ? `/preview/${item.designSystem}/${item.slug}`
              : `/preview/${illustration ? "illustrations" : "components"}/${item.slug}`,
        ),
        install: `pnpm dlx shadcn@latest add @navui/${name}`,
      };
    });
}
let catalogCache: ReturnType<typeof buildPublicCatalog> | undefined;
export function getPublicCatalog() {
  return (catalogCache ??= buildPublicCatalog());
}
export type PublicCatalogItem = ReturnType<typeof getPublicCatalog>[number];
export function itemMarkdown(item: PublicCatalogItem) {
  return [
    `# ${item.title}`,
    item.description,
    `Documentation: ${item.documentationUrl}`,
    `Registry: ${item.registryUrl}`,
    `Preview: ${item.previewUrl}`,
    `Implementation: ${item.implementation}; collection: ${item.collection}; design system: ${item.designSystem ?? "shared"}.`,
    "## Installation",
    "```sh",
    item.install,
    "```",
    "## Usage",
    item.usage,
    "## Dependencies",
    [...item.dependencies, ...item.registryDependencies].join(", ") || "None",
    ...(item.props.length
      ? [
          "## API",
          ...item.props.map(
            (prop) =>
              `- ${prop.prop} (${prop.type}; default ${prop.default}): ${prop.description}`,
          ),
        ]
      : []),
    ...item.notes,
    "## Customization",
    "Preserve semantic theme tokens, responsive layout, accessible names, keyboard behavior and reduced-motion support. Retrieve the registry JSON for exact source and installation targets.",
    "## Access and licensing",
    "Publicly available. No repository-wide license is declared; confirm usage permissions with the author before redistribution.",
  ].join("\n\n");
}
