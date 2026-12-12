import { notFound } from "next/navigation";

import { isDesignSystemId } from "@/config/design-systems";

import { getBlockDefinition, publishedBlocks } from "@/registry/blocks";
import { getBlockSlugs } from "@/registry/block-series";
import { blockCategories } from "@/registry/categories";
import { DesignSystemRoot } from "@/components/design-system-root";

export const dynamicParams = false;

export function generateStaticParams() {
  return publishedBlocks
    .filter((block) =>
      blockCategories.some((category) => category.thumbnail === block.slug),
    )
    .flatMap((block) =>
      getBlockSlugs(block).flatMap((slug) =>
        ["light", "dark"].map((theme) => ({
          designSystem: block.designSystem,
          slug,
          theme,
        })),
      ),
    );
}

export default async function ThumbnailPage({
  params,
}: {
  params: Promise<{ designSystem: string; slug: string; theme: string }>;
}) {
  const { designSystem, slug, theme } = await params;
  if (
    !isDesignSystemId(designSystem) ||
    (theme !== "light" && theme !== "dark")
  )
    notFound();
  const block = getBlockDefinition(designSystem, slug);
  if (
    !block ||
    !blockCategories.some((category) => category.thumbnail === block.slug)
  )
    notFound();
  const Block = block.component;
  return (
    <DesignSystemRoot
      designSystem={designSystem}
      data-block-thumbnail=""
      data-natural-size=""
      data-category={block.category}
      className={theme}
    >
      <Block />
    </DesignSystemRoot>
  );
}
