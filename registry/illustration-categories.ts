import {
  illustrationCatalog,
  type IllustrationSlug,
} from "./illustration-catalog";

export const illustrationCategories = [
  {
    id: "ai",
    name: "AI",
    description:
      "Context, retrieval, generation and agent workflows for product stories.",
    preview: "ai-context-window",
  },
  {
    id: "connectivity",
    name: "Connectivity",
    description:
      "Connections, integrations and the products that work together.",
    preview: "connection-knot",
  },
  {
    id: "data-visualizations",
    name: "Data visualizations",
    description:
      "Purposeful graphics for activity, availability and performance.",
    preview: "radial-gauge",
  },
  {
    id: "interface-illustrations",
    name: "Interface illustrations",
    description: "Product workflows and compositions with interactive details.",
    preview: "release-workflow",
  },
  {
    id: "geography",
    name: "Geography",
    description:
      "Maps and globes for places, networks and a wider perspective.",
    preview: "globe",
  },
  {
    id: "abstract",
    name: "Abstract",
    description: "Responsive geometry, texture and motion for product stories.",
    preview: "layer-stack",
  },
] as const satisfies readonly {
  id: string;
  name: string;
  description: string;
  preview: IllustrationSlug;
}[];

export type IllustrationCategory = (typeof illustrationCategories)[number];

export function getIllustrationCategory(slug: string) {
  return illustrationCategories.find((category) => category.id === slug);
}

export function getCategoryIllustrations(category: IllustrationCategory) {
  return illustrationCatalog.filter(
    (item) => item.status === "published" && item.category === category.name,
  );
}
