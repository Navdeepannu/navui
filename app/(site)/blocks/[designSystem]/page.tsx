import type { Metadata } from "next";
import { notFound } from "next/navigation";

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
import { getBlockCategorySummaries } from "@/registry/blocks";
import { getBlockPreviewEstimate } from "@/registry/block-preview-estimates";
import { blockHref, readBlockSelection } from "@/registry/block-selection";
import { BlockCategoryCard } from "@/components/blocks/block-category-card";
import { BlockCategoryGrid } from "@/components/blocks/block-category-grid";
import { BlockListingHeading } from "@/components/blocks/block-listing-heading";
import { DesignSystemRoot } from "@/components/design-system-root";
import { PageData } from "@/components/seo/page-data";

type DesignSystemPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
  params: Promise<{ designSystem: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return designSystemIds.map((designSystem) => ({ designSystem }));
}

async function generatePageMetadata({
  params,
}: DesignSystemPageProps): Promise<Metadata> {
  const { designSystem: designSystemParam } = await params;

  if (!isDesignSystemId(designSystemParam)) return {};

  const system = getDesignSystem(designSystemParam);
  if (!system) return {};

  return {
    title: `${system.name} Blocks`,
    description: system.description,
  };
}

export default async function DesignSystemPage({
  params,
  searchParams,
}: DesignSystemPageProps) {
  const { designSystem: designSystemParam } = await params;

  if (!isDesignSystemId(designSystemParam)) notFound();

  const system = getDesignSystem(designSystemParam);
  if (!system) notFound();

  const selection = readBlockSelection(await searchParams);
  const categories = getBlockCategorySummaries(system.id, selection);
  const allCategories = getBlockCategorySummaries(system.id).filter(
    (category) => category.count > 0,
  );
  const availableCategories = categories.filter(
    (category) => category.count > 0,
  );

  const seoParams = await params;
  return (
    <>
      <PageData
        path={`/blocks/${seoParams.designSystem}`}
        title="NavUI library"
      />
      <DesignSystemRoot
        designSystem={system.id}
        className="flex min-h-0 flex-1 flex-col"
      >
        <main className="w-full min-w-0 pb-6">
          <BlockListingHeading systemName={system.name} selection={selection} />
          <section
            hidden={!availableCategories.length}
            aria-labelledby="category-heading"
          >
            <h2 id="category-heading" className="sr-only">
              Categories
            </h2>
            <BlockCategoryGrid>
              {allCategories.map((category) => {
                const previewBlock = category.previewBlock;
                const count =
                  categories.find((item) => item.id === category.id)?.count ??
                  0;

                return (
                  <BlockCategoryCard
                    key={category.id}
                    hidden={count === 0}
                    categoryName={category.name}
                    blockCount={count}
                    href={blockHref(
                      `/blocks/${system.id}/${category.id}`,
                      selection,
                    )}
                    preview={
                      previewBlock
                        ? {
                            path: `/preview/thumbnails/${previewBlock.designSystem}/${previewBlock.canonicalSlug}`,
                            title: previewBlock.canonicalTitle,
                            estimatedHeight:
                              getBlockPreviewEstimate(previewBlock).desktop,
                          }
                        : undefined
                    }
                  />
                );
              })}
            </BlockCategoryGrid>
          </section>
          {!availableCategories.length && (
            <Empty className="mt-6 min-h-80 border">
              <EmptyHeader>
                <EmptyTitle>
                  {system.id === "pro"
                    ? "No published Pro blocks yet"
                    : "No blocks match these filters"}
                </EmptyTitle>
                <EmptyDescription>
                  {system.id === "pro"
                    ? system.description
                    : "Choose another collection or implementation to browse available blocks."}
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
        </main>
      </DesignSystemRoot>
    </>
  );
}

export async function generateMetadata(
  props: Parameters<typeof generatePageMetadata>[0],
): Promise<Metadata> {
  const params = await props.params;
  const original = await generatePageMetadata(props);
  const path = `/blocks/${params.designSystem}`;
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
