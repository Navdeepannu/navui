import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { isDesignSystemId } from "@/config/design-systems";

import { getBlockDefinition, publishedBlocks } from "@/registry/blocks";
import { blockHref } from "@/registry/block-selection";
import { getBlockSlugs } from "@/registry/block-series";
import {
  getComponentPreview,
  getComponentPreviewSlugs,
} from "@/registry/component-previews";
import { BlockPreviewBoundary } from "@/components/blocks/block-preview-boundary";
import { BLOCK_PREVIEW_CHROME_PX } from "@/components/blocks/block-preview-height";
import { BlockPreviewResizeReporter } from "@/components/blocks/block-preview-resize-reporter";
import { BlockPreviewShell } from "@/components/blocks/block-preview-shell";
import { DesignSystemRoot } from "@/components/design-system-root";
import { PreviewAgentBridge } from "@/components/documentation/preview-agent-bridge";
import {
  getComponentPreviewSize,
  mobilePreviewMinimumHeights,
  previewMinimumHeights,
} from "@/components/documentation/preview-size";

type BlockPreviewPageProps = {
  params: Promise<{
    designSystem: string;
    slug: string;
  }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return [
    ...publishedBlocks.flatMap((block) =>
      getBlockSlugs(block).map((slug) => ({
        designSystem: block.designSystem,
        slug,
      })),
    ),
    ...getComponentPreviewSlugs().map((slug) => ({
      designSystem: "components",
      slug,
    })),
  ];
}

export async function generateMetadata({
  params,
}: BlockPreviewPageProps): Promise<Metadata> {
  const { designSystem, slug } = await params;

  if (designSystem === "components") {
    const preview = getComponentPreview(slug);
    return preview
      ? {
          title: `${preview.item.title} Preview`,
          description: preview.item.description,
        }
      : {};
  }

  if (!isDesignSystemId(designSystem)) return {};

  const block = getBlockDefinition(designSystem, slug);
  if (!block) return {};

  return {
    title: `${block.canonicalTitle} Preview`,
    description: block.description,
  };
}

export default async function BlockPreviewPage({
  params,
}: BlockPreviewPageProps) {
  const { designSystem, slug } = await params;

  if (designSystem === "components") {
    const preview = getComponentPreview(slug);
    if (!preview) notFound();
    const { item, Preview } = preview;
    const previewId = `components/${slug}`;
    return (
      <div
        data-block-preview-page
        data-block-preview-root
        className="min-h-0 bg-showcase-surface text-foreground"
      >
        <BlockPreviewResizeReporter blockId={previewId}>
          <PreviewAgentBridge previewId={previewId} />
          <BlockPreviewShell
            backPath={`/components/${item.slug}`}
            title={item.title}
          >
            <BlockPreviewBoundary blockId={previewId}>
              <div
                data-navui-agent-demo
                style={
                  {
                    "--preview-min-desktop": `${previewMinimumHeights[getComponentPreviewSize(item.slug)] - BLOCK_PREVIEW_CHROME_PX}px`,
                    "--preview-min-mobile": `${mobilePreviewMinimumHeights[getComponentPreviewSize(item.slug)] - BLOCK_PREVIEW_CHROME_PX}px`,
                  } as CSSProperties
                }
                className="flex min-h-(--preview-min-mobile) w-full items-center justify-center px-3 py-6 sm:min-h-(--preview-min-desktop) sm:px-6 sm:py-8"
              >
                <Preview />
              </div>
            </BlockPreviewBoundary>
          </BlockPreviewShell>
        </BlockPreviewResizeReporter>
      </div>
    );
  }

  if (!isDesignSystemId(designSystem)) notFound();

  const block = getBlockDefinition(designSystem, slug);
  if (!block) notFound();

  const Block = block.component;
  const backPath = `${blockHref(`/blocks/${block.designSystem}/${block.category}`, block.slug === block.concept || block.implementation === "independent" ? {} : { implementation: block.implementation })}#${block.logicalId}`;

  return (
    <DesignSystemRoot
      designSystem={block.designSystem}
      data-block-preview-page
      data-block-preview-root
      data-block-category={block.category}
      className="min-h-0"
    >
      <BlockPreviewResizeReporter blockId={block.id}>
        <BlockPreviewShell backPath={backPath} title={block.canonicalTitle}>
          <div
            data-block-preview-content=""
            data-preview-menu-space={
              ["header-three", "header-four"].includes(block.logicalId) ||
              undefined
            }
          >
            <BlockPreviewBoundary blockId={block.id}>
              <Block />
            </BlockPreviewBoundary>
          </div>
        </BlockPreviewShell>
      </BlockPreviewResizeReporter>
    </DesignSystemRoot>
  );
}
