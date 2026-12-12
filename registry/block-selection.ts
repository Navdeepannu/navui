import type {
  BlockCatalogEntry,
  BlockCollection,
  BlockImplementation,
} from "./types";

export const collectionLabels = {
  marketing: "Marketing",
  product: "Product",
} satisfies Record<BlockCollection, string>;

export const implementationLabels = {
  shadcn: "shadcn/ui",
  "ui-sdk": "UI SDK",
} satisfies Record<Exclude<BlockImplementation, "independent">, string>;

export type BlockSelection = {
  collection?: BlockCollection;
  implementation?: Exclude<BlockImplementation, "independent">;
};

export function readBlockSelection(
  params: Record<string, string | string[] | undefined>,
): BlockSelection {
  const { collection, implementation } = params;
  return {
    collection:
      collection === "marketing" || collection === "product"
        ? collection
        : undefined,
    implementation:
      implementation === "shadcn" || implementation === "ui-sdk"
        ? implementation
        : undefined,
  };
}

export function blockHref(path: string, selection: BlockSelection) {
  const query = new URLSearchParams();
  if (selection.collection) query.set("collection", selection.collection);
  if (selection.implementation)
    query.set("implementation", selection.implementation);
  return query.size ? `${path}?${query}` : path;
}

export type BlockAvailability = Pick<
  BlockCatalogEntry,
  "concept" | "collection" | "implementation" | "status" | "category"
>;

export function selectBlocks<T extends BlockAvailability>(
  blocks: readonly T[],
  selection: BlockSelection,
) {
  const concepts = new Map<string, T>();
  for (const block of blocks) {
    if (block.status !== "published") continue;
    if (selection.collection && block.collection !== selection.collection)
      continue;
    if (
      selection.implementation &&
      block.implementation !== selection.implementation &&
      block.implementation !== "independent"
    )
      continue;
    const existing = concepts.get(block.concept);
    if (
      !existing ||
      (selection.implementation &&
        existing.implementation === "independent" &&
        block.implementation === selection.implementation)
    ) {
      concepts.set(block.concept, block);
    }
  }
  return [...concepts.values()];
}
