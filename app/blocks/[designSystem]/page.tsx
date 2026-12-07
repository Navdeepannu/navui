import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BlockCategoryCard } from "@/components/blocks/block-category-card";
import { BlockSelectionControls } from "@/components/blocks/block-selection";
import { blockHref, readBlockSelection } from "@/registry/block-selection";
import { DesignSystemRoot } from "@/components/design-system-root";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  designSystemIds,
  getDesignSystem,
  isDesignSystemId,
} from "@/config/design-systems";
import { getBlockCategorySummaries } from "@/registry/blocks";

type DesignSystemPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
  params: Promise<{ designSystem: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return designSystemIds.map((designSystem) => ({ designSystem }));
}

export async function generateMetadata({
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
  const availableCategories = categories.filter(
    (category) => category.count > 0,
  );

  return (
    <DesignSystemRoot
      designSystem={system.id}
      className="flex min-h-0 flex-1 flex-col"
    >
      <main className="w-full min-w-0 pb-6">
        <header className="pb-4">
          <h1 className="text-2xl font-semibold tracking-tight">Blocks</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Explore production-ready sections and interfaces for your next
            project.
          </p>
        </header>
        <BlockSelectionControls
          system={system.id}
          path={`/blocks/${system.id}`}
          selection={selection}
        />
        {availableCategories.length > 0 ? (
          <section aria-labelledby="category-heading" className="mt-5">
            <h2 id="category-heading" className="sr-only">
              Categories
            </h2>
            <div className="grid gap-4 @min-[32rem]:grid-cols-2 @min-[58rem]:grid-cols-3">
              {availableCategories.map((category) => {
                const previewBlock = category.previewBlock;

                return (
                  <BlockCategoryCard
                    key={category.id}
                    categoryName={category.name}
                    blockCount={category.count}
                    href={blockHref(
                      `/blocks/${system.id}/${category.id}`,
                      selection,
                    )}
                    preview={
                      previewBlock
                        ? {
                            path: `/preview/thumbnails/${previewBlock.designSystem}/${category.thumbnail}`,
                            title: previewBlock.title,
                          }
                        : undefined
                    }
                  />
                );
              })}
            </div>
          </section>
        ) : (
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
  );
}
