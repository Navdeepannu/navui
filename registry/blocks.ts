import type { DesignSystemId } from "@/config/design-systems";

import { selectBlocks, type BlockSelection } from "@/registry/block-selection";
import { getBlockSlugs } from "@/registry/block-series";
import { blockCategories, type BlockCategoryId } from "@/registry/categories";
import { blockDefinitions } from "@/registry/items";

export const publishedBlocks = blockDefinitions.filter(
  (block) => block.status === "published",
);

export function getBlocksByDesignSystem(designSystem: DesignSystemId) {
  return publishedBlocks.filter((block) => block.designSystem === designSystem);
}

export function getBlocksByCategory(
  designSystem: DesignSystemId,
  category: BlockCategoryId,
  selection: BlockSelection = {},
) {
  return selectBlocks(
    getBlocksByDesignSystem(designSystem).filter(
      (block) => block.category === category,
    ),
    selection,
  ).sort((first, second) => first.seriesNumber - second.seriesNumber);
}

export function getBlockCategorySummaries(
  designSystem: DesignSystemId,
  selection: BlockSelection = {},
) {
  const blocks = selectBlocks(getBlocksByDesignSystem(designSystem), selection);

  return blockCategories
    .filter(
      (category) => !["customer-story", "newsletter"].includes(category.id),
    )
    .map((category) => {
      const categoryBlocks = blocks.filter(
        (block) => block.category === category.id,
      );

      return {
        ...category,
        count: categoryBlocks.length,
        previewBlock:
          categoryBlocks.find(
            (block) => block.concept === category.thumbnail,
          ) ?? categoryBlocks[0],
      };
    });
}

export function getBlockDefinition(designSystem: DesignSystemId, slug: string) {
  return publishedBlocks.find(
    (block) =>
      block.designSystem === designSystem &&
      getBlockSlugs(block).includes(slug),
  );
}
