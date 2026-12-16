import type { ComponentType } from "react";

import type { DesignSystemId } from "@/config/design-systems";

import type { BlockCategoryId } from "@/registry/categories";
import type { BlockPreviewEstimate } from "@/components/blocks/block-preview-height";

import type { BlockSeries } from "./block-series.ts";

export type BlockStatus = "draft" | "published" | "archived";

export type RegistryFileType =
  | "registry:component"
  | "registry:ui"
  | "registry:lib"
  | "registry:hook"
  | "registry:file";

export type RegistryFile = {
  source: string;
  target: string;
  type: RegistryFileType;
  shared?: boolean;
  legacyOnly?: boolean;
};

export type BlockSourceFile = {
  target: string;
  code: string;
  highlightedCode: string;
};

export type BlockCollection = "marketing" | "product";
export type BlockImplementation = "shadcn" | "ui-sdk" | "independent";

export type BlockCatalogEntry = {
  concept: string;
  series: BlockSeries;
  seriesNumber: number;
  logicalId: string;
  previewEstimate?: Partial<BlockPreviewEstimate>;
  canonicalSlug: string;
  formerLogicalId?: string;
  formerCanonicalSlug?: string;
  canonicalTitle: string;
  canonicalRegistryName: string;
  collection: BlockCollection;
  implementation: BlockImplementation;
  id: `${DesignSystemId}/${string}`;
  registryName: string;
  designSystem: DesignSystemId;
  slug: string;
  title: string;
  description: string;
  category: BlockCategoryId;
  previousCategory?: BlockCategoryId;
  status: BlockStatus;
  registry: {
    type: "registry:block";
    fileLayout?: "flat";
    unlisted?: boolean;
    dependencies: readonly string[];
    registryDependencies: readonly string[];
    files: readonly [RegistryFile, ...RegistryFile[]];
  };
};

export type BlockDefinition = BlockCatalogEntry & {
  component: ComponentType;
};

export type GalleryPresentation = {
  size?: "compact" | "standard" | "wide" | "tall";
  columnSpan?: 1 | 2;
  rowSpan?: 1 | 2;
  align?: "center" | "start";
  background?: "background" | "muted";
};

export type ComponentCatalogEntry = {
  gallery?: GalleryPresentation;
  collection?: "custom";
  discovery?: "reference";
  builtWith?: readonly string[];
  id: `components/${string}`;
  registryName: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  status: BlockStatus;
  tags: readonly string[];
  usageExample: string;
  api: readonly {
    prop: string;
    type: string;
    default: string;
    description: string;
  }[];
  notes: readonly string[];
  preview: string;
  examples: readonly {
    id: string;
    title: string;
    description?: string;
    source: string;
    presentation?: "compact";
  }[];
  provenance?: { repository: string; commit: string; path: string };
  registry: {
    type: "registry:ui";
    unlisted?: boolean;
    dependencies: readonly string[];
    registryDependencies: readonly string[];
    files: readonly [RegistryFile, ...RegistryFile[]];
  };
};

export type IllustrationCatalogEntry = Pick<
  ComponentCatalogEntry,
  | "id"
  | "registryName"
  | "slug"
  | "title"
  | "description"
  | "category"
  | "status"
  | "registry"
> & {
  collection: "illustration";
  usage: string;
};

export type RegistryCatalogEntry =
  | BlockCatalogEntry
  | ComponentCatalogEntry
  | IllustrationCatalogEntry
  | PageCatalogEntry;

export type PageCatalogEntry = Omit<
  BlockCatalogEntry,
  "id" | "collection" | "category" | "previousCategory"
> & {
  id: `pages/${DesignSystemId}/${string}`;
  collection: "page";
  category: import("./page-categories").PageCategoryId;
  previousCategory?: never;
  legacyRegistryNames?: readonly string[];
};
