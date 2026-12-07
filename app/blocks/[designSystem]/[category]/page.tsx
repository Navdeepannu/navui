import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BlockShowcase } from "@/components/blocks/block-showcase";
import Link from "next/link";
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
import { getBlocksByCategory } from "@/registry/blocks";
import {
  blockCategories,
  getBlockCategory,
  isBlockCategoryId,
} from "@/registry/categories";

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

export async function generateMetadata({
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
  return (
    <DesignSystemRoot
      designSystem={system.id}
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="w-full min-w-0 pb-4">
        <header className="flex max-w-3xl flex-col gap-2 pb-4">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs text-muted-foreground"
          >
            <Link
              href={blockHref(`/blocks/${system.id}`, selection)}
              className="rounded-sm hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              Blocks
            </Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{category.name}</span>
          </nav>
          <h1 className="text-2xl font-semibold tracking-tight">
            {category.name}
          </h1>
          <p className="text-sm leading-6 text-muted-foreground">
            {category.description}
          </p>
          <p className="text-xs tabular-nums text-muted-foreground">
            {blocks.length} {blocks.length === 1 ? "block" : "blocks"}
          </p>
        </header>

        {blocks.length > 0 ? (
          <div className="mt-5 flex flex-col gap-12 sm:gap-16">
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
  );
}
