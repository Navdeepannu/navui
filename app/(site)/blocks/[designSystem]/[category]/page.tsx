import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";

import {
  designSystemIds,
  getDesignSystem,
  isDesignSystemId,
} from "@/config/design-systems";
import { pageMetadata } from "@/lib/seo";

import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  getBlocksByCategory,
  getBlocksByDesignSystem,
} from "@/registry/blocks";
import { readBlockSelection } from "@/registry/block-selection";
import {
  blockCategories,
  getBlockCategory,
  isBlockCategoryId,
} from "@/registry/categories";
import { BlockListingHeading } from "@/components/blocks/block-listing-heading";
import { BlockShowcase } from "@/components/blocks/block-showcase";
import { MovedBlockAnchors } from "@/components/blocks/moved-block-anchors";
import { DesignSystemRoot } from "@/components/design-system-root";
import { PageData } from "@/components/seo/page-data";

type BlockCategoryPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
  params: Promise<{
    designSystem: string;
    category: string;
  }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return designSystemIds.flatMap((designSystem) =>
    blockCategories.map((category) => ({
      designSystem,
      category: category.id,
    })),
  );
}

async function generatePageMetadata({
  params,
}: BlockCategoryPageProps): Promise<Metadata> {
  const { designSystem: designSystemParam, category: categoryParam } =
    await params;

  if (
    !isDesignSystemId(designSystemParam) ||
    !isBlockCategoryId(categoryParam)
  ) {
    return {};
  }

  const system = getDesignSystem(designSystemParam);
  const category = getBlockCategory(categoryParam);

  if (!system || !category) return {};

  return {
    title: `${category.name} — ${system.name} Blocks`,
    description: `${category.description} Browse the ${system.name} collection.`,
  };
}

export default async function BlockCategoryPage({
  params,
  searchParams,
}: BlockCategoryPageProps) {
  const { designSystem: designSystemParam, category: categoryParam } =
    await params;

  if (categoryParam === "customer-story" && designSystemParam === "base")
    permanentRedirect("/pages/customer-stories");

  if (
    !isDesignSystemId(designSystemParam) ||
    !isBlockCategoryId(categoryParam)
  ) {
    notFound();
  }

  const system = getDesignSystem(designSystemParam);
  const category = getBlockCategory(categoryParam);

  if (!system || !category) notFound();

  const selection = readBlockSelection(await searchParams);
  const blocks = getBlocksByCategory(system.id, category.id, {
    collection: selection.collection,
  });
  const movedBlockAnchors = Object.fromEntries(
    getBlocksByDesignSystem(system.id)
      .filter((block) => block.previousCategory === category.id)
      .map((block) => [
        block.slug,
        `/blocks/${system.id}/${block.category}#${block.logicalId}`,
      ]),
  );
  const seoParams = await params;
  return (
    <>
      <PageData
        path={`/blocks/${seoParams.designSystem}/${seoParams.category}`}
        title="NavUI library"
      />
      <DesignSystemRoot
        designSystem={system.id}
        className="flex min-h-0 flex-1 flex-col"
      >
        {Object.keys(movedBlockAnchors).length > 0 && (
          <MovedBlockAnchors destinations={movedBlockAnchors} />
        )}
        <div className="w-full min-w-0">
          <BlockListingHeading
            systemName={system.name}
            selection={selection}
            category={category}
          />

          {blocks.length > 0 ? (
            <div className="flex flex-col gap-12 sm:gap-16">
              {blocks.map((block) => {
                return (
                  <BlockShowcase
                    key={block.concept}
                    block={block}
                    selection={selection}
                  />
                );
              })}
            </div>
          ) : (
            <Empty className="mt-8 min-h-72 border sm:mt-10">
              <EmptyHeader>
                <EmptyTitle>No {category.name.toLowerCase()} yet</EmptyTitle>
                <EmptyDescription>
                  {system.id === "pro"
                    ? system.description
                    : "Return to Blocks to choose another collection."}
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
        </div>
      </DesignSystemRoot>
    </>
  );
}

export async function generateMetadata(
  props: Parameters<typeof generatePageMetadata>[0],
): Promise<Metadata> {
  const params = await props.params;
  const original = await generatePageMetadata(props);
  const path = `/blocks/${params.designSystem}/${params.category}`;
  return {
    ...original,
    ...pageMetadata(
      path,
      typeof original.title === "string" ? original.title : "NavUI",
      original.description ?? undefined,
    ),
    ...(path.includes("/pro")
      ? { robots: { index: false, follow: true } }
      : {}),
  };
}
