import {
  getComponentPreviewSize,
  previewMinimumHeights,
  mobilePreviewMinimumHeights,
} from "@/components/documentation/preview-size";
import { blockHref } from "@/registry/block-selection";
import type { CSSProperties } from "react";
import { BLOCK_PREVIEW_CHROME_PX } from "@/components/blocks/block-preview-height";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BlockPreviewBoundary } from "@/components/blocks/block-preview-boundary";
import { BlockPreviewResizeReporter } from "@/components/blocks/block-preview-resize-reporter";
import { HeaderOnePreview } from "@/components/blocks/header-one-preview";
import { BlockPreviewShell } from "@/components/blocks/block-preview-shell";
import { DesignSystemRoot } from "@/components/design-system-root";
import { PreviewAgentBridge } from "@/components/documentation/preview-agent-bridge";
import {
  getComponentPreview,
  getComponentPreviewSlugs,
} from "@/registry/component-previews";
import { isDesignSystemId } from "@/config/design-systems";
import { getBlockDefinition, publishedBlocks } from "@/registry/blocks";

type BlockPreviewPageProps = {
  params: Promise<{
    designSystem: string;
    slug: string;
  }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return [
    ...publishedBlocks.map((block) => ({
      designSystem: block.designSystem,
      slug: block.slug,
    })),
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
    title: `${block.title} Preview`,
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
        <BlockPreviewResizeReporter blockId={previewId} />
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
              className="component-preview-stage flex w-full items-center justify-center px-3 py-6 sm:px-6 sm:py-8"
            >
              <Preview />
            </div>
          </BlockPreviewBoundary>
        </BlockPreviewShell>
      </div>
    );
  }

  if (!isDesignSystemId(designSystem)) notFound();

  const block = getBlockDefinition(designSystem, slug);
  if (!block) notFound();

  const Block = block.component;
  const backPath = `${blockHref(`/blocks/${block.designSystem}/${block.category}`, block.slug === block.concept || block.implementation === "independent" ? {} : { implementation: block.implementation })}#${block.concept}`;

  return (
    <DesignSystemRoot
      designSystem={block.designSystem}
      data-block-preview-page
      data-block-preview-root
      data-block-category={block.category}
      className="min-h-0"
    >
      <BlockPreviewResizeReporter blockId={block.id} />
      <BlockPreviewShell backPath={backPath} title={block.title}>
        <BlockPreviewBoundary blockId={block.id}>
          {block.concept === "header-one" ? <HeaderOnePreview Header={Block} /> : <Block />}
        </BlockPreviewBoundary>
      </BlockPreviewShell>
    </DesignSystemRoot>
  );
}
